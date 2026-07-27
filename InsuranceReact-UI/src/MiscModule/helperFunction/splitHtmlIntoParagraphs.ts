/**
 * splitHtmlIntoParagraphs
 * ─────────────────────────────────────────────────────────────────────────
 * Splits one big HTML string (the innerHTML of a contentEditable field)
 * into an array of top-level "chunks" — one per paragraph / div / list
 * item / table row — so each chunk can become its own AutoPaginatedA4
 * PageBlock and be measured + packed onto a page independently.
 *
 * This is what actually lets long free-text fields (Observations,
 * Concluding Remarks, etc.) flow across multiple A4 pages: a single giant
 * block can't be split by the pager, but many small paragraph blocks can.
 *
 * Falls back to splitting on blank lines / <br><br> when the content has
 * no block-level children yet (e.g. the user has only typed one paragraph
 * so far, before pressing Enter).
 */

// Genuinely *structural* block tags — content that arrives as one of these
// represents a real, intentional unit (a pasted list item, table row, a
// paragraph tag, etc.) and is kept as one atomic, unsplittable chunk, same
// as before.
//
// NOTE: 'DIV' is deliberately NOT in this set (it used to be). A plain
// <div> is what Chrome/Firefox insert every time the user presses Enter
// inside a contentEditable region — it is a paragraph *separator* the
// browser invents, not a paragraph *container* the author (or the API)
// created on purpose. Treating it as an opaque, unsplittable block was
// the root cause of the "content doesn't flow to the next page" bug:
// this app's real content (Observations, Concluding Remarks, etc., as
// returned by the conclusion API) is authored as one long run of
// "1) ...<br>2) ...<br>3) ..." — a SINGLE <br> between each numbered
// item, not a <div> per item. The old code only ever split on a *double*
// <br><br> run, so that entire multi-thousand-character block never split
// at all and was handed to AutoPaginatedA4 as one giant block taller than
// a whole page (which, per AutoPaginatedA4's own documented limitation,
// can only ever sit on one page and simply overflows it). Any further
// splitting only ever happened by accident, if/when the user's cursor
// landed mid-text and they pressed Enter — which inserted a <div> that
// then got treated as its own new unsplittable block, trapping everything
// after it the same way (this is why the console logs showed empty
// "<div><br></div>" runs piling up on every edit).
const BLOCK_TAGS = new Set([
  'P', 'LI', 'TR', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'TABLE',
]);

/**
 * Recursively converts every <div> wrapper boundary (and every existing
 * <br>) into a plain "<br>" marker, leaving real structural elements
 * (BLOCK_TAGS) untouched. This normalizes the three different ways a
 * paragraph break can show up in this app's contentEditable fields —
 * an authored single <br>, a browser-inserted <div> from pressing Enter,
 * or a nested <div> from pressing Enter more than once — into one uniform
 * representation, so the splitter below only has to handle a single case.
 */
function flattenToBrSeparated(container: HTMLElement): string {
  let out = '';
  container.childNodes.forEach((node) => {
    if (node.nodeType === 1) {
      const el = node as HTMLElement;
      if (el.tagName === 'DIV') {
        // A <div> here is a paragraph separator the browser invented, not
        // meaningful content of its own — recurse into it and replace its
        // boundary with a <br> instead of keeping it as an opaque chunk.
        out += flattenToBrSeparated(el) + '<br>';
      } else if (el.tagName === 'BR') {
        out += '<br>';
      } else {
        out += el.outerHTML;
      }
    } else {
      out += node.textContent || '';
    }
  });
  return out;
}

export function splitHtmlIntoParagraphs(html: string): string[] {
  const clean = (html || '').trim();
  if (!clean) return [''];

  const temp = document.createElement('div');
  temp.innerHTML = clean;

  const topNodes = Array.from(temp.childNodes);
  const hasStructuralBlockChildren = topNodes.some(
    (n) => n.nodeType === 1 && BLOCK_TAGS.has((n as HTMLElement).tagName)
  );

  if (hasStructuralBlockChildren) {
    // Real structural content (e.g. a pasted table/list, or <p> paragraphs):
    // keep each structural top-level node as its own atomic chunk, exactly
    // as before. Any stray <div> mixed in alongside them (from an Enter
    // press) is flattened the same way as the plain-text path below,
    // instead of being trapped as its own unsplittable block.
    const chunks: string[] = [];
    let dangling = '';

    topNodes.forEach((node) => {
      const isStructural =
        node.nodeType === 1 && BLOCK_TAGS.has((node as HTMLElement).tagName);
      const isDiv = node.nodeType === 1 && (node as HTMLElement).tagName === 'DIV';

      if (isStructural) {
        if (dangling) {
          chunks.push(dangling);
          dangling = '';
        }
        chunks.push((node as HTMLElement).outerHTML);
      } else if (isDiv) {
        dangling += flattenToBrSeparated(node as HTMLElement) + '<br>';
      } else {
        dangling += node.nodeType === 1
          ? (node as HTMLElement).outerHTML
          : (node.textContent || '');
      }
    });

    if (dangling) chunks.push(dangling);
    return chunks.length ? chunks : [clean];
  }

  // No structural blocks: flatten every <div>/<br> boundary uniformly into
  // plain <br> markers, then split on ANY run of one-or-more <br> tags (or
  // blank lines). A single <br> between numbered items is a real paragraph
  // boundary in this app's content — requiring a double "<br><br>" (the old
  // rule) is what let real multi-page content stay glued together as one
  // giant block instead of flowing across pages.
  const flat = flattenToBrSeparated(temp);
  const parts = flat
    .split(/(?:<br\s*\/?>\s*)+|\n+/i)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  return parts.length ? parts : [clean];
}