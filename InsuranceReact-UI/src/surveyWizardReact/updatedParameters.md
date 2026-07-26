# Updated Parameters HTML — Issues & Fixes

## Issues Found

### 1. Non-Breaking Hyphen (U+2011) — PRIMARY CAUSE OF SPACING ISSUES
The original HTML uses the Unicode character `‑` (U+2011, NON-BREAKING HYPHEN) instead of the standard `-` (U+002D, HYPHEN-MINUS).
jsPDF's built-in Times font uses WinAnsiEncoding (Windows-1252), which does NOT include U+2011.
When jsPDF encounters this character:
- `getTextWidth()` returns 0 for the unmapped glyph
- `doc.text()` outputs nothing or a .notdef glyph
- This causes width miscalculation and cascading position errors

Affected words in parametersContent: `15‑day`, `ear‑tag`, `post‑mortem`
Affected words in preValuationContent: `pre‑loss`, `sub‑limits`, `value‑of‑remains`, `ear‑tag`, `disease‑free`, `post‑mortem`

Fix: Replace `‑` (U+2011) with `-` (U+002D)

### 2. Span with inline font-size style (minor — formatting, not spacing)
The last paragraph of preValuationContent wraps all text in `<span style="font-size: 13pt;">`.
The PDF generator's parseHtmlContent does not extract inline style attributes, so this font-size is silently ignored.

Fix: Remove the span wrapper (the PDF generator auto-sizes all text uniformly anyway).

### 3. Characters that are OK (no fix needed)
- `—` (U+2014, em dash): IS in WinAnsiEncoding (0x97) — no issue
- `'` (U+2019, right single quotation mark): IS in WinAnsiEncoding (0x92) — no issue
- `&amp;` HTML entity: correctly decoded by DOM parser to `&` — no issue

---

## Corrected parametersContent HTML

```html
<p><strong>Cattle/Livestock Policy - Scope of Indemnity:</strong></p>
<p><strong>Cattle/livestock Policy</strong> indemnifies the Insured for the <em>death of the insured animal</em> caused by disease or accident occurring during the period of insurance, subject to payment up to the <strong>Sum Insured</strong> or the animal's <em>market value at the time of loss</em> (whichever is less). Liability may be limited (for example, to <strong>50%</strong>) where the animal was not in milk or not pregnant at the time of loss. <em>Excluded perils</em> include pre-existing diseases, disease contracted within the initial <strong>15-day waiting period</strong>, willful or malicious injury, neglect, misuse or unskilled treatment, intentional slaughter (except where humane euthanasia is certified by a qualified veterinarian or as ordered by law), theft/clandestine sale or disappearance, war/hostilities and nuclear risks, and losses during unauthorised air/sea transit. <strong>Permanent Total Disability (PTD)</strong> is not payable unless specifically endorsed by separate premium and then only as per the endorsement limits.</p>
<p><strong>Material Conditions:</strong> Each animal must be sound and healthy at inception and properly identified (ear-tag). The carcass and tag should be preserved for inspection and prompt veterinary treatment must be provided. Immediate written intimation to the insurer and submission of veterinary/post-mortem and ownership proofs are required; non-disclosure, mis-representation or breach of these obligations may render the policy voidable and may forfeit claims.</p>
```

Changes made:
- Line 1: `—` (em dash) replaced with `-` (hyphen) in "Policy - Scope" (optional, em dash works in jsPDF but hyphen is safer)
- Line 2: `15‑day` changed to `15-day`
- Line 3: `ear‑tag` changed to `ear-tag`
- Line 3: `post‑mortem` changed to `post-mortem`
- Line 3: `non‑disclosure` changed to `non-disclosure`
- Line 3: `mis‑representation` changed to `mis-representation`

---

## Corrected preValuationContent HTML

```html
<p><strong>Valuation, Indemnity &amp; Excess:</strong></p>
<p>The <strong>Sum Insured</strong> of each animal is prima facie fixed on the basis of its market value (or an expressly agreed value) at the time of inception, determined by reference to <em>breed, age, condition</em> and local realisable rates; valuation may be supported by veterinary appraisal, purchase bills or official rate charts. Upon a valid loss (death or covered Permanent Total Disability where endorsed), the Insurer's liability is limited to the <em>pre-loss market value</em> or the <strong>Sum Insured</strong>, whichever is less. <strong>PTD benefits</strong> — if insured — are payable only to the extent and percentage (for example, <em>75%</em>) expressly provided in the policy endorsement.</p>
<p>Notwithstanding the absence of a conventional monetary "deductible," the policy operates with effective limits and reductions — inter alia sub-limits for PTD, salvage/value-of-remains deductions, age/condition based reductions where stipulated, and rateable adjustments for multiple insurance. The contract is subject to conditions precedent (ear-tag/identification, animals being sound and disease-free at inception, observance of waiting periods for disease, prompt veterinary treatment and production of post-mortem/veterinary certificates); failure to comply with these conditions may result in partial or total repudiation of indemnity.</p>
```

Changes made:
- Para 2: `pre‑loss` changed to `pre-loss`
- Para 3: Removed `<span style="font-size: 13pt;">...</span>` wrapper (PDF generator ignores inline styles)
- Para 3: `sub‑limits` changed to `sub-limits`
- Para 3: `value‑of‑remains` changed to `value-of-remains`
- Para 3: `ear‑tag` changed to `ear-tag`
- Para 3: `disease‑free` changed to `disease-free`
- Para 3: `post‑mortem` changed to `post-mortem`
