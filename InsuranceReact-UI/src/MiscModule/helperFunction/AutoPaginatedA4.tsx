/**
 * AutoPaginatedA4
 * ─────────────────────────────────────────────────────────────────────────
 * Flows a list of content "blocks" across as many real 210mm x 297mm pages
 * as needed — instead of hard-coding "this section goes on page 1, this
 * section goes on page 2".
 *
 * WHY THIS EXISTS
 * If a block (Observations, the Assessment table, Concluding Remarks, etc.)
 * grows taller than the space left on the current page, everything after it
 * must slide down onto a new page automatically, and a new page must be
 * created if needed. Plain CSS `page-break-after` on a hard-coded div can't
 * do that on screen — it only affects the print output, and only if the
 * browser is left to flow content itself (which we can't do here because
 * each "page" needs its own visual A4 box, guides, shadow, watermark, etc.
 * for the on-screen editor).
 *
 * HOW IT WORKS
 * 1. Every logical piece of content is passed in as a `block` with a stable
 *    `key` (e.g. "assessment-table", "observations", "signature").
 * 2. All blocks are rendered once into an invisible, off-screen "measuring"
 *    copy that has the exact width of a real page (178mm content width by
 *    default). We read each block's true rendered height with
 *    `getBoundingClientRect()`.
 * 3. Blocks are greedily packed into pages: keep adding blocks to the
 *    current page until the next block would overflow the usable page
 *    height, then start a new page.
 * 4. The *real*, interactive blocks (the same JSX, so all contentEditable /
 *    onFocus / onBlur handlers keep working untouched) are rendered again,
 *    this time grouped inside proper `.a4-page` wrapper divs — each one a
 *    full A4 sheet with `page-break-after` so print/PDF output breaks in
 *    the right place too.
 *
 * WHEN RE-PAGINATION HAPPENS (on purpose, not on every keystroke)
 * The content inside contentEditable fields is edited directly in the DOM,
 * not re-rendered by React on every keystroke. If we re-measured and
 * re-grouped blocks on every keystroke, a block that moves to a different
 * page would unmount/remount in React (different parent element) and the
 * user's cursor/focus would jump — a bad editing experience.
 * So pagination recalculates only when:
 *   - the component first mounts,
 *   - the parent bumps `recalcSignal` (do this on field blur, after async
 *     data such as the Assessment table finishes loading, after an image
 *     is inserted, etc. — i.e. whenever content has "settled"),
 *   - the browser window is resized.
 * This keeps live typing perfectly smooth while still auto-reflowing
 * whenever content actually changes.
 *
 * KNOWN LIMITATION
 * A single block that is, by itself, taller than one whole page (e.g. an
 * enormous pasted paragraph) cannot be split mid-block — the whole block is
 * placed on its own page and will simply be taller than 297mm. True
 * mid-paragraph splitting would require a server-side HTML→PDF renderer
 * (e.g. Puppeteer) that natively supports CSS `@page`/`break-inside`, since
 * screenshot-based (html2canvas) PDF export can't reflow text either.
 */

import React, {
  useState,
  useLayoutEffect,
  useRef,
  useCallback,
  Fragment,
} from 'react';

/**
 * PERF NOTE (added)
 * ─────────────────────────────────────────────────────────────────────────
 * This component is expensive to re-render: it renders every block TWICE
 * (once into the hidden measuring mirror, once into the real pages), and
 * every recalc() forces a synchronous layout of that whole hidden mirror.
 * In a document with a page like MarineConclusionPage — where `blocks`
 * bundles together every field (observations, concluding remarks,
 * disclaimers, signature, bank details, etc.) and `recalcSignal` changes
 * whenever ANY of those fields commits — a debounced edit in ONE field
 * used to force a full remeasure + full re-render of the ENTIRE document
 * on every commit, whether or not the packing actually changed. That's
 * what made "move to next page" / "move back" feel slow.
 *
 * Two fixes below, both conservative (they don't change *when* recalc
 * runs, only how much work happens once it does — kept synchronous with
 * useLayoutEffect on purpose, since useFlowingField's caret-restoration
 * logic depends on pages being final within the same synchronous pass
 * that follows a commit):
 *   1. recalc() no longer calls setPages() when the new page grouping is
 *      identical (same page count, same block keys in the same order) to
 *      what's already on screen — the overwhelmingly common case for a
 *      single keystroke-triggered commit. This turns "no layout change"
 *      into an actual no-op re-render instead of a full one.
 *   2. The component is wrapped in React.memo with a comparator based on
 *      block *keys* (not array identity, which always differs since
 *      useFlowingField hands out fresh closures every render) plus
 *      recalcSignal and the layout props. This stops the whole component
 *      — hidden mirror included — from re-rendering at all when a parent
 *      re-renders for reasons that have nothing to do with this
 *      instance's own content (e.g. a sibling tab, unrelated app state).
 */

export interface PageBlock {
  key: string;
  /** Factory, not a pre-built element — called separately for the hidden
   *  measuring copy and the real visible copy so they never share the same
   *  element instance / ref callback. */
  node: () => React.ReactNode;
}

interface AutoPaginatedA4Props {
  blocks: PageBlock[];
  /** Bump / change this value from the parent whenever content that affects
   *  layout has settled (field blur, async data loaded, image inserted). */
  recalcSignal?: number | string;
  /** Full physical sheet width (A4 = 210mm). The red guide marks this edge. */
  pageWidthMm?: number;
  /** Full physical sheet height (A4 = 297mm). */
  pageHeightMm?: number;
  /** Width of the actual content column centered inside the sheet. The gap
   *  between this and pageWidthMm is the left/right page margin. */
  contentWidthMm?: number;
  /** Top margin between the sheet edge and the first line of content. */
  contentTopMarginMm?: number;
  /** Bottom margin reserved below the content (also holds the page number). */
  contentBottomMarginMm?: number;
  /** Vertical gap between page previews on screen (collapses to 0 on print). */
  pageGapMm?: number;
  /** Show the red/magenta screen-only page-size guides. */
  showGuides?: boolean;
  /** Show a "Page X of Y" footer on each sheet. */
  showPageNumbers?: boolean;
}

const MM_TO_PX = 96 / 25.4; // CSS px per mm at 96dpi

/** True if two page groupings would produce the same DOM structure — same
 *  number of pages, same blocks in the same order on each page. Used to
 *  skip a redundant setState (and therefore a redundant re-render of every
 *  real page) when a recalc() didn't actually change anything. */
function samePageGrouping(a: PageBlock[][], b: PageBlock[][]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].length !== b[i].length) return false;
    for (let j = 0; j < a[i].length; j++) {
      if (a[i][j].key !== b[i][j].key) return false;
    }
  }
  return true;
}

function AutoPaginatedA4Inner({
  blocks,
  recalcSignal,
  pageWidthMm = 210,
  pageHeightMm = 297,
  contentWidthMm = 178,
  contentTopMarginMm = 10,
  contentBottomMarginMm = 14,
  pageGapMm = 10,
  showGuides = true,
  showPageNumbers = true,
}: AutoPaginatedA4Props) {
  const measureRef = useRef<HTMLDivElement | null>(null);
  // Fallback: everything on one page until the first real measurement runs.
  const [pages, setPages] = useState<PageBlock[][]>([blocks]);

  // Usable vertical space for content on a single sheet — the physical page
  // height minus the top/bottom margins we render around the content column.
  const usableHeightMm = pageHeightMm - contentTopMarginMm - contentBottomMarginMm;

  const recalc = useCallback(() => {
    const container = measureRef.current;
    if (!container) return;

    const usableHeightPx = usableHeightMm * MM_TO_PX;
    const children = Array.from(container.children) as HTMLElement[];
    const heights = children.map((el) => el.getBoundingClientRect().height);

    const newPages: PageBlock[][] = [];
    let current: PageBlock[] = [];
    let currentHeight = 0;

    blocks.forEach((block, i) => {
      const h = heights[i] ?? 0;
      const wouldOverflow = currentHeight + h > usableHeightPx && current.length > 0;

      if (wouldOverflow) {
        newPages.push(current);
        current = [];
        currentHeight = 0;
      }

      current.push(block);
      currentHeight += h;
    });

    if (current.length) newPages.push(current);
    if (newPages.length === 0) newPages.push([]);

    // Only commit a new pages array if the grouping actually changed.
    // Most commits (a keystroke that doesn't push content past the page
    // boundary) produce an identical grouping — bailing here turns that
    // case into a true no-op instead of re-rendering every real page.
    setPages((prev) => (samePageGrouping(prev, newPages) ? prev : newPages));
  }, [blocks, usableHeightMm]);

  // Recalculate on mount, whenever the block list itself changes shape, or
  // whenever the parent signals that settled content changed.
  useLayoutEffect(() => {
    recalc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks.length, recalcSignal]);

  // Also recalculate on window resize (e.g. zoom level change).
  useLayoutEffect(() => {
    const onResize = () => recalc();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [recalc]);

  // Web fonts (Roboto, per the paragraph style used throughout this
  // document) load asynchronously. The very first recalc() above can run
  // BEFORE the real font has swapped in, so it measures block heights using
  // the browser's fallback font — usually a little shorter/narrower than
  // the real thing. Once the real font paints, text can reflow taller, but
  // nothing re-triggers recalc() for that (recalcSignal only tracks content
  // length, not font state) — so a block that was measured as "just fits"
  // can end up quietly overflowing its page after the font swap, exactly
  // like the last block on a page appearing to spill past the red guide.
  // Re-running recalc() once fonts are ready fixes that without touching
  // the "don't recalc on every keystroke" behavior elsewhere.
  useLayoutEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) recalc();
    });
    return () => {
      cancelled = true;
    };
  }, [recalc]);

  return (
    <>
      {/* ---------- Hidden measuring layer ----------
          Same width as the real content column (NOT the full sheet width),
          since that's the width blocks actually render at. */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          visibility: 'hidden',
          pointerEvents: 'none',
          top: 0,
          left: '-9999px',
          width: `${contentWidthMm}mm`,
          zIndex: -1,
        }}
      >
        {blocks.map((b) => (
          <div key={b.key}>{b.node()}</div>
        ))}
      </div>

      {/* ---------- Real, visible, fully-interactive pages ---------- */}
      {pages.map((pageBlocks, pageIndex) => (
        <div
          key={pageIndex}
          // NOTE: overflow is intentionally handled via Tailwind classes, not
          // inline style, so it can differ between screen and print. On
          // screen we use `overflow-visible`: while the user is actively
          // typing inside a paragraph, recalculation only happens on blur
          // (see useFlowingField / AutoPaginatedA4 header comment), so a
          // paragraph can briefly grow taller than the remaining space on
          // its page. With `overflow: hidden` that growth was silently
          // clipped — the text looked like it "vanished" — and only
          // reappeared (correctly moved to the next page) once the field
          // blurred and recalc() ran. `overflow-visible` lets that same
          // text spill visibly past the red guide instead of disappearing,
          // and it self-corrects the moment the field blurs. Print/PDF
          // export forces a blur + recalc first (see generatePdfBase64), so
          // by the time `print:overflow-hidden` matters every page has
          // already been correctly repacked and nothing is actually
          // overflowing to hide.
          className="a4-page shadow-lg print:shadow-none overflow-visible print:overflow-hidden"
          style={{
            width: `${pageWidthMm}mm`,
            height: `${pageHeightMm}mm`,   // fixed, not minHeight — no more infinite growth
            background: '#fff',
            position: 'relative',
            margin: pageIndex > 0 ? `${pageGapMm}mm auto 0 auto` : '0 auto',
            boxSizing: 'border-box',
            breakAfter: pageIndex < pages.length - 1 ? 'page' : 'auto',
            pageBreakAfter: pageIndex < pages.length - 1 ? 'always' : 'auto',
          }}
        >
          {showGuides && (
            <>
              {/* Red = true page edge (210mm x 297mm) */}
              <div className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden" />
              {/* Pink = 4mm safe/bleed area inside the true edge */}
              <div className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-pink-500 pointer-events-none z-20 print:hidden" />
            </>
          )}

          {/* Content column — centered inside the sheet, giving real left/right
              margins ((pageWidthMm - contentWidthMm) / 2 each side), plus real
              top/bottom margins, instead of guides hugging the text directly. */}
          <div
            style={{
              width: `${contentWidthMm}mm`,
              margin: '0 auto',
              paddingTop: `${contentTopMarginMm}mm`,
              paddingBottom: `${contentBottomMarginMm}mm`,
              position: 'relative',
            }}
          >
            {pageBlocks.map((b) => (
              <Fragment key={b.key}>{b.node()}</Fragment>
            ))}
          </div>

          {showPageNumbers && pages.length > 1 && (
            <div
              className="print:block"
              style={{
                position: 'absolute',
                bottom: '4mm',
                right: '6mm',
                fontSize: '8pt',
                color: '#888',
              }}
            >
              Page {pageIndex + 1} of {pages.length}
            </div>
          )}
        </div>
      ))}
    </>
  );
}

/** Cheap, stable signature for a blocks array — `useFlowingField` (and
 *  callers building `blocks` inline) hand out a brand-new array with
 *  brand-new `node` closures on every parent render, so comparing by
 *  reference would never match. Comparing by key sequence is what
 *  actually reflects "did the set/order of content change". */
function blocksKeySignature(blocks: PageBlock[]): string {
  let sig = '';
  for (let i = 0; i < blocks.length; i++) sig += blocks[i].key + '|';
  return sig;
}

/**
 * Memoized so that a parent re-render which doesn't actually change this
 * instance's content (different keys/order) or layout props doesn't force
 * a full re-render of both the hidden measuring mirror and every real
 * page. This is what stops unrelated state changes elsewhere in a big
 * page (e.g. another field's debounced commit, save-status changes, tab
 * switches) from repeatedly re-rendering a paginated block they have
 * nothing to do with.
 */
const AutoPaginatedA4 = React.memo(AutoPaginatedA4Inner, (prev, next) => {
  return (
    blocksKeySignature(prev.blocks) === blocksKeySignature(next.blocks) &&
    prev.recalcSignal === next.recalcSignal &&
    prev.pageWidthMm === next.pageWidthMm &&
    prev.pageHeightMm === next.pageHeightMm &&
    prev.contentWidthMm === next.contentWidthMm &&
    prev.contentTopMarginMm === next.contentTopMarginMm &&
    prev.contentBottomMarginMm === next.contentBottomMarginMm &&
    prev.pageGapMm === next.pageGapMm &&
    prev.showGuides === next.showGuides &&
    prev.showPageNumbers === next.showPageNumbers
  );
});

export default AutoPaginatedA4;