/**
 * useFlowingField
 * ─────────────────────────────────────────────────────────────────────────
 * Turns ONE long contentEditable field (Observations, Concluding Remarks,
 * etc.) into MANY small PageBlocks — one per paragraph — so
 * AutoPaginatedA4's existing packing algorithm can flow them across pages
 * and add new pages automatically, instead of one oversized block getting
 * clipped by the page's overflow:hidden.
 *
 * HOW IT STAYS EDITABLE
 * Each paragraph chunk is rendered as its own small `contentEditable` div
 * (dangerouslySetInnerHTML from the split). Refs to every paragraph div are
 * kept in a Map. On blur of ANY paragraph in this field, and — see below —
 * on a short debounce while typing, we read the live innerHTML of every
 * paragraph ref, join them back into one HTML string, and call
 * onFieldChange, which drives a re-split and a repagination in
 * AutoPaginatedA4.
 *
 * WHY THIS USED TO BE "COMMIT ON BLUR ONLY" (AND WHY THAT WASN'T ENOUGH)
 * Re-splitting changes which chunk index holds which content. Reassigning
 * a paragraph's `dangerouslySetInnerHTML` while it's focused resets the
 * browser's caret to the start of that element, and if the paragraph's
 * page assignment changes it also unmounts/remounts under a different
 * `.a4-page` parent. Both are disruptive if the user is actively typing,
 * so the original version only committed on blur, when nobody has focus to
 * lose.
 *
 * The problem: repagination therefore didn't happen until blur, but the
 * page box has a fixed height. Whatever the user was mid-typing, if it grew
 * past the remaining space on its page, it looked wrong on screen — either
 * silently clipped (overflow: hidden) or visibly overlapping the next
 * page's already-placed content (overflow: visible) — until they clicked
 * away and the blur-driven commit caught up. Long, uninterrupted typing
 * sessions made that stale window arbitrarily long.
 *
 * THE FIX: DEBOUNCED COMMIT + CARET RESTORATION
 * We still commit on blur immediately. In addition, we now also commit
 * ~350ms after the user stops typing (not on every keystroke — that would
 * fight the browser's own cursor placement on every character). Whichever
 * paragraph currently has focus has its caret offset tracked on every
 * `input` event. When the debounced commit causes that paragraph to
 * re-render (same-page content swap) or remount (crossed a page boundary),
 * its ref callback — which React calls on every render, whether or not the
 * underlying DOM node actually changed — notices this is the
 * previously-focused paragraph and restores both focus and the caret
 * offset. The user sees the page reflow almost immediately after a short
 * pause, without losing their place.
 *
 * KNOWN TRADE-OFF
 * There's still a ~350ms window, while someone is actively mid-keystroke,
 * where a paragraph can be taller than fits and the current page will be
 * temporarily wrong (see AutoPaginatedA4 for how that's displayed). That
 * window is now bounded to "however long you keep typing without pausing"
 * instead of "until you click somewhere else", which is the practical goal
 * here — true zero-latency reflow would require not remounting contentEditable
 * nodes across pages at all, a much larger rearchitecture.
 */

import React, { useRef, useMemo, useCallback, useEffect } from 'react';
import type { PageBlock } from './AutoPaginatedA4';
import { splitHtmlIntoParagraphs } from './splitHtmlIntoParagraphs';

const RECALC_DEBOUNCE_MS = 350;

interface UseFlowingFieldOptions {
  /** The fieldData key this maps to, e.g. 'observations-content'. */
  fieldKey: string;
  /** Current saved HTML for this field (fieldData[fieldKey] || ''). */
  html: string;
  onFocus: (el: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (el: HTMLElement) => void;
  currentFocusedElement: HTMLElement | null;
  /** Style applied to every paragraph chunk (font, line-height, etc.). */
  paragraphStyle: React.CSSProperties;
  className?: string;
  readOnly?: boolean;
}

/** Character offset of the caret, measured from the start of `container`'s
 *  text content (walks across nested formatting tags like <b>/<i>). */
function getCaretCharacterOffset(container: HTMLElement): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const range = sel.getRangeAt(0);
  if (!container.contains(range.startContainer)) return 0;

  const preRange = range.cloneRange();
  preRange.selectNodeContents(container);
  preRange.setEnd(range.startContainer, range.startOffset);
  return preRange.toString().length;
}

/** Inverse of getCaretCharacterOffset — places the caret `offset` characters
 *  into `container`, clamping to the end if the content is now shorter. */
function setCaretCharacterOffset(container: HTMLElement, offset: number): void {
  const sel = window.getSelection();
  if (!sel) return;

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let remaining = offset;
  let targetNode: Text | null = null;
  let targetOffset = 0;

  let node = walker.nextNode();
  while (node) {
    const text = node as Text;
    const len = text.data.length;
    if (remaining <= len) {
      targetNode = text;
      targetOffset = remaining;
      break;
    }
    remaining -= len;
    node = walker.nextNode();
  }

  const range = document.createRange();
  if (targetNode) {
    range.setStart(targetNode, targetOffset);
  } else {
    // Offset fell past the end of the (now shorter) content — go to the end.
    range.selectNodeContents(container);
  }
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

export function useFlowingField({
  fieldKey,
  html,
  onFocus,
  onFieldChange,
  onFormatUpdate,
  currentFocusedElement,
  paragraphStyle,
  className,
  readOnly = false,
}: UseFlowingFieldOptions): PageBlock[] {
  // Keyed by a stable per-paragraph id (generation + index), NOT by raw
  // array index. Raw index is unsafe: if `paragraphs` re-splits (because
  // `html` changed) between when a paragraph's onBlur was attached and when
  // it actually fires, a stale onBlur closure would otherwise read this Map
  // using indices that now point at completely different paragraphs,
  // producing duplicated / shuffled content. A generation-scoped id makes a
  // stale closure's reads simply miss (empty), instead of hitting the wrong
  // paragraph.
  const refs = useRef<Map<string, HTMLDivElement>>(new Map());
  const generationRef = useRef(0);

  // Which paragraph index currently has focus, and the last caret offset
  // recorded inside it. Used to restore focus + cursor position after a
  // debounced commit re-renders or remounts that same paragraph.
  const focusedIndexRef = useRef<number | null>(null);
  const lastCaretOffsetRef = useRef(0);

  // True for the brief window between "we just triggered a debounced
  // commit" and "the resulting re-render's ref callback consumed it". Used
  // to (a) stop the blur that a same-field remount causes from being
  // treated as the user leaving the field, and (b) tell the ref callback
  // it's OK to steal focus back.
  const isReflowingRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reflowSafetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (reflowSafetyTimerRef.current) clearTimeout(reflowSafetyTimerRef.current);
    };
  }, []);

  // Re-split whenever the *saved* html changes (i.e. after any commit,
  // debounced or blur-driven).
  const paragraphs = useMemo(() => splitHtmlIntoParagraphs(html), [html]);

  // Bump the generation whenever the split itself changes, and drop every
  // ref from the previous generation. Without this, refs from a paragraph
  // that no longer exists at that index (post re-split) can linger in the
  // Map and get pulled into a later commit's join.
  const generation = useMemo(() => {
    generationRef.current += 1;
    refs.current.clear();
    return generationRef.current;
  }, [paragraphs]);

  const commit = useCallback(() => {
    // IMPORTANT: paragraphs are joined back together with an explicit
    // '<br>' separator, not concatenated directly. splitHtmlIntoParagraphs
    // consumes the <br>/<div> that originally separated each chunk in
    // order to split on it, so each chunk's own innerHTML no longer carries
    // a trailing boundary marker. Without re-inserting one here, committing
    // would silently glue adjacent paragraphs into a single run of text
    // (losing the line break), and the *next* time the user pressed Enter
    // to fix that, the browser-inserted <div> would get treated as new
    // content instead of a paragraph boundary — the two bugs compounded
    // into the runaway "<div><br></div>" accumulation seen previously.
    // Re-adding '<br>' here keeps the split → edit → rejoin round-trip
    // idempotent: re-splitting this exact combined string reproduces the
    // same chunks.
    const combined = paragraphs
      .map((_, i) => refs.current.get(`${generation}:${i}`)?.innerHTML ?? '')
      .join('<br>');
    onFieldChange(fieldKey, combined);
  }, [paragraphs, generation, fieldKey, onFieldChange]);

  const scheduleDebouncedCommit = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      isReflowingRef.current = true;
      commit();
      // Safety net: if this commit didn't actually change anything (so no
      // paragraph re-renders and no ref callback ever consumes the flag),
      // don't leave isReflowingRef stuck true forever.
      if (reflowSafetyTimerRef.current) clearTimeout(reflowSafetyTimerRef.current);
      reflowSafetyTimerRef.current = setTimeout(() => {
        isReflowingRef.current = false;
      }, 500);
    }, RECALC_DEBOUNCE_MS);
  }, [commit]);

  return paragraphs.map((para, i) => {
    const refKey = `${generation}:${i}`;
    return {
      key: `${fieldKey}-p${i}`,
      node: () => (
        <div
          key={`${fieldKey}-p${i}`}
          ref={(el) => {
            if (el) {
              refs.current.set(refKey, el);
              // React calls ref callbacks on every render of this element
              // (even when the DOM node itself persists), so this fires
              // both for a same-page content swap and for a genuine
              // cross-page remount. Either way, if this is the paragraph
              // the user was typing in when the debounced reflow fired,
              // put focus and the caret back where they left it.
              if (isReflowingRef.current && focusedIndexRef.current === i) {
                isReflowingRef.current = false;
                if (reflowSafetyTimerRef.current) clearTimeout(reflowSafetyTimerRef.current);
                const offset = lastCaretOffsetRef.current;
                // Defer to the next frame: right after a real remount the
                // node needs to be attached to the document before
                // Selection APIs can place a caret inside it reliably.
                requestAnimationFrame(() => {
                  el.focus();
                  setCaretCharacterOffset(el, offset);
                });
              }
            } else {
              refs.current.delete(refKey);
            }
          }}
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => {
            if (readOnly) return;
            focusedIndexRef.current = i;
            onFocus(e.currentTarget);
          }}
          onBlur={() => {
            // A blur caused by our own reflow-driven remount isn't the user
            // leaving the field — the ref callback above already handles
            // restoring focus, so don't clear tracking or double-commit.
            if (readOnly) return;
            if (isReflowingRef.current) return;
            focusedIndexRef.current = null;
            onFocus(null);
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            commit();
          }}
          onInput={(e) => {
            if (readOnly) return;
            lastCaretOffsetRef.current = getCaretCharacterOffset(e.currentTarget);
            if (currentFocusedElement) onFormatUpdate(currentFocusedElement);
            scheduleDebouncedCommit();
          }}
          dangerouslySetInnerHTML={{ __html: para }}
          style={paragraphStyle}
          className={className}
        />
      ),
    };
  });
}