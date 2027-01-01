// Auto-extracted verbatim from SurveyMaster_Fire_SFSP_Field_Survey.html
import type { FieldDef, SectionDef, PerilTile, ChecklistItem, ConditionalRule } from '../types';

export const basicFields: Record<string, SectionDef> = {
  "s1": { title:"Section 1 · Risk Profile — Premises & Occupancy", fields:[
    {id:"F01",label:"Premises Ownership",type:"toggle",required:"mandatory",options:["Owned","Rented","Leased"],note:"Establishes insurable interest; rented premises may affect liability split between landlord and tenant"},
    {id:"F02",label:"Construction Type",type:"select",required:"mandatory",options:["RCC","Brick+RCC","Brick","Steel Frame","Mixed","Other"],note:"Structural fire-resistance grade; critical for reinstatement cost computation"},
    {id:"F03",label:"Roof Material",type:"select",required:"mandatory",options:["RCC Slab","GI Sheet","AC Sheet","Asbestos","Thatched","Mixed"],note:"Primary fire-spread vector; thatched/AC sheet = high propagation risk"},
    {id:"F04",label:"No. of Floors (incl. Basement)",type:"number",required:"optional",note:"Vertical loss scope; basement = elevated stock-loss risk from firefighting water"},
    {id:"F05",label:"Total Built-up Area (sq.ft.)",type:"number",required:"optional",note:"Scale reference for per-sq.ft. reinstatement cost estimation"},
    {id:"F06",label:"Age of Building (Years)",type:"number",required:"optional",note:"Depreciation basis under ACV method; indicates structural vulnerability to heat/blast/water"},
    {id:"F07",label:"Actual Occupancy at Time of Loss",type:"select",required:"mandatory",options:["Factory","Warehouse","Commercial Shop","Office","Residential","Cold Storage","Mixed","Other"],note:"Surveyor must verify actual use vs. declared occupancy on policy"},
    {id:"F08",label:"Declared vs. Actual Occupancy",type:"toggle",required:"mandatory",options:["Match","Mismatch"],sentiment:"match_mismatch",note:"Mismatch = material change in risk; potential repudiation ground if undisclosed"},
    {id:"F09",label:"Operational Status at Time of Loss",type:"toggle",required:"mandatory",options:["Operational","Shutdown","Holiday","Night Shift"],note:"Active vs. passive peril context; Night-Shift fire with no workers = isolation risk"},
    {id:"F10",label:"Hypothecation / Loss Payee Details",type:"text",required:"optional",note:"Only if not captured at Intimation; needed for correct payment routing"},
  ]},
  "s2": { title:"Section 2 · Incident Details  [★ F11-F12, F16-F20 = Universal;  🔴 F13-F15 = Fire-Only]", fields:[
    {id:"F11",label:"Date & Time of Loss (Verified)  ★ UNIVERSAL",type:"datetime",required:"mandatory",maxToday:true,note:"Verified from FIR / Brigade / authority records; must fall within policy period"},
    {id:"F12",label:"Exact Area / Place of Origin + GPS  ★ UNIVERSAL",type:"text-gps",required:"mandatory",note:"Pinpoint location — cornerstone of cause analysis for ANY peril"},
    {id:"F13",label:"Fire Discovery Condition  🔴 FIRE-ONLY",type:"select",required:"conditional",options:["Smoke Only","Flames Visible","Smouldering","Explosion","Unknown"],fireOnly:true,note:"FIRE-ONLY — each other peril module carries its own equivalent (LT02, EX01, ST01, etc.)"},
    {id:"F14",label:"Duration of Fire  🔴 FIRE-ONLY",type:"text",required:"conditional",fireOnly:true,note:"FIRE-ONLY — fire intensity indicator; cross-check against Brigade records"},
    {id:"F15",label:"Time Fire Brought Under Control  🔴 FIRE-ONLY",type:"time",required:"conditional",fireOnly:true,note:"FIRE-ONLY — end-of-firefighting timeline"},
    {id:"F16",label:"Narrative — Event Start & Spread  ★ UNIVERSAL",type:"textarea-voice",required:"mandatory",note:"Combined insured + surveyor account; applicable to all 12 SFSP perils"},
    {id:"F17",label:"First Person on Scene — Name  ★ UNIVERSAL",type:"text",required:"mandatory",note:"Primary witness identification"},
    {id:"F18",label:"First Person on Scene — Contact  ★ UNIVERSAL",type:"text",required:"conditional",note:"For follow-up witness statement at report stage"},
    {id:"F19",label:"Other Witness — Name & Contact  ★ UNIVERSAL",type:"text",required:"optional",note:"Corroborating account: neighbour / security / shift worker"},
    {id:"F20",label:"CCTV Footage Available  ★ UNIVERSAL",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Evidence flag; footage collected via Document Wizard module"},
  ]},
  "s3": { title:"Section 3 · Authority Intimation  [★ F21-F24, F32 = Universal;  🔴 F25-F31 = Fire-Only]", fields:[
    {id:"F21",label:"Police Informed  ★ UNIVERSAL",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"neutral",note:"Required for Fire (arson), RSMD, Impact, Explosion; FIR cross-ref F22-F24 in all these perils"},
    {id:"F22",label:"FIR Number  ★ UNIVERSAL",type:"text",required:"conditional",note:"Certified copy to be collected via Document Wizard"},
    {id:"F23",label:"FIR Date  ★ UNIVERSAL",type:"date",required:"conditional",note:"Cross-check against date of loss at F11"},
    {id:"F24",label:"Police Station Name  ★ UNIVERSAL",type:"text",required:"conditional",note:"For procuring certified copy at report stage"},
    {id:"F25",label:"Fire Brigade Informed  🔴 FIRE-ONLY",type:"toggle",required:"conditional",options:["Yes","No"],sentiment:"neutral",fireOnly:true,note:"FIRE-ONLY primary; also activated when LT06 (consequential fire from Lightning) or EX12 (secondary fire from Explosion) = Yes"},
    {id:"F26",label:"Brigade Emergency Call Time  🔴 FIRE-ONLY",type:"time",required:"conditional",fireOnly:true,note:"Response lag indicator"},
    {id:"F27",label:"Brigade Arrival Time  🔴 FIRE-ONLY",type:"time",required:"conditional",fireOnly:true,note:"Uncontrolled spread assessment period"},
    {id:"F28",label:"Brigade Station / Unit Name  🔴 FIRE-ONLY",type:"text",required:"conditional",fireOnly:true,note:"For procuring Brigade Report; essential for claims > ₹10 lakh"},
    {id:"F29",label:"No. of Fire Tenders Deployed  🔴 FIRE-ONLY",type:"number",required:"conditional",fireOnly:true,note:"Severity indicator"},
    {id:"F30",label:"Fire Fighting Duration (Minutes)  🔴 FIRE-ONLY",type:"number",required:"conditional",fireOnly:true,note:"Cross-check against F14 fire duration"},
    {id:"F31",label:"Brigade Report Available  🔴 FIRE-ONLY",type:"toggle",required:"conditional",options:["Yes","No"],sentiment:"positive",fireOnly:true,note:"Official document via Document Wizard"},
    {id:"F32",label:"Other Authority Notified  ★ UNIVERSAL",type:"checkbox-detail",required:"optional",placeholder:"Electricity Board / PESO / Factory Inspector / NDRF-SDRF / Geological Survey / Boiler Inspector / Municipal / Other",note:"Universal — relevant across perils: PESO for Explosion, NDRF for STFI, Geological Survey for Subsidence. (Corrected: this field was previously mis-flagged fire-only, which would have hidden it once other peril modules go live.)"},
  ]},
  "s4": { title:"Section 4 · Fire Protection Status  [★ Universal risk-context; Mandatory for Fire & SP perils]", fields:[
    {id:"F33",label:"Sprinkler System Installed  ★ UNIVERSAL",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",fireOnly:true,note:"For Fire: activation affects loss quantum; for SP peril: central to cause analysis"},
    {id:"F34",label:"Sprinkler Operated During Fire  [N/A for SP peril claims]",type:"toggle",required:"conditional",options:["Yes","No","Not Applicable"],sentiment:"positive",fireOnly:true,note:"Label context: 'operated during fire' applies ONLY when PS01 = Fire. For SP peril (non-fire discharge), this field is N/A — see SP06 instead"},
    {id:"F35",label:"On-site Hydrant Points Available  ★ UNIVERSAL",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",fireOnly:true,note:"Permanent water-supply infrastructure; relevant to any fire-origin peril"},
    {id:"F36",label:"Fire Extinguishers Available — Count  ★ UNIVERSAL",type:"number",required:"optional",fireOnly:true,note:"Adequacy vs. IS 2190 norms for premises size/risk category"},
    {id:"F37",label:"Extinguisher Type(s)  ★ UNIVERSAL",type:"text",required:"optional",fireOnly:true,note:"Type must match risk class; DCP on Class E (electrical) fire is ineffective"},
    {id:"F38",label:"Extinguisher Last Service Date  ★ UNIVERSAL",type:"date",required:"optional",fireOnly:true,note:"Lapsed service = potential policy warranty breach"},
    {id:"F39",label:"Smoke Detectors / Fire Alarm System  ★ UNIVERSAL",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",fireOnly:true,note:"Early-warning system; activation log cross-checked against F11 loss time"},
    {id:"F40",label:"Fire Safety Officer Designated  ★ UNIVERSAL",type:"checkbox-detail",required:"optional",fireOnly:true,note:"Mandatory in factories under Factories Act 1948"},
    {id:"F95",label:"Statutory Fire NOC / Fire Dept. Clearance Valid at Loss Date  ★ NEW v2",type:"select",required:"optional",options:["Yes","No","Not Required for This Occupancy"],sentiment:"positive",note:"NEW v2 — UNIVERSAL for industrial/factory risks. Checks statutory compliance beyond physical infrastructure (F33–F40). Valid NOC mandatory under Factories Act 1948 for most industrial premises. Absence = material fact for F90 (Policy Compliance) and FA05 (Material Change in Risk). If 'Yes', log the NOC expiry date in Surveyor's Remarks (F94)."},
  ]},
  "s5": { title:"Section 5 · Damage Assessment — Building  ★ UNIVERSAL", fields:[
    {id:"F41",label:"Building Damaged",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"neutral",note:"Applicable to all SFSP perils that can damage the structure"},
    {id:"F42",label:"Extent of Building Damage",type:"select",required:"mandatory",options:["Negligible (<10%)","Partial (10–50%)","Major (50–75%)","Total (>75%)"],note:"Gross damage category for claim routing and reserve setting"},
    {id:"F43",label:"Components Affected",type:"multi-select",required:"optional",placeholder:"Roof / External Walls / Internal Walls / Columns & Beams / Floor / Doors & Windows / Electrical Wiring / False Ceiling / Plinth",note:"Identifies structural repair scope"},
    {id:"F44",label:"Roof Damage (Approx. %)",type:"number",required:"optional"},
    {id:"F45",label:"Wall Damage (Approx. %)",type:"number",required:"optional"},
    {id:"F46",label:"Structural Stability Assessment",type:"select",required:"mandatory",options:["Safe for Re-entry","Unsafe – Shoring Required","Partial Collapse","Demolition Needed"],bespokeSentiment:true,note:"Safety-critical; triggers Advanced FA22-FA27 when = Unsafe or worse"},
    {id:"F47",label:"Electrical Wiring Condition",type:"select",required:"optional",options:["Intact","Partially Damaged","Fully Burnt"],note:"'Intact at origin point' contradicts electrical cause theory; also relevant for LT/EX perils"},
    {id:"F48",label:"Estimated Building Repair Cost (₹)",type:"number-currency",required:"optional",note:"Surveyor's preliminary field estimate"},
    {id:"F49",label:"Building Reinstatement Value — Surveyor's Estimate (₹)",type:"number-currency",required:"optional",note:"Distinct from policy SI; used for Average Clause check in Advanced FA01-FA03"},
  ]},
  "s6": { title:"Section 6 · Damage Assessment — Plant & Machinery  ★ UNIVERSAL", fields:[
    {id:"F50",label:"Machinery / Equipment Affected",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"neutral"},
    {id:"F51",label:"No. of Machines Affected",type:"number",required:"conditional"},
    {id:"F52",label:"Machine 1 — Description / Name",type:"text",required:"conditional",note:"e.g. 'Injection Moulding Machine No. 3'"},
    {id:"F53",label:"Machine 1 — Make / Model / Serial No.",type:"text",required:"conditional",note:"Identification for OEM report and replacement quotation"},
    {id:"F54",label:"Machine 1 — Year of Manufacturing",type:"number",required:"conditional",note:"Depreciation basis"},
    {id:"F55",label:"Machine 1 — Damage Type",type:"select",required:"conditional",options:["Fully Burnt","Heat Damaged","Smoke Affected","Water Damaged","Impact Damaged","Blast Damaged","Multiple"],note:"Options expanded to cover all 12 SFSP perils"},
    {id:"F56",label:"Machine 1 — Repairable",type:"toggle",required:"conditional",options:["Yes","No","Under Assessment"],sentiment:"positive",note:"Key quantum decision"},
    {id:"F57",label:"Machine 1 — Repair Estimate (₹)",type:"number-currency",required:"conditional",note:"Preliminary from authorized workshop or OEM"},
    {id:"F58",label:"Machine 1 — Book / Invoice Value (₹)",type:"number-currency",required:"conditional",note:"Reference value for proportional loss and depreciation"},
    {id:"F59",label:"Additional Machines — Dynamic Table",type:"dynamic-table",required:"optional",note:"Same component as Engineering module parts grid; rows added dynamically"},
    {id:"F60",label:"Maintenance / AMC Record Available",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Absence may trigger exclusion under policy maintenance warranty clause"},
  ]},
  "s7": { title:"Section 7 · Damage Assessment — Stock  ★ UNIVERSAL", fields:[
    {id:"F61",label:"Stock Affected",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"neutral"},
    {id:"F62",label:"Types of Stock Damaged",type:"multi-select",required:"conditional",placeholder:"Raw Material / WIP / Finished Goods / Packing Material / Consumables / Trading Goods"},
    {id:"F63",label:"Stock Register Available at Site",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"IRDAI / Sec 64UM requirement; absence = primary red flag for inflated stock claims"},
    {id:"F64",label:"Estimated Stock Value at Time of Loss (₹)",type:"number-currency",required:"conditional",note:"Surveyor's on-site estimate; reconciled in Advanced FA28-FA32"},
    {id:"F65",label:"Fully Destroyed Stock Value (₹)",type:"number-currency",required:"optional"},
    {id:"F66",label:"Salvageable / Partly Damaged Stock Value (₹)",type:"number-currency",required:"optional",note:"To be deducted from gross claim"},
    {id:"F67",label:"Third-party / Consignment Stock Present",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",note:"Not insured's loss; must be excluded from quantum"},
    {id:"F68",label:"Stock Valuation Method in Use",type:"select",required:"optional",options:["FIFO","Weighted Average","Market Price","Other"],note:"Must match insured's accounting policy"},
  ]},
  "s8": { title:"Section 8 · Damage Assessment — Contents & Others  ★ UNIVERSAL", fields:[
    {id:"F69",label:"Office Contents / Furniture Damaged",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral"},
    {id:"F70",label:"No. of Content Items Damaged (approx.)",type:"number",required:"conditional"},
    {id:"F71",label:"Estimated Contents Loss Value (₹)",type:"number-currency",required:"optional"},
    {id:"F72",label:"Electronic / EDP Equipment Damaged",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",note:"Computers, servers, UPS — may carry separate EDP cover"},
    {id:"F73",label:"Estimated EDP Loss Value (₹)",type:"number-currency",required:"conditional",note:"Requires OEM/AMC confirmation before settlement"},
  ]},
  "s9": { title:"Section 9 · Loss Quantum & Salvage  ★ UNIVERSAL", fields:[
    {id:"F74",label:"Building Loss — Surveyor's Estimate (₹)",type:"number-currency",required:"optional"},
    {id:"F75",label:"Plant & Machinery Loss — Surveyor's Estimate (₹)",type:"number-currency",required:"optional"},
    {id:"F76",label:"Stock Loss — Surveyor's Estimate (₹)",type:"number-currency",required:"optional"},
    {id:"F77",label:"Contents & Others Loss — Surveyor's Estimate (₹)",type:"number-currency",required:"optional"},
    {id:"F78",label:"TOTAL ESTIMATED LOSS  [AUTO-CALC] (₹)",type:"auto-calc",required:"mandatory",note:"Auto-sum across all four coverage heads; primary field for reserve and routing decisions"},
    {id:"F79",label:"Salvage Segregated on Site",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Insured's immediate duty-to-mitigate obligation"},
    {id:"F80",label:"Estimated Salvage Value (₹)",type:"number-currency",required:"conditional"},
    {id:"F81",label:"Salvage Storage Location",type:"text",required:"conditional",note:"Documents custody; important for insurer's disposal authority"},
    {id:"F82",label:"Debris Clearance Required",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",note:"Covered up to 1% of claim under base SFSP; AO05 if in excess"},
  ]},
  "s10": { title:"Section 10 · Hazards & Utilities  ★ UNIVERSAL", fields:[
    {id:"F83",label:"Hazardous / Flammable Material Present",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"LPG, solvents, nitrates; cross-ref EX02 (Explosion source), BF05 (Bush Fire spread)"},
    {id:"F84",label:"Details of Hazardous Material",type:"text",required:"conditional",note:"Type, quantity, storage location; Petroleum Act / DISH licence compliance"},
    {id:"F85",label:"DG Set — Present & Status at Time of Loss",type:"toggle",required:"optional",options:["Yes","No","Not Applicable"],sentiment:"neutral",note:"Fuel proximity risk; relevant to Fire, Explosion, Lightning"},
    {id:"F86",label:"Boiler / Pressure Vessel on Premises",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",note:"Triggers EX03/EX04 (boiler explosion exclusion) when relevant"},
    {id:"F87",label:"Electricity Supply Status at Time of Loss",type:"select",required:"optional",options:["Active-Normal","Power Cut","On DG","Tripped-Off","Unknown"],note:"Critical for Fire (electrical cause), Lightning (supply active?), Explosion (electrical EX02)"},
  ]},
  "s11": { title:"Section 11 · Surveyor's Observations  [🔴 F88 = Fire-Only;  ★ F89-F94 = Universal]", fields:[
    {id:"F88",label:"Probable Cause of Fire  🔴 FIRE-ONLY",type:"select",required:"conditional",options:["Electrical Short Circuit","Overloading","LPG-Gas Leak","Self-Heating","Careless Use of Fire","Arson Suspected","Lightning","Spontaneous Combustion","Unknown"],fireOnly:true,note:"FIRE-ONLY — cause-of-fire classification. Every other peril module carries its own causal field (EX02, RS01, ST01, LT08, IM01, SL01, WB02, SP02, BF01). Making this dropdown 'peril-conditional' would duplicate those fields. Show ONLY when PS01 = Fire."},
    {id:"F89",label:"Evidence Supporting Cause  ★ UNIVERSAL",type:"text",required:"optional",note:"Key evidence: burn pattern, blast marks, impact point, flood level, ground-movement pattern"},
    {id:"F90",label:"Policy Compliance Observation  ★ UNIVERSAL",type:"textarea-voice",required:"mandatory",note:"Warranty breach, undisclosed change, exclusion flag; auto-fed from EC checklist flags marked 'Applicable'"},
    {id:"F91",label:"Prior Loss History (if known at site)  ★ UNIVERSAL",type:"text",required:"optional",note:"Repeat losses on same risk = fraud indicator; cross-ref FA56"},
    {id:"F92",label:"Overall Summary of Damage  ★ UNIVERSAL",type:"textarea-voice",required:"optional",note:"Narrative across all four heads: Building / P&M / Stock / Contents"},
    {id:"F93",label:"Further Documents / Information Required  ★ UNIVERSAL",type:"text",required:"optional",note:"Surveyor's outstanding action list"},
    {id:"F94",label:"Surveyor's Remarks  ★ UNIVERSAL",type:"textarea-voice",required:"optional",note:"Any observation not captured in structured fields above"},
  ]},
};

export const advancedFields: Record<string, SectionDef> = {
  "s1": { title:"Section A · Coverage Verification — Underinsurance & Policy  ★ UNIVERSAL", fields:[
    {id:"FA01",label:"Assessed Reinstatement Value — Building (₹)",type:"number-currency",required:"mandatory",note:"UNIVERSAL — surveyor's independent assessment; compare with policy SI to determine Average Clause applicability (Sec 64VB)"},
    {id:"FA02",label:"Assessed Reinstatement Value — P&M (₹)",type:"number-currency",required:"mandatory",note:"UNIVERSAL — OEM-based current replacement cost; if > SI, Average Clause applies"},
    {id:"FA03",label:"Underinsurance / Average Clause Applicable",type:"toggle",required:"mandatory",options:["Yes","No","Under Review"],sentiment:"inverse",note:"★ UNIVERSAL — applies to all perils. SFSP: proportionate underinsurance reduction applies without waiver. Bharat Laghu Udyam Suraksha: underinsurance WAIVED up to 15% (Clause F.3). Trigger: if SI < 85% of total value of insurable assets at time of loss, insured bears the proportionate shortfall (Clause F.4). Waiver does NOT apply to Cover for Specific Contents (Clause F.5). For Laghu: document surveyor's assessed value vs the 85% threshold."},
    {id:"FA04",label:"Reinstatement Value Clause (RVC) in Policy",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"UNIVERSAL — RVC = no depreciation on buildings/P&M; fundamentally changes quantum methodology"},
    {id:"FA05",label:"Material Change in Risk During Policy Period",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"UNIVERSAL — undisclosed change in occupancy, new hazardous process, or structural alteration can void cover"},
    {id:"FA06",label:"Policy Exclusions Identified",type:"textarea",required:"mandatory",note:"UNIVERSAL — auto-fed from EC Exclusions Checklist; aggregates all EC flags marked 'Applicable'"},
    {id:"FA07",label:"Mandatory Deductible Amount (₹)",type:"number-currency",required:"optional",note:"★ UNIVERSAL. SFSP: 5% per event; minimum varies by SI tier per location (see EC01). Bharat Laghu Udyam Suraksha: 5% per claim, minimum ₹10,000 flat for all perils (Clause D.1). Terrorism (both policies): per separate Terrorism Clause. Deductible is applied before final claim settlement — it is non-reimbursable."},
  ]},
  "s2": { title:"Section B · Cause & Origin Investigation  [🔴 FIRE-ONLY — FA08 to FA15]", fields:[
    {id:"FA08",label:"Origin Point — GPS + Detailed Description  🔴 FIRE-ONLY",type:"text-gps",required:"mandatory",fireOnly:true,note:"FIRE-ONLY — other perils have equivalent fields: LT01 (Lightning strike), EX07 (Blast epicentre), IM06 (Impact point), SL02 (Ground movement extent)"},
    {id:"FA09",label:"Burn Pattern Observed  🔴 FIRE-ONLY",type:"select",required:"optional",options:["V-Pattern","U-Pattern","Irregular","Inverted-V","Not Determinable"],fireOnly:true,note:"FIRE-ONLY — V-pattern = upward burn from low origin; Inverted-V may indicate accelerant use"},
    {id:"FA10",label:"Electrical Arc Marks Observed  🔴 FIRE-ONLY",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",fireOnly:true,note:"FIRE-ONLY — arc beading on conductors = near-certain short-circuit; photograph and preserve"},
    {id:"FA11",label:"Accelerant Suspected  🔴 FIRE-ONLY",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",fireOnly:true,note:"FIRE-ONLY — distinct odour, pour patterns, unusually rapid spread; trigger chemical lab analysis"},
    {id:"FA12",label:"Explosion / Blast Evidence  🔴 FIRE-ONLY",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",fireOnly:true,note:"FIRE-ONLY — outward force marks, shattered glass, pressure-wave damage"},
    {id:"FA13",label:"Causal Consistency with Insured's Account  🔴 FIRE-ONLY",type:"select",required:"mandatory",options:["Consistent","Inconsistent","Partially Consistent"],fireOnly:true,note:"FIRE-ONLY — primary fraud indicator. Other perils have equivalents: RS03, ST09, IM04, SL06 etc."},
    {id:"FA14",label:"CCTV Footage Review — Findings  🔴 FIRE-ONLY",type:"textarea",required:"optional",fireOnly:true,note:"FIRE-ONLY — time-stamp corroboration with F11"},
    {id:"FA15",label:"Independent Witness Account Summary  🔴 FIRE-ONLY",type:"textarea-voice",required:"optional",fireOnly:true,note:"FIRE-ONLY — neighbour/security/passerby; corroborates or contradicts insured"},
  ]},
  "s3": { title:"Section C · Electrical System Assessment  [🔗 Fire-Only primary; also cross-ref LT & EX when Source=Electrical]", fields:[
    {id:"FA16",label:"Main Electrical Panel Make & Rating (kVA/A)  🔗 CROSS-REF",type:"text",required:"optional",fireOnly:true,note:"Cross-ref: activated by LT (when LT08=Ambiguous) and by EX when Source=Electrical (EX02). NOT by EX06 (centrifugal/mechanical — different mechanism entirely)"},
    {id:"FA17",label:"Last Statutory Electrical Inspection Date  🔗 CROSS-REF",type:"date",required:"optional",fireOnly:true,note:"CEA Regulation 30 mandates periodic inspection; lapsed inspection = compliance failure"},
    {id:"FA18",label:"Circuit Breaker / Fuse Condition at Loss  🔗 CROSS-REF",type:"text",required:"optional",fireOnly:true,note:"'MCB tripped' (normal) vs. 'fuse bypassed' (warranty breach) — critical distinction"},
    {id:"FA19",label:"Transformer Present on Premises  🔗 CROSS-REF",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",fireOnly:true,note:"Transformer oil fire = major industrial fire cause; CEIG certificate check"},
    {id:"FA20",label:"Transformer — Make / Capacity / Age  🔗 CROSS-REF",type:"text",required:"conditional",fireOnly:true,note:"Age > 20 years + no servicing = high failure probability"},
    {id:"FA21",label:"DG Set — Fuel Type / Capacity / Last Filled  🔗 CROSS-REF",type:"text",required:"optional",fireOnly:true,note:"Diesel spill near origin + recent fill = potential accelerant trigger"},
  ]},
  "s4": { title:"Section D · Structural / Engineering Assessment  ★ UNIVERSAL — Storm, Subsidence, Impact, Explosion also trigger", fields:[
    {id:"FA22",label:"Structural Engineer Engaged",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"UNIVERSAL — mandatory when F46 = Unsafe/Collapse regardless of peril"},
    {id:"FA23",label:"Column / Beam / Slab Condition",type:"textarea",required:"mandatory",note:"UNIVERSAL — concrete spalling, rebar exposure, beam deflection; rebuild vs. repair decision"},
    {id:"FA24",label:"Load-Bearing Wall Condition",type:"text",required:"optional",note:"UNIVERSAL — cracking, tilting, bulging; collapse risk"},
    {id:"FA25",label:"Foundation / Settlement Issue",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"UNIVERSAL — fire/storm/flood-induced subsidence"},
    {id:"FA26",label:"Full Civil Reinstatement Cost Estimate (₹)",type:"number-currency",required:"optional",note:"UNIVERSAL — professional civil contractor's quote for total loss"},
    {id:"FA27",label:"Immediate Safety Measures Taken",type:"text",required:"optional",note:"UNIVERSAL — shoring, power isolation, barricading; insured's duty-to-mitigate"},
  ]},
  "s5": { title:"Section E · Stock Valuation — Detailed Reconciliation  ★ UNIVERSAL", fields:[
    {id:"FA28",label:"Opening Stock Value at Period Start (₹)",type:"number-currency",required:"mandatory",note:"Audited balance sheet or stock register baseline"},
    {id:"FA29",label:"Purchases During Period up to Date of Loss (₹)",type:"number-currency",required:"mandatory",note:"Purchase invoices / GST GSTR-2B / bank statements"},
    {id:"FA30",label:"Sales / Dispatch During Period (₹)",type:"number-currency",required:"optional",note:"Sales invoices / e-way bills / GSTR-1"},
    {id:"FA31",label:"Undamaged + Salvaged Closing Stock Value (₹)",type:"number-currency",required:"mandatory",note:"Physically verified post-loss; jointly agreed with insured"},
    {id:"FA32",label:"Computed Stock Loss  [AUTO-CALC] (₹)",type:"auto-calc",required:"mandatory",note:"Standard stock audit formula; cross-check against F64"},
    {id:"FA33",label:"Valuation Method Confirmed",type:"select",required:"optional",options:["FIFO","Weighted Average","Standard Cost","Market Price (if cost records unavailable). Laghu-specified basis (Clause C.2.ii): Raw Material = Landed Cost at Premises; WIP = Input Cost at Time of Loss; Finished Goods = Manufacturing Cost OR Contract Price (goods sold but not dispatched)."],note:"★ UNIVERSAL — confirm basis with insured. Bharat Laghu Udyam Suraksha explicitly defines three stock valuation bases (Clause C.2.ii): Raw Material: landed cost at insured's premises; Stock in Process: input cost at time of loss; Finished Goods: manufacturing cost OR Contract Price. 'Contract Price' applies where the sale contract is cancelled wholly or partly due to insured damage (important for goods sold but not yet dispatched — export, wholesale). Must match insured's accounting policy. Market price used only where cost records unavailable."},
    {id:"FA34",label:"Obsolete / Slow-Moving Stock Identified",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"Old stock at inflated cost; flag for downward adjustment"},
    {id:"FA35",label:"Consignment / Job-Work Stock Identified",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"Third-party goods; exclude from insured's claim quantum"},
  ]},
  "s6": { title:"Section F · Plant & Machinery — Repair vs. Replace  ★ UNIVERSAL", fields:[
    {id:"FA36",label:"OEM / Manufacturer Contacted",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Gold standard for repair feasibility; essential for critical machinery"},
    {id:"FA37",label:"Authorized Repair Quotation (₹)",type:"number-currency",required:"optional",note:"From OEM-authorized service centre"},
    {id:"FA38",label:"New Replacement Quotation — Same Spec (₹)",type:"number-currency",required:"optional",note:"Current market price for equivalent new machine"},
    {id:"FA39",label:"Depreciation Rate Applied (% per annum)",type:"number",required:"optional",note:"Per policy schedule or IRDAI standard rates; ACV basis when RVC not in force"},
    {id:"FA40",label:"Estimated Remaining Useful Life (Years)",type:"number",required:"optional",note:"Cross-ref year of manufacture (F54)"},
    {id:"FA41",label:"Repair vs. Replace Recommendation",type:"textarea-voice",required:"mandatory",note:"Surveyor's professional opinion with cost justification"},
  ]},
  "s7": { title:"Section G · Business Interruption Inputs  ★ UNIVERSAL", fields:[
    {id:"FA42",label:"BI / FLOP Cover Confirmed in Policy",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"neutral",note:"If Yes, all fields below active regardless of operative peril"},
    {id:"FA43",label:"Nature of Products / Business Activity",type:"text",required:"optional",note:"Defines output for loss-of-profit computation"},
    {id:"FA44",label:"Daily Production Capacity / Shift Pattern",type:"text",required:"optional",note:"Downtime quantification basis; cross-check with payroll/utility records"},
    {id:"FA45",label:"Alternate Production Arranged",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Insured's duty to mitigate; reduces BI claim if arranged"},
    {id:"FA46",label:"Temporary Relocation / Extra Expenses (₹)",type:"number-currency",required:"optional",note:"Increased Cost of Working clause"},
    {id:"FA47",label:"Estimated Date of Restart",type:"date",required:"optional",note:"Surveyor's realistic timeline assessment"},
    {id:"FA48",label:"Indemnity Period — as per Policy (Months)",type:"number",required:"optional",note:"From policy schedule; typically 12 or 24 months"},
    {id:"FA49",label:"Key Pending Orders / Contracts Affected",type:"textarea",required:"optional",note:"Supports BI quantum justification"},
  ]},
  "s8": { title:"Section H · Financial Verification Pointers  ★ UNIVERSAL", fields:[
    {id:"FA50",label:"Annual Turnover — Last Financial Year (₹)",type:"number-currency",required:"optional",note:"BI gross profit base; cross-check vs. GSTR-9 annual return"},
    {id:"FA51",label:"GST Returns (GSTR-1 / GSTR-3B) Available",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Most reliable source for verifying purchases/sales/stock pre-loss"},
    {id:"FA52",label:"E-Way Bill Records Available",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Corroborates physical stock movement"},
    {id:"FA53",label:"Audited Financial Statements Available",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Independent opening-stock confirmation"},
    {id:"FA54",label:"Bank Hypothecation on Stock Confirmed",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"neutral",note:"Settlement must route through the lending bank"},
  ]},
  "s9": { title:"Section I · Fraud & Recovery Indicators  ★ UNIVERSAL", fields:[
    {id:"FA55",label:"Days Between Date of Loss & Intimation  [AUTO]",type:"auto-calc",required:"mandatory",note:"Delay > 3 days = IRDAI red flag; > 14 days = potential repudiation ground"},
    {id:"FA56",label:"Previous Claims on Same Risk (Same Peril Class)",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"Repeat claims = pattern fraud; request full claim history from insurer"},
    {id:"FA57",label:"Suspicious / Potentially Doctored Documents Observed",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"Altered dates, overwritten figures, tampered records"},
    {id:"FA58",label:"Multiple Policies on Same Assets",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"Overinsurance: insured cannot profit from a loss; contribution clause applies"},
    {id:"FA59",label:"Financial Distress Indicators Noted",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"Dishonoured cheques, legal notices, locked premises before loss"},
    {id:"FA60",label:"Cooperation Level of Insured",type:"select",required:"mandatory",options:["Full Cooperation","Partial Cooperation","Refused Inspection"],note:"Non-cooperation = breach of fundamental policy condition"},
    {id:"FA61",label:"Third-party / Subrogation Potential",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"e.g. defective equipment, contractor negligence, vehicle owner, airline operator"},
    {id:"FA62",label:"Party at Fault — Details",type:"text",required:"conditional",note:"Name, address, nature of fault; preserve evidence for recovery action"},
    {id:"FA63",label:"Overall Fraud Risk Assessment",type:"textarea-voice",required:"optional",note:"Surveyor's consolidated opinion on claim integrity"},
  ]},
};

export const psFields: FieldDef[] = [
  {id:"PS03",label:"Add-on Covers Opted (from Policy Schedule)",type:"multi-select-auto",required:"auto",placeholder:"See AO sheet for full list",note:"Auto-populated from policy schedule data at Intimation stage. Surveyor completes only 'Relevant to This Loss?' column in AO sheet"},
  {id:"PS04",label:"Policy Structure",type:"select",required:"optional",options:["Annual","Long-Term (Multi-year)","Declaration Policy","Floater Policy","Floater-Declaration Policy"],note:"Declaration/Floater: check latest stock declaration (cross-ref F63, FA28-FA31). Multi-year: confirm current-year premium is paid (PS05)"},
  {id:"PS05",label:"Loss Within Currently Active Policy Period",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"Basic sanity check; especially critical for long-term / multi-year policies"},
  {id:"PS06",label:"Mid-Term Endorsement Since Inception",type:"text",required:"optional",options:["Yes","No + Detail of endorsement"],sentiment:"neutral",note:"Confirms risk profile at date of loss matches the endorsed policy, not just the original schedule. Covers SI changes, add-on additions, address changes"},
  {id:"PS07",label:"Peril Confirmed by Surveyor = Peril Declared at Intimation",type:"toggle",required:"mandatory",options:["Match","Mismatch"],sentiment:"match_mismatch",note:"Cross-check against Intimation module's initial cause description. Mismatch = surveyor must record reason in F90"},
  {id:"PS08",label:"Possible Terrorism Angle / Act of Terrorism Suspected",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"UNIVERSAL — asked regardless of PS01. SFSP: Terrorism is already sub-included in RSMD Peril 5 ('Riot, Strike, Malicious & Terrorism Damage'); PS08=Yes flags the terrorism sub-peril for routing to the separate Terrorism Clause conditions. Bharat Laghu Udyam Suraksha: Terrorism is a SEPARATE standard Event 11 ('Acts of terrorism — Coverage as per Terrorism Clause attached to policy'); PS08=Yes should reroute the claim from RS/Event 10 to Event 11. In both policies, terrorism excess and coverage conditions are governed by the separately attached Terrorism Clause."},
  /* PS09 (Policy Form / Product Type) is defined once, as PS09_FIELD + POLICY_FORM below —
     kept out of this array (and out of a second, drifting copy of the same options) since it
     needs bespoke rendering as the critical router and is handled separately in buildPS0Section(). */
];

export const aoChecklist: ChecklistItem[] = [
  {id:"AO01",name:"Earthquake (Fire & Shock)",activation:"SFSP: Activated when seismic/volcanic activity contributed to loss AND Earthquake add-on is confirmed in the policy schedule. Laghu: NOT APPLICABLE — Earthquake, volcanic eruption, or convulsions of nature is STANDARD covered Event 4; no add-on required.",note:"SFSP: Seismic zone (IS 1893), intensity, structural damage via FA22-FA27. Cross-ref ST09: if STFI + earthquake contributed, check AO01 for SFSP policies only. Laghu: Assess earthquake damage directly under Event 4; ST09=Yes does not trigger AO01."},
  {id:"AO02",name:"Terrorism Damage",activation:"Activated when PS08 = Yes (terrorism suspected)",note:"Detail the suspected act; cross-ref PS08"},
  {id:"AO03",name:"Impact Damage by Insured's Own Vehicles / Forklifts / Cranes / Stackers",activation:"Activated when IM04 ≠ Third Party (own/employee/occupier vehicle)",note:"Cross-ref IM04-IM05"},
  {id:"AO04",name:"Architects, Surveyors & Consulting Engineers' Fees (excess of base 3%)",activation:"SFSP only: relevant when fees exceed 3% of claim (Exclusion 8 cap). Laghu: NOT APPLICABLE — professional fees up to 5% are IN-BUILT (Clause C.4).",note:"Actual professional fee amount (₹) above 3% threshold"},
  {id:"AO05",name:"Debris Removal (excess of base 1%)",activation:"SFSP only: relevant when debris removal exceeds 1% of claim (Exclusion 8 cap). Laghu: NOT APPLICABLE — debris removal up to 2% is IN-BUILT (Clause C.4).",note:"Actual debris removal cost (₹) above 1% threshold; cross-ref F82"},
  {id:"AO06",name:"Forest Fire",activation:"SFSP only: activated when BF03=Yes (forest fire origin) and policy is SFSP. Laghu: NOT APPLICABLE — 'Bush fire, Forest fire and Jungle fire' are ALL standard covered under Laghu Event 7; no add-on required.",note:"Cross-ref BF03-BF04"},
  {id:"AO07",name:"Spontaneous Combustion",activation:"Activated when F88 = Self-Heating / Spontaneous Combustion",note:"Commodity type, storage conditions, moisture content, time in storage"},
  {id:"AO08",name:"Omission to Insure — Additions / Alterations / Extensions",activation:"Relevant when unlisted new construction or alteration exists at time of loss",note:"Date and value of unlisted addition; policy limit typically 5% of Building/M&A SI"},
  {id:"AO09",name:"Deterioration of Stocks in Cold Storage (Power Failure / Temperature Change)",activation:"Activated when F87 = Power Cut AND stock is in cold storage",note:"Outage duration, temperature log, cold-chain breach documentation"},
  {id:"AO10",name:"Loss of Rent / Additional Rent for Alternative Accommodation",activation:"Relevant when building is rendered uninhabitable post-loss",note:"Monthly rent amount (₹); estimated displacement period (months)"},
  {id:"AO11",name:"Start-Up / Shut-Down Expenses",activation:"Relevant to industrial risks after major loss requiring restart",note:"Cost breakdown of start-up expenses (₹); cross-ref FA42 (BI cover confirmed)"},
  {id:"AO12",name:"Escalation Clause",activation:"Check SI adjustment at date of loss vs. inception SI for potential underinsurance",note:"Escalation % applied; adjusted SI at date of loss; used in FA01-FA03 Average Clause computation"},
  {id:"AO13",name:"Spoilage Material Damage Cover",activation:"Relevant when process interruption causes spoilage of materials in process",note:"Value of spoiled material (₹); distinguish from direct fire/peril-physical damage"},
  {id:"AO14",name:"Leakage and Contamination Cover",activation:"Relevant when hazardous/liquid materials contaminate undamaged stock or structure",note:"Scope of contamination; decontamination cost estimate (₹)"},
  {id:"AO15",name:"Temporary Removal of Stocks",activation:"Activated when stock was at a different location at time of loss",note:"Alternate location details; period and value of stock removed; cross-ref EC13"},
];

export const ecChecklist: ChecklistItem[] = [
  {id:"EC01",exclusion:"Policy Excess / Deductible Correctly Applied",detail:"Actual excess deducted (₹). SFSP: identify SI tier per location for correct minimum. Laghu: minimum is always ₹10,000 regardless of SI or peril.",note:"CORRECTED from actual filed policy wordings: SFSP (IRDAN190RP0046V01100001, Exclusion 1): 5% of claim per event for ALL perils — minimum by SI per location: ≤₹10 Cr=₹10,000 | ₹10–100 Cr=₹25,000 | ₹100–1,500 Cr=₹5 Lakh | ₹1,500–2,500 Cr=₹25 Lakh | >₹2,500 Cr=₹50 Lakh. Bharat Laghu Udyam Suraksha (Clause D.1): 5% per claim, minimum ₹10,000 flat (ALL perils). Terrorism (both): per separate Terrorism Clause. Applies per event per insured. Earlier entry '5% for Act-of-God perils only' was INCORRECT — 5% applies uniformly across all perils in both SFSP and Laghu."},
  {id:"EC02",exclusion:"War & Allied Perils Involvement",detail:"Description of any war/insurgency context",note:"Invasion, war, civil war, insurrection — any involvement voids cover. Cross-ref PS08 (terrorism is addressed separately under the Terrorism Exclusion Warranty)"},
  {id:"EC03",exclusion:"Nuclear Risk / Radioactivity Involvement",detail:"Description of any nuclear/radioactive element",note:"Nuclear reaction, radiation, radioactive contamination — absolute exclusion regardless of causation chain"},
  {id:"EC04",exclusion:"Pollution / Contamination — Not Caused by an Insured Peril",detail:"Description and timeline relative to the insured peril",note:"Pre-existing pollution or process-caused contamination is excluded. Contamination RESULTING from an insured peril (e.g. chemical spill from a flood) may be covered — cross-ref AO14"},
  {id:"EC05",exclusion:"Bullion, Curios, Manuscripts, Documents, Computer Records Beyond Limits",detail:"Affected items and claimed value (₹)",note:"SFSP limit for these special items is ₹10,000; amounts above require specific declaration or a separate policy"},
  {id:"EC06",exclusion:"Cold Storage Stock Damage From Temperature Change Alone",detail:"Outage duration; confirmed cause of temperature change",note:"Only applicable if cold-storage stock is claimed. Temperature change without an insured peril triggering it is excluded — cross-ref AO09. Power failure from an insured peril (e.g. storm damage to substation) may qualify"},
  {id:"EC07",exclusion:"Electrical Machine / Apparatus — Damage Confined to Source Item Only",detail:"Item(s) affected; whether damage spread beyond the source item",note:"SFSP Exclusion 7: over-running, short-circuit, self-heating damage CONFINED TO THE ORIGINATING ITEM is excluded from Fire cover. Fire spreading to OTHER items from the electrical fault IS covered. Cross-ref F47 (wiring condition), LT08 (lightning vs. ordinary electrical breakdown)"},
  {id:"EC08",exclusion:"Professional Fees / Debris Removal Claimed Beyond Base Caps Without Add-on",detail:"Amount claimed vs. cap; confirm AO04/AO05 opted",note:"Base cover: professional fees 3%; debris removal 1% of claim. Excess is excluded without AO04 (fees) and AO05 (debris)"},
  {id:"EC09",exclusion:"Consequential Loss Claimed Under Base Property Policy",detail:"Description of any consequential loss elements in the claim",note:"Loss of earnings, loss of market, delay damages, penalty clauses — ALL excluded from base SFSP property cover. Only claimable under a separate BI/FLOP policy — cross-ref FA42"},
  {id:"EC10",exclusion:"Spoilage From Process Interruption Without Spoilage Add-on",detail:"Spoilage value (₹); confirm AO13 opted",note:"Spoilage of goods from process interruption not caused by physical peril damage is excluded without AO13"},
  {id:"EC11",exclusion:"Theft During or After the Insured Peril — Outside RSMD Provision",detail:"Description of theft; value; confirmed whether RSMD cover exists",note:"Property stolen during/after fire/storm/flood is excluded from the property peril; requires a separate burglary/theft policy. Exception: under RSMD, RS09 checks this separately. Cross-ref F79 (salvage security)"},
  {id:"EC12",exclusion:"Earthquake / Volcanic Contribution to Loss",detail:"Description of any seismic/volcanic element; confirm AO01 opted",note:"Seismic or volcanic contribution to any non-earthquake claim is excluded without AO01. Cross-ref ST09 (STFI + earthquake)"},
  {id:"EC13",exclusion:"Property at Another Location Beyond 60-Day Exception",detail:"Location; duration of removal; confirm AO15 if > 60 days — cross-ref AO15",note:"Temporarily removed stock/property is covered for up to 60 days (during repairs/cleaning). Beyond 60 days or for other reasons, AO15 must be opted"},
];

export const gcChecklist: ChecklistItem[] = [
  {id:"GC01",condition:"Discrepancy Between Proposal-Form Declarations and Site-Verified Facts",note:"Misrepresentation/non-disclosure flag; any material discrepancy must be recorded in F90 (Policy Compliance Observation) and FA05 (Material Change in Risk)"},
  {id:"GC02",condition:"Building Fall / Displacement — Date & 7-Day Notice Given to Insurer",note:"Active for structural-collapse scenarios (any peril). Several insurer wordings require written notice of building fall within 7 days as a specific condition of cover"},
  {id:"GC03",condition:"Premises Unoccupied Immediately Prior to Loss",note:"Unsanctioned vacancy beyond 30 consecutive days may void or restrict cover. 'Unoccupied' = no staff present, not merely after normal working hours"},
  {id:"GC04",condition:"Change of Ownership / Interest in Property Since Policy Inception",note:"Without insurer's endorsement, cover may lapse on change of ownership. Confirm whether any sale, mortgage, or transfer of interest occurred since last renewal"},
  {id:"GC05",condition:"Property Also Covered Under a Marine / Transit Policy at Time of Loss",note:"Stock in transit at time of loss may be covered under a marine policy; SFSP contribution clause applies — cross-ref FA58"},
  {id:"GC06",condition:"Claim Documents Submitted Within Insurer's Allowed Timeline",note:"Cross-ref FA55 (delay days auto-calculated). Most insurers require claim forms within 7-14 days and full documentation within 60-90 days of loss"},
  {id:"GC07",condition:"Loss-Minimisation Steps Taken by Insured",note:"Policy condition: insured must take all reasonable steps to minimise loss. Document steps taken (stock removal, temporary repairs, fire suppression attempt, sandbagging for flood)"},
  {id:"GC08",condition:"Salvage / Damaged Items Preserved for Inspection Before Survey",note:"Disposal of damaged goods before survey completion is a breach of policy conditions that can prejudice the claim — cross-ref F79-F81"},
  {id:"GC09",condition:"Insured's Settlement Preference — Cash Settlement vs. Reinstatement",note:"Cross-ref FA04 (RVC in Policy); if RVC operative, reinstatement-in-kind avoids depreciation. Surveyor notes preference but does not commit insurer to either mode"},
];

export const PERIL_TILES_BASE: PerilTile[] = [
  {key:'Fire', icon:'🔥', enabled:true},
  {key:'Lightning', icon:'⚡', enabled:true},
  {key:'Explosion-Implosion', icon:'💥', enabled:true},
  {key:'Aircraft Damage', icon:'✈️', enabled:true},
  {key:'Riot, Strike & Terrorism (RSMD)', icon:'🚨', enabled:true},
  {key:'Storm, Cyclone & Flood (STFI)', icon:'🌊', enabled:true},
  {key:'Impact Damage', icon:'🚛', enabled:true},
  {key:'Subsidence & Landslide', icon:'⛰️', enabled:true},
  {key:'Water Tank Bursting', icon:'💧', enabled:true},
  {key:'Missile Testing Operations', icon:'🚀', enabled:true},
  {key:'Sprinkler Leakage', icon:'🚿', enabled:true},
  {key:'Bush Fire', icon:'🌳', enabled:true},
  {key:'Cause Undetermined', icon:'❔', enabled:true},
];

export const PERIL_TILES_LAGHU_EXTRA: PerilTile[] = [
  {key:'Earthquake', icon:'🌍', enabled:false},
  {key:'Theft within 7 Days', icon:'🔓', enabled:true},
];

export const POLICY_FORM = {
  SFSP: 'SFSP — Standard Fire & Special Perils (IRDAN190RP0046V01100001)',
  LAGHU: 'Bharat Laghu Udyam Suraksha ₹5 Cr–₹50 Cr (IRDAN190RP0012V02202021)',
  SOOKSHMA: 'Bharat Sookshma Udyam Suraksha <₹5 Cr',
  OTHER: 'Other',
};

export const PS09_FIELD: FieldDef = { id:'PS09', label:'Policy Form / Product Type', type:'select',
  options:[POLICY_FORM.SFSP, POLICY_FORM.LAGHU, POLICY_FORM.SOOKSHMA, POLICY_FORM.OTHER],
  required:'mandatory', note:'CRITICAL ROUTER — set this first. It determines how many peril tiles PS01 offers (12 under SFSP, 14 under Bharat Laghu/Sookshma), and changes the excess/underinsurance/add-on rules used later in this survey. Laghu (14 perils): Earthquake = standard Event 4; Terrorism = separate Event 11; Theft = standard Event 14; Forest Fire = standard Event 7. Underinsurance waived up to 15% (Laghu Clause F.3); trigger at SI < 85% of asset value. Excess minimum: SFSP tiered by SI (₹10K–₹50L); Laghu flat ₹10,000. Professional fees: SFSP 3% / Laghu 5% (in-built). Debris removal: SFSP 1% / Laghu 2% (in-built). Laghu Start-Up expenses: ₹5L in-built. Stock valuation basis is explicitly defined in Laghu (see FA33).' };

export const CONDITIONAL_RULES: ConditionalRule[] = [
  { parent:'F21', equals:['Yes'], children:['F22','F23','F24'] },
  { parent:'F25', equals:['Yes'], children:['F26','F27','F28','F29','F30','F31'] },
  { parent:'F33', equals:['Yes'], children:['F34'] },
  { parent:'F41', equals:['Yes'], children:['F42','F43','F44','F45','F46','F47','F48','F49'] },
  { parent:'F50', equals:['Yes'], children:['F51','F52','F53','F54','F55','F56','F57','F58','F59','F60'] },
  { parent:'F61', equals:['Yes'], children:['F62','F63','F64','F65','F66','F67','F68'] },
  { parent:'F69', equals:['Yes'], children:['F70','F71'] },
  { parent:'F72', equals:['Yes'], children:['F73'] },
  { parent:'F79', equals:['Yes'], children:['F80','F81'] },
  { parent:'F83', equals:['Yes'], children:['F84'] },
  { parent:'FA19', equals:['Yes'], children:['FA20'] },
  // Peril-module conditionals (from LT/EX/AC/IM/BF/TH sheets — see 'Conditional On' column)
  { parent:'LT03', equals:['Yes'], children:['LT04'] },
  { parent:'EX03', equals:['Yes'], children:['EX04'] },
  { parent:'EX04', equals:['Yes'], children:['EX05'] },
  { parent:'AC03', equals:['Yes'], children:['AC04'] },
  { parent:'IM01', equals:['Road Vehicle (Motor Vehicle)','Rail Vehicle'], children:['IM02','IM03'] },
  { parent:'IM04', notEquals:['Third Party'], children:['IM05'] },
  { parent:'IM04', equals:['Third Party'], children:['IM09'] },
  { parent:'BF03', equals:['Yes'], children:['BF04'] },
  { parent:'TH06', equals:['Yes'], children:['TH07'] },
];

export const LT_FIELDS: FieldDef[] = [
  {id:"LT01",label:"Point of Lightning Strike",type:"text-gps",required:"mandatory",note:"Precise strike point — may differ from F12 (area of origin) if fire travelled along a conductor from the strike point"},
  {id:"LT02",label:"Physical Strike Evidence Observed",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"Char marks, scorching, melted conductor, shattered masonry, split tree nearby — physical evidence is mandatory for causal opinion"},
  {id:"LT03",label:"Lightning Arrestor / Earthing System Installed",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Functioning earthing system affects whether lightning constitutes direct cause vs. indirect electrical effect on equipment"},
  {id:"LT04",label:"Earthing System Tested / Functional at Loss",type:"toggle",required:"conditional",options:["Yes","No","Not Tested"],sentiment:"positive",note:"Non-functional earthing on a risk that declared earthing at proposal stage = material non-disclosure"},
  {id:"LT05",label:"Met Dept (IMD) Bulletin Confirming Lightning Activity",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"IMD district-level reports or local weather station data; storm date/time must align with F11"},
  {id:"LT06",label:"Consequential Fire Triggered by Lightning",type:"toggle",required:"conditional",options:["Yes","No"],note:"CRITICAL: if Yes → also activate Fire-Only fields F13-F15 and F25-F32 (Brigade). F16-F24 are already universal and already collected"},
  {id:"LT07",label:"Electrical / Electronic Equipment Affected",type:"textarea",required:"optional",note:"List damaged equipment; activate FA16-FA21 (Electrical System Assessment) when LT08 = Ambiguous"},
  {id:"LT08",label:"Damage Pattern Classification",type:"select",required:"mandatory",options:["Clearly Lightning-Caused","Ambiguous — activate FA16-FA21","Suggests Ordinary Electrical Breakdown"],note:"CRITICAL DISTINCTION: ordinary electrical breakdown (short circuit, self-heating) of a single item is EXCLUDED under Fire cover (SFSP Exclusion 7). Lightning damage is NOT subject to that exclusion. When Ambiguous → activate FA16-FA21 Electrical Assessment to differentiate"},
  {id:"LT09",label:"Witness to Strike Event",type:"text",required:"optional",note:"Name and contact of person who saw or heard the lightning strike"},
  {id:"LT10",label:"Surveyor's Causal Opinion — Lightning",type:"textarea-voice",required:"mandatory",note:"Must address LT08 classification: direct lightning cause vs. ordinary electrical breakdown. This distinction has direct quantum impact"},
];

export const EX_FIELDS: FieldDef[] = [
  {id:"EX01",label:"Type of Event",type:"select",required:"mandatory",options:["Explosion","Implosion"],note:"Explosion = outward force; Implosion = inward collapse (vacuum vessels, sealed containers). Different damage patterns and exclusions apply"},
  {id:"EX02",label:"Source / Cause of Explosion",type:"select",required:"mandatory",options:["Gas Cylinder-LPG","Boiler-Pressure Vessel","Chemical Reaction","Electrical","Dust Explosion","Compressor","Unknown-Other"],note:"KEY: if Electrical → activate FA16-FA21 (Electrical System Assessment). Note: correct cross-ref is EX02=Electrical, NOT EX06 (centrifugal/mechanical — entirely different mechanism)"},
  {id:"EX03",label:"Boiler / Pressure Vessel Involved",type:"toggle",required:"mandatory",options:["Yes","No"],note:"Cross-ref F86. If Yes → immediately check EX04 (critical exclusion)"},
  {id:"EX04",label:"If Boiler Involved — Explosion From Its Own Generated Steam Pressure",type:"toggle",required:"conditional",options:["Yes","No"],sentiment:"inverse",note:"CRITICAL EXCLUSION: SFSP expressly excludes boiler/pressure-vessel explosion resulting from its own generated steam/pressure. Only a separate Boiler & Machinery / Machinery Breakdown policy responds to this"},
  {id:"EX05",label:"Separate Boiler & Machinery Policy in Force",type:"toggle",required:"conditional",options:["Yes","No"],sentiment:"positive",note:"COVERAGE GAP ALERT: if EX04=Yes and EX05=No, the boiler explosion itself is UNINSURED; only consequential blast damage to other property may be recoverable under SFSP"},
  {id:"EX06",label:"Centrifugal-Force Damage to Rotating Machinery",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE — damage to rotating machinery from its own centrifugal force is not covered under SFSP"},
  {id:"EX07",label:"Blast Epicentre — Location",type:"text-gps",required:"mandatory",note:"Analogous to FA08 (fire origin point) — precise epicentre, not just the affected area"},
  {id:"EX08",label:"Shattering / Structural Displacement Pattern",type:"textarea",required:"optional",note:"Outward force evidence, crater, shockwave marks; documents blast propagation direction"},
  {id:"EX09",label:"Statutory Explosives / PESO Licence Held for Site",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"PESO = Petroleum and Explosives Safety Organisation; absence may indicate unlicensed storage = warranty breach"},
  {id:"EX10",label:"Explosives Controller / PESO Incident Report Filed",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Statutory authority reporting; may be mandatory depending on explosive type and quantity"},
  {id:"EX11",label:"Casualties / Injuries Reported",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"Liability flag; separate obligation under Factories Act; not covered under property policy but surveyor must note"},
  {id:"EX12",label:"Secondary Fire Following Explosion",type:"toggle",required:"conditional",options:["Yes","No"],note:"If Yes → also activate Fire-Only fields F13-F15 and F25-F32 (Fire Brigade); union both peril modules' field-group arrays"},
  {id:"EX13",label:"Surveyor's Causal Opinion — Explosion",type:"textarea-voice",required:"mandatory",note:"Must address: (a) source/cause EX02, (b) boiler exclusion EX04, (c) centrifugal exclusion EX06"},
];

export const AC_FIELDS: FieldDef[] = [
  {id:"AC01",label:"Nature of Aircraft Impact",type:"select",required:"mandatory",options:["Aircraft-Helicopter Crash","Part(s) Fell From Aircraft","Cargo-Object Dropped","Mid-Air Disintegration Debris"],note:"Classification drives causation analysis; especially important for AC05 pressure-wave exclusion check"},
  {id:"AC02",label:"Aircraft Identification — Type / Operator (if known)",type:"text",required:"optional",note:"DGCA registration, airline name, aircraft type; relevant for subrogation (AC07) and official investigation linkage"},
  {id:"AC03",label:"DGCA / AAI / Airport Authority Notified",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"DGCA = Directorate General of Civil Aviation; notification may be mandatory; report is primary evidence"},
  {id:"AC04",label:"Accident Investigation Report Reference",type:"text",required:"conditional",note:"DGCA accident/incident reference number; official report is key evidence document"},
  {id:"AC05",label:"Damage Mechanism",type:"select",required:"mandatory",options:["Physical Impact (Aircraft/Debris)","Pressure Wave-Sonic Boom ONLY","Both Physical and Pressure Wave"],note:"CRITICAL EXCLUSION: pressure-wave/sonic-boom-only damage (no physical debris impact) is EXCLUDED under this peril. Only physical-impact or combined claims are covered. Document this distinction carefully in AC08"},
  {id:"AC06",label:"Wreckage / Debris Disposition",type:"select",required:"optional",options:["Removed by Authority","Retained on Site","Photographed Only by Surveyor"],note:"Authorities often remove debris quickly; surveyor must photograph and document before removal"},
  {id:"AC07",label:"Third-Party Liability Potential — Airline / Operator",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Subrogation flag — cross-ref FA61-FA62. Insurer pays claim then recovers from airline/operator's liability insurer"},
  {id:"AC08",label:"Surveyor's Causal Opinion — Aircraft Damage",type:"textarea-voice",required:"mandatory",note:"Must address AC05 (physical impact vs. pressure-wave only) — the single most important exclusion determination for this peril"},
];

export const RS_FIELDS: FieldDef[] = [
  {id:"RS01",label:"Nature of Event",type:"select",required:"mandatory",options:["Riot","Civil Commotion","Strike — Insured's Own Workers","Strike — External-General","Malicious Act — Identified Person(s)","Malicious Act — Unidentified Person(s)"],note:"Classification drives burden of proof; 'Identified person(s)' requires a stronger evidence chain for malicious intent"},
  {id:"RS02",label:"FIR Lodged",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"Cross-ref F22-F24 for FIR details already collected. FIR is primary evidence; its absence is a red flag for RSMD claims"},
  {id:"RS03",label:"External Violent Means — Visible Physical Damage Evident",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"Core test in SFSP RSMD wording. Policy responds to physical damage by external violent means; alleged damage without physical evidence shifts burden to insured"},
  {id:"RS04",label:"Civil Commotion / Labour Dispute Context",type:"textarea",required:"optional",note:"Background: union demands, management actions, prior warnings, public records of the dispute"},
  {id:"RS05",label:"Curfew / Section 144 / Prohibitory Orders in Force",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Official orders confirm the civil commotion context; cross-reference with district administration records"},
  {id:"RS06",label:"Government Confiscation / Requisition / Lawful Order Involved",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: dispossession or damage by lawful government order is not covered under RSMD. A Expropriation/Political Risk policy responds to this"},
  {id:"RS07",label:"Unlawful Occupation of Premises by Third Party",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: damage arising from unlawful occupation is not covered under standard SFSP RSMD"},
  {id:"RS08",label:"Loss Solely From Work Stoppage (No Physical Damage)",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: RSMD cover responds to physical damage ONLY; cessation-of-work losses or productivity loss from a strike are not covered"},
  {id:"RS09",label:"Burglary / Theft / Housebreaking During the Event",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: theft during a riot is not covered under RSMD (requires a separate burglary policy). Cross-ref F79 salvage security"},
  {id:"RS10",label:"Items / Areas Vandalized — Description",type:"textarea",required:"mandatory",note:"Detailed description of vandalized assets; basis for quantum assessment"},
  {id:"RS11",label:"Political Party / Group / Union Identified (if any)",type:"text",required:"optional",note:"Identity of group; relevant for government/legal proceedings and possible third-party liability"},
  {id:"RS12",label:"Media / Press Coverage of Incident",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Newspaper reports, TV footage = independent evidence of the riot/commotion event"},
  {id:"RS13",label:"Surveyor's Causal Opinion — RSMD",type:"textarea-voice",required:"mandatory",note:"SFSP: Terrorism is PART of Peril 5 ('Riot, Strike, Malicious & Terrorism Damage'); the RS module covers all sub-causes of this composite peril including terrorism. PS08=Yes within an SFSP RSMD claim flags the terrorism angle for the Terrorism Clause. Bharat Laghu Udyam Suraksha: RSMD is Event 10 and does NOT include terrorism; terrorism is a SEPARATE standard Event 11. For Laghu claims where PS08=Yes, redirect to Event 11 (Terrorism Clause) — the RS module (Event 10) does not apply. PS08 is always asked universally before the specific RS module is completed."},
];

export const ST_FIELDS: FieldDef[] = [
  {id:"ST01",label:"Type of Weather Event",type:"select",required:"mandatory",options:["Storm-Cyclonic Storm","Typhoon","Tempest","Hurricane","Tornado","Flash Flood","River Flood","Urban Waterlogging-Inundation","Combination"],note:"Each sub-type has a different damage mechanism; combination = both wind and water, needs split quantum"},
  {id:"ST02",label:"IMD / Meteorological Bulletin Reference",type:"text",required:"optional",note:"IMD district forecast or actual observation data; storm date/time must corroborate F11"},
  {id:"ST03",label:"Cyclone / Storm Name (if named by IMD)",type:"text",required:"optional",note:"Named cyclones (e.g. Tauktae, Amphan) have extensive official records; facilitates evidence gathering"},
  {id:"ST04",label:"Wind Speed at Site (km/h, if known)",type:"number",required:"optional",note:"Sustained winds > 60 km/h typically cause structural damage to vulnerable roofs/structures"},
  {id:"ST05",label:"Rainfall Recorded at Site (mm, if known)",type:"number",required:"optional",note:"Local gauge or IMD gridded data; calibrates flood water level against recorded rainfall"},
  {id:"ST06",label:"Flood Water Level at Site (ft or m above plinth/floor)",type:"number",required:"optional",note:"Determines what was submerged; critical for stock and contents quantum"},
  {id:"ST07",label:"Duration of Inundation",type:"text",required:"optional",note:"Prolonged submergence distinguishes total-loss stock from partially salvageable"},
  {id:"ST08",label:"Source of Flood Water",type:"select",required:"optional",options:["River Overflow","Dam-Reservoir Release","Urban Drainage Backup","Storm Surge-Coastal","Cloudburst-Flash Flood","Unknown"],note:"Identifies infrastructure-driven flood — dam release may create subrogation opportunity against government"},
  {id:"ST09",label:"Earthquake / Volcanic / Convulsion-of-Nature Contribution",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",formTag:"SFSP: EXCLUDED / LAGHU: STANDARD",note:"CRITICAL EXCLUSION: SFSP STFI cover EXCLUDES loss resulting from earthquake/volcanic eruption UNLESS the Earthquake add-on (AO01) is also opted. If Yes → check AO01 immediately"},
  {id:"ST10",label:"Early Warning Issued by Authorities",type:"toggle",required:"optional",options:["Yes","No"],note:"NDRF/SDMA alerts; failure to act on warning may be raised as duty-to-mitigate defence by insurer"},
  {id:"ST11",label:"Evacuation Undertaken",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Documents insured's response to warning; relevant to stock removal (AO15) prior to flood"},
  {id:"ST12",label:"Flood-Protection Measures at Site",type:"text",required:"optional",note:"Bunding, stop-logs, pumps, raised platforms — existing measures affect residual loss level"},
  {id:"ST13",label:"Water Damage vs. Wind/Structural Damage — Split Estimate",type:"textarea",required:"optional",note:"Two damage components need different repair treatment; pre-splitting at field stage avoids quantum disputes"},
  {id:"ST14",label:"Surveyor's Causal Opinion — STFI",type:"textarea-voice",required:"mandatory",note:"Must address ST09 (earthquake contribution exclusion) and confirm each damage component falls within the declared weather-event peril"},
];

export const IM_FIELDS: FieldDef[] = [
  {id:"IM01",label:"Impacting Object",type:"select",required:"mandatory",options:["Road Vehicle (Motor Vehicle)","Rail Vehicle","Animal","Other"],note:"Classification drives exclusion analysis (especially IM04) and third-party recovery potential"},
  {id:"IM02",label:"Vehicle Registration No. / Rail Vehicle Details",type:"text",required:"conditional",note:"Registration enables third-party insurer identification for subrogation (cross-ref FA61)"},
  {id:"IM03",label:"Driver / Operator — Name & Contact",type:"text",required:"conditional",note:"For witness statement and third-party liability proceedings"},
  {id:"IM04",label:"Ownership of Impacting Vehicle / Animal",type:"select",required:"mandatory",options:["Third Party","Insured's Own Vehicle","Employee's Vehicle (in course of employment)","Occupier's Vehicle","Unknown"],note:"CRITICAL EXCLUSION: base SFSP cover EXCLUDES impact by (a) insured's own vehicle, (b) employee's vehicle in course of employment, (c) occupier's vehicle. ONLY third-party impact is covered under the base IM peril"},
  {id:"IM05",label:"If Own/Employee/Occupier — Add-on AO03 Confirmed in Policy",type:"toggle",required:"conditional",options:["Yes","No"],sentiment:"positive",note:"COVERAGE CHECK: if IM04 = Own/Employee/Occupier and AO03 (Impact by Insured's Own Vehicles) is not opted → this loss is UNINSURED under the base policy"},
  {id:"IM06",label:"Point of Impact — Location",type:"text-gps",required:"mandatory",note:"Precise impact point; photographs essential; analogous to FA08 for Fire"},
  {id:"IM07",label:"Visible Physical Damage Description",type:"textarea",required:"mandatory",note:"Structural and material damage at impact point; basis for quantum assessment"},
  {id:"IM08",label:"Police Report / FIR Filed",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Especially relevant for vehicle collisions; police report is primary evidence; cross-ref F22-F24"},
  {id:"IM09",label:"Third-Party Vehicle Insurance Details",type:"text",required:"conditional",note:"Insurance company, policy number, contact; enables subrogation recovery — cross-ref FA61-FA62"},
  {id:"IM10",label:"Surveyor's Causal Opinion — Impact Damage",type:"textarea-voice",required:"mandatory",note:"Must address IM04 (own vs. third-party vehicle) — the most common coverage ground for exclusion in Impact claims"},
];

export const SL_FIELDS: FieldDef[] = [
  {id:"SL01",label:"Type of Ground Movement",type:"select",required:"mandatory",options:["Subsidence","Landslide","Rockslide","Combination"],note:"Different mechanisms: rockslide = kinetic impact; subsidence = gradual settlement; landslide = flowing mass movement"},
  {id:"SL02",label:"Extent & Direction of Ground Movement",type:"textarea",required:"mandatory",note:"Volume, spread direction, rate of movement; basis for structural engineer's assessment (FA22-FA27)"},
  {id:"SL03",label:"New Structure Undergoing Normal Settlement",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: settlement of a newly constructed building as it consolidates under its own load is not covered"},
  {id:"SL04",label:"Made-Up / Filled Ground at Site",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: settlement of made-up, reclaimed, or filled ground; common on industrial estates built on former wetlands or quarries"},
  {id:"SL05",label:"Coastal or River Erosion Involved",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: gradual erosion by water action is excluded; storm-surge-induced erosion in one event may be arguable under STFI peril"},
  {id:"SL06",label:"Defective Design / Workmanship / Materials Suspected",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE AND recovery flag: defective design is excluded from SFSP but triggers professional liability claim against designer/contractor — cross-ref FA61-FA62"},
  {id:"SL07",label:"Recent Demolition / Excavation / Construction At or Near Site",type:"toggle",required:"mandatory",options:["Yes","No"],note:"EXCLUDED if arising from insured's OWN works. If at NEIGHBOURING site → third-party recovery potential. Document clearly which party caused the excavation"},
  {id:"SL08",label:"Mining Activity in Vicinity",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Undermining by mining can constitute subsidence; potential subrogation against mining operator"},
  {id:"SL09",label:"Geotechnical / Soil Investigation Report Available",type:"toggle",required:"optional",options:["Yes","No"],note:"Soil report at construction stage often reveals pre-existing vulnerabilities; insurer may argue known risk = non-disclosure"},
  {id:"SL10",label:"Government Landslide / Subsidence-Prone Zone Notification",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"inverse",note:"State geology department or NDMA hazard-zone maps; location in known zone = potential pre-existing condition argument"},
  {id:"SL11",label:"Crack Pattern Photographed & Measured",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Crack width, direction, stepped vs. diagonal — documents movement type; important input for structural engineer"},
  {id:"SL12",label:"Structural Engineer Engaged",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Cross-ref FA22; mandatory when building is unsafe (F46 = Unsafe/Collapse) or when SL03-SL07 exclusion flags are raised"},
  {id:"SL13",label:"Surveyor's Causal Opinion — Subsidence / Landslide",type:"textarea-voice",required:"mandatory",note:"Must address ALL FIVE exclusion flags (SL03-SL07) individually; each must be confirmed or ruled out"},
];

export const WB_FIELDS: FieldDef[] = [
  {id:"WB01",label:"Source of Water",type:"select",required:"mandatory",options:["Overhead Tank","Underground Sump","Internal Plumbing Pipe (non-sprinkler)","Apparatus (Boiler Feed-Cooling)","RO-Water Treatment Unit","Other"],note:"Identifies which installation failed; determines maintenance responsibility and warranty compliance"},
  {id:"WB02",label:"Nature of Failure",type:"select",required:"mandatory",options:["Bursting Under Pressure","Overflow (Level-Float Failure)","Corrosion Failure","Joint-Fitting Failure","Freeze-Frost Damage"],note:"Different failure modes imply different maintenance standards; corrosion failure may indicate long-term neglect"},
  {id:"WB03",label:"Tank / Pipe Material & Age",type:"text",required:"optional",note:"HDPE, GI, CI, PVC — material dictates expected life; very old GI pipes with known corrosion = potential warranty issue"},
  {id:"WB04",label:"Tank Capacity (Litres)",type:"number",required:"optional",note:"Volume that could have been released; calibrates maximum water damage potential"},
  {id:"WB05",label:"Location of Failure",type:"text-gps",required:"mandatory",note:"Exact failure point (roof, floor, basement, corridor, service shaft); cross-ref F12"},
  {id:"WB06",label:"Duration Water Ran Before Discovery",type:"text",required:"optional",note:"Extended flow before discovery = greater stock/contents loss; relevant to duty-to-mitigate assessment"},
  {id:"WB07",label:"Maintenance / Plumber / AMC Report Available",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Regular maintenance records; absence = potential warranty breach if corrosion failure is found"},
  {id:"WB08",label:"Overflow Due to Automatic Level-Control Failure",type:"toggle",required:"optional",options:["Yes","No"],note:"Float valve or electronic sensor failure; maintenance log for the control system is key evidence"},
  {id:"WB09",label:"Areas / Items Water-Damaged",type:"textarea",required:"mandatory",note:"Detailed description of affected areas, stock, equipment, documents; basis for quantum"},
  {id:"WB10",label:"Surveyor's Causal Opinion — Water Tank / Pipe Bursting",type:"textarea-voice",required:"mandatory",note:"Distinguish from sprinkler leakage (SP peril); confirm this is a non-sprinkler water installation"},
];

export const MT_FIELDS: FieldDef[] = [
  {id:"MT01",label:"Nature of Loss",type:"select",required:"mandatory",options:["Debris Impact","Shockwave-Blast Overpressure","Fire From Debris","Other"],note:"Rare peril; document mechanism carefully as this will rarely have precedent in insurer's claims history"},
  {id:"MT02",label:"Distance of Site from Testing Range / Facility (km)",type:"number",required:"optional",note:"Government testing ranges are mapped; proximity cross-checked against official range boundaries"},
  {id:"MT03",label:"Official Notification / Advisory from Defence or Government Authority",type:"toggle",required:"optional",options:["Yes","No"],note:"DRDO, Ministry of Defence, or State Government advisory is primary evidence of the testing event"},
  {id:"MT04",label:"Date & Time of Testing Event (officially confirmed)",type:"datetime",required:"optional",note:"Must align with F11 (date/time of loss); official records provide the timeline"},
  {id:"MT05",label:"Physical Debris / Fragment Recovered at Site",type:"toggle",required:"conditional",options:["Yes","No"],note:"If Yes → preserve and photograph; official confirmation of debris origin required from Defence Ministry"},
  {id:"MT06",label:"Authority Report / Communication Reference",type:"text",required:"optional",note:"Official communication number or report reference from Defence/DRDO/Government"},
  {id:"MT07",label:"Surveyor's Causal Opinion — Missile Testing",type:"textarea-voice",required:"mandatory",note:"Requires positive confirmation from government authority; surveyor's opinion should be contingent on MT03/MT06"},
];

export const SP_FIELDS: FieldDef[] = [
  {id:"SP01",label:"Sprinkler Zone / Head Involved — Location",type:"text",required:"mandatory",note:"Which zone and which head(s) discharged; reference As-Built sprinkler drawings if available"},
  {id:"SP02",label:"Cause of Leakage / Discharge",type:"select",required:"mandatory",options:["Accidental Head Discharge (no fire)","Pipe Joint Failure","Valve Malfunction","Freeze-Frost Damage","Unknown"],note:"Causal classification drives exclusion checks (SP03-SP05) and quantum assessment"},
  {id:"SP03",label:"Repairs / Alterations to Sprinkler System in Progress at Time of Loss",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: damage while the sprinkler system is being repaired or altered is not covered"},
  {id:"SP04",label:"Repairs / Alterations to Building / Premises in Progress",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: general building works that could disturb the sprinkler installation are excluded"},
  {id:"SP05",label:"Pre-Existing Defect in Sprinkler System Known to Insured",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUDED CAUSE: known defects not promptly repaired. 'Known' includes defects flagged in past maintenance reports or inspection records"},
  {id:"SP06",label:"Was Fire Actually Present — Genuine Activation vs. Accidental Discharge",type:"toggle",required:"mandatory",options:["Yes","No"],note:"PERIL REDIRECT: Sprinkler Leakage covers non-fire accidental discharge ONLY. If Yes (fire was present) → this claim falls under FIRE peril, not SP. If Yes → redirect PS01 to Fire and activate Fire module"},
  {id:"SP07",label:"AMC / Maintenance Records for Sprinkler System",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Cross-ref F33-F38; sprinkler system maintenance is typically a policy warranty condition — lapses = breach argument"},
  {id:"SP08",label:"Water Damage Extent — Areas / Items Affected",type:"textarea",required:"mandatory",note:"Detailed description of affected areas, stock, equipment; accidental discharge typically causes stock and contents losses"},
  {id:"SP09",label:"Surveyor's Causal Opinion — Sprinkler Leakage",type:"textarea-voice",required:"mandatory",note:"Must address SP06 (genuine fire or accidental discharge) and SP03-SP05 (three main exclusions for this peril)"},
];

export const BF_FIELDS: FieldDef[] = [
  {id:"BF01",label:"Origin of Bush Fire",type:"select",required:"mandatory",options:["Adjoining Bush-Scrub-Grassland","Agricultural Field Burning Nearby","Forest Fire (dense forest origin)","Unknown"],note:"POLICY DIFFERENCE — check PS09 first: SFSP Peril 12 covers only fires from immediate bush/scrub near premises; Forest Fire is EXCLUDED from SFSP base cover. Bharat Laghu Udyam Suraksha Event 7 covers 'Bush fire, Forest fire AND Jungle fire' as a single composite peril with NO sub-exclusion for forest or jungle fire. For Laghu, all three fire origins are fully covered as standard."},
  {id:"BF02",label:"Distance From Point of Origin to Insured Premises (metres)",type:"number",required:"mandatory",note:"Fire spread distance; combined with BF05 (wind direction) establishes the causation chain"},
  {id:"BF03",label:"Is This a Forest Fire (Dense Forest Origin)?  [SFSP only — N/A for Laghu; all three types are standard Event 7]",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",formTag:"SFSP ONLY",note:"CRITICAL — check PS09 before completing: SFSP: Forest Fire EXCLUDED from Bush Fire peril (Peril 12 states 'excluding loss, destruction or damage caused by Forest Fire'); if Yes → base SFSP cover does NOT respond; Forest Fire add-on (AO06) required. Bharat Laghu Udyam Suraksha: NOT APPLICABLE — Event 7 explicitly covers 'Bush fire, Forest fire and Jungle fire' as one composite peril with no exclusion. If PS09 = Laghu → skip BF03 and BF04 entirely."},
  {id:"BF04",label:"Forest Fire Add-on (AO06) Confirmed in Policy?  [SFSP only — not applicable to Bharat Laghu Udyam Suraksha]",type:"toggle",required:"conditional",options:["Yes","No"],sentiment:"positive",formTag:"SFSP ONLY",note:"SFSP ONLY: if BF03=Yes and policy is SFSP, confirm Forest Fire add-on in policy schedule; without it the loss is UNINSURED for the forest fire component. Bharat Laghu Udyam Suraksha: NOT APPLICABLE — Forest Fire is a STANDARD covered Event 7; no add-on exists or is needed under Laghu. Cross-ref PS09 (Policy Form)."},
  {id:"BF05",label:"Wind Direction & Speed at Time of Loss",type:"text",required:"optional",note:"Explains how bush fire reached the premises; meteorological corroboration of spread direction"},
  {id:"BF06",label:"Forest Department / State Fire Dept. / Revenue Dept. Report",type:"toggle",required:"optional",options:["Yes","No"],sentiment:"positive",note:"Official report on the fire incident; may confirm origin (forest vs. bush) and natural/accidental/intentional cause"},
  {id:"BF07",label:"Vegetation / Buffer Zone at Premises Boundary",type:"text",required:"optional",note:"Type and depth of vegetation between origin and premises; affects spread assessment and duty-to-mitigate"},
  {id:"BF08",label:"Surveyor's Causal Opinion — Bush Fire",type:"textarea-voice",required:"mandatory",note:"Must address BF03 (forest fire exclusion) — primary coverage determination for this peril"},
];

export const TH_FIELDS: FieldDef[] = [
  {id:"TH01",label:"Insured Event That Proximately Caused the Theft",type:"select",required:"mandatory",options:["Fire","Lightning","Explosion-Implosion","Aircraft Damage","RSMD","Storm-Cyclone-Flood-Tsunami","Impact Damage","Subsidence-Landslide","Water Tank Bursting","Missile Testing","Sprinkler Leakage","Bush-Forest-Jungle Fire","Earthquake","Other Insured Event"],note:"LAGHU ONLY — Event 14 requires theft to be 'within 7 days from the occurrence of and proximately caused by any of the above Insured Events' (Laghu Clause B.14). Proximate cause is essential; opportunistic theft with only temporal proximity may not qualify."},
  {id:"TH02",label:"Date & Time of Theft",type:"datetime",required:"mandatory",note:"Must be within 7 days of the insured event. Cross-ref F11 (event date/time). Theft beyond 7 days = NOT covered under Laghu Event 14 regardless of cause."},
  {id:"TH03",label:"Days Elapsed Between Insured Event and Theft  [AUTO]",type:"auto-calc",required:"mandatory",note:"Auto-calculated. Coverage condition: ≤7 days. Beyond 7 days = outside Laghu Event 14 coverage period."},
  {id:"TH04",label:"FIR Filed with Police for Theft",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"Police report mandatory (Laghu Clause G.IV.3: must inform police if theft within 7 days). Cross-ref F22-F24 for FIR details already collected in Section 3."},
  {id:"TH05",label:"Stolen Items Were Inside Premises at Time of Theft",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"positive",note:"EXCLUSION CHECK — Laghu Clause B.14a: theft of 'any article or thing outside Your Premises' is EXCLUDED. Items must be physically inside the premises to be covered."},
  {id:"TH06",label:"Stolen Items Attached to Outside of Outer Walls or Roof",type:"toggle",required:"mandatory",options:["Yes","No"],sentiment:"inverse",note:"EXCLUSION CHECK — Laghu Clause B.14b: items attached from outside of outer walls or roof are EXCLUDED unless securely mounted. Applies even if TH05=Yes for the building itself."},
  {id:"TH07",label:"If TH06 = Yes — Were Items Securely Mounted",type:"toggle",required:"conditional",options:["Yes","No","Not Applicable"],sentiment:"positive",note:"Coverage condition (Laghu Clause B.14b exception): exterior-attached items are covered IF securely mounted. Document mounting method (permanently fixed with anchors/bolts). 'Securely mounted' ≠ merely placed, hooked, or loosely fixed."},
  {id:"TH08",label:"Description and Inventory of Stolen Items",type:"textarea",required:"mandatory",note:"Detailed list with individual estimated values. Cross-ref stock register (F63) and machine inventory (F52-F59) to verify ownership and pre-loss value."},
  {id:"TH09",label:"Estimated Value of Stolen Items (₹)",type:"number-currency",required:"mandatory",note:"Loss quantum for theft component. Add to main loss quantum F74-F77 as applicable. Valuation basis: same as the property type stolen (stock at cost; P&M at reinstatement; contents at replacement cost)."},
  {id:"TH10",label:"Surveyor's Opinion — Causal Link Between Insured Event and Theft",type:"textarea-voice",required:"mandatory",note:"Must establish that theft was PROXIMATELY CAUSED by the insured event — not merely concurrent or subsequent. Valid causal chain examples: fire destroyed security infrastructure → premises unsecured → theft; flood displaced locks/shutters → access gained → theft. If causal link is absent or too remote, claim falls outside Laghu Event 14. This is the most critical professional opinion field in a TH-module claim."},
];

export const DYN_TABLE_COLS = [['desc','text','Description'],['makeModel','text','Make/Model/Serial'],['year','number','Year'],['damageType','text','Damage Type'],['repairable','text','Repairable'],['estimate','number','Estimate (₹)']];

export const BESPOKE_GRADIENTS = {
  F46: { 'Safe for Re-entry':'good', 'Unsafe – Shoring Required':'warn', 'Partial Collapse':'bad', 'Demolition Needed':'bad' },
};

import type { CoverageGapAlertRule } from '../types';

export const COVERAGE_GAP_ALERTS: CoverageGapAlertRule[] = [
  { triggers:['SP06'], when:a=> a['SP06']==='Yes',
    message:()=> 'Fire was actually present — this is a FIRE claim, not Sprinkler Leakage. Use "Change" in Peril & Coverage Selection to switch the peril to Fire.' },
  { triggers:['EX04','EX05'], when:a=> a['EX04']==='Yes' && a['EX05']==='No',
    message:()=> 'COVERAGE GAP: the boiler/pressure-vessel explosion itself is UNINSURED under SFSP without a separate Boiler & Machinery policy (EX04=Yes, EX05=No).' },
  { triggers:['IM04','IM05'], when:a=> a['IM05']==='No' && a['IM04'] && a['IM04']!=='Third Party' && a['IM04']!=='Unknown',
    message:a=> `COVERAGE CHECK: impact by ${a['IM04']} is UNINSURED under the base policy without Add-on AO03 (IM05=No).` },
  { triggers:['BF03','BF04'], when:(a, ps09)=> a['BF03']==='Yes' && a['BF04']==='No' && ps09===POLICY_FORM.SFSP,
    message:()=> 'COVERAGE GAP: Forest Fire origin is UNINSURED under SFSP without the Forest Fire add-on AO06 (BF03=Yes, BF04=No).' },
];

export const SECTION_SOURCE = { s1:'documentary', s2:'observed', s3:'observed', PERIL_SLOT:'observed', s5:'observed', s6:'observed', s7:'observed', s8:'either', s9:'observed', s10:'either', s11:'documentary' };

export const INTERVIEW_ORDER = ['s2','s3','PERIL_SLOT','s5','s6','s7','s8','s9','s10'];

export const DEFAULT_CLAIM = {
  claimRefNo: 'FS/2026/00417821', insuredName: 'ABC Textiles Pvt Ltd', policyNo: 'FIRE/2025/778812',
  sumInsured: 18500000, occupancy: 'Factory', perilDeclared: 'Fire',
  addOnsOpted: 'Earthquake, Terrorism, Debris Removal',
  dateOfLoss: '2026-07-14T21:40', dateOfIntimation: '2026-07-15T09:10'
};

export const BASIC_SECTION_META = {
  s1:{icon:'🏢',title:'Risk Profile — Premises & Occupancy'},
  s2:{icon:'🔥',title:'Incident Details'},
  s3:{icon:'🚨',title:'Authority Intimation'},
  s5:{icon:'🏚️',title:'Damage Assessment — Building'},
  s6:{icon:'⚙️',title:'Damage Assessment — Plant & Machinery'},
  s7:{icon:'📦',title:'Damage Assessment — Stock'},
  s8:{icon:'🖥️',title:'Damage Assessment — Contents & Others'},
  s9:{icon:'💰',title:'Loss Quantum & Salvage'},
  s10:{icon:'☣️',title:'Hazards & Utilities'},
  s11:{icon:'📝',title:"Surveyor's Observations"},
};

export const ADV_SECTION_META = {
  s1:{icon:'✅',title:'Coverage Verification — Underinsurance & Policy'},
  s2:{icon:'🔬',title:'Cause & Origin Investigation'},
  s3:{icon:'⚡',title:'Electrical System Assessment'},
  s4:{icon:'🏗️',title:'Structural / Engineering Assessment'},
  s5:{icon:'📊',title:'Stock Valuation — Detailed Reconciliation'},
  s6:{icon:'🔧',title:'Plant & Machinery — Repair vs. Replace'},
  s7:{icon:'📈',title:'Business Interruption Inputs'},
  s8:{icon:'🏦',title:'Financial Verification Pointers'},
  s9:{icon:'🕵️',title:'Fraud & Recovery Indicators'},
};

export const TIMELINE_PHASE_COLORS = { pre:'#0b7285', loss:'#b91c1c', response:'#5b21b6', post:'#1a6b3a' };

/* ---------- hand-added: small constants/functions the auto-extractor above doesn't cover ---------- */
export const basicOrder: string[] = ['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10','s11'];
export const advancedOrder: string[] = ['s1','s2','s3','s4','s5','s6','s7','s8','s9'];

export function getAvailablePerilTiles(policyForm: string): PerilTile[] {
  if (policyForm === POLICY_FORM.LAGHU || policyForm === POLICY_FORM.SOOKSHMA) {
    return [...PERIL_TILES_BASE, ...PERIL_TILES_LAGHU_EXTRA];
  }
  return PERIL_TILES_BASE;
}


/* ==== Peril module architecture ====
   Mirrors initializePerilModules(): pulls every fireOnly-flagged field out of the universal
   basic sections into its own dedicated Fire peril module, wires up every other peril module,
   relocates F95 out of the now-emptied Section 4 into Section 1, and inserts the dynamic
   PERIL_SLOT into basicOrder right after Section 3 (Authority Intimation). */
function buildPerilFields(): Record<string, SectionDef> {
  const fireFields: FieldDef[] = [];
  basicOrder.forEach(k => {
    if (!basicFields[k]) return;
    basicFields[k].fields = basicFields[k].fields.filter(f => {
      if (f.fireOnly) { fireFields.push(f); return false; }
      return true;
    });
  });

  const perilFields: Record<string, SectionDef> = {};
  perilFields['Fire'] = { title: '🔥 Peril Questionnaire — Fire (Discovery, Authority & Protection)', fields: fireFields };
  perilFields['Lightning'] = { title: '⚡ Peril Questionnaire — Lightning (Strike Evidence & Electrical Assessment)', fields: LT_FIELDS };
  perilFields['Explosion-Implosion'] = { title: '💥 Peril Questionnaire — Explosion / Implosion (Source, Boiler Exclusion & Blast Evidence)', fields: EX_FIELDS };
  perilFields['Aircraft Damage'] = { title: '✈️ Peril Questionnaire — Aircraft Damage (Impact Nature & DGCA Investigation)', fields: AC_FIELDS };
  perilFields['Riot, Strike & Terrorism (RSMD)'] = { title: '🚨 Peril Questionnaire — Riot, Strike, Malicious & Terrorism Damage (Evidence & Exclusions)', fields: RS_FIELDS };
  perilFields['Storm, Cyclone & Flood (STFI)'] = { title: '🌊 Peril Questionnaire — Storm, Cyclone & Flood (Weather Event & Earthquake Exclusion)', fields: ST_FIELDS };
  perilFields['Impact Damage'] = { title: '🚛 Peril Questionnaire — Impact Damage (Vehicle Ownership & Exclusion Check)', fields: IM_FIELDS };
  perilFields['Subsidence & Landslide'] = { title: '⛰️ Peril Questionnaire — Subsidence & Landslide (Ground Movement & Five Exclusion Flags)', fields: SL_FIELDS };
  perilFields['Water Tank Bursting'] = { title: '💧 Peril Questionnaire — Water Tank / Pipe Bursting (Source & Failure Mode)', fields: WB_FIELDS };
  perilFields['Missile Testing Operations'] = { title: '🚀 Peril Questionnaire — Missile Testing Operations (Official Confirmation Required)', fields: MT_FIELDS };
  perilFields['Sprinkler Leakage'] = { title: '🚿 Peril Questionnaire — Sprinkler Leakage (Discharge Cause & Three Exclusions)', fields: SP_FIELDS };
  perilFields['Bush Fire'] = { title: '🌳 Peril Questionnaire — Bush Fire (Origin & Forest Fire Exclusion)', fields: BF_FIELDS };
  perilFields['Theft within 7 Days'] = { title: '🔓 Peril Questionnaire — Theft within 7 Days (Bharat Laghu Udyam Suraksha Event 14)', fields: TH_FIELDS };
  perilFields['Cause Undetermined'] = { title: '❔ Peril Questionnaire — Cause Undetermined', fields: [
    { id: "CU01", label: "Explanation — Why Cause Could Not Be Determined", type: "textarea-voice", required: "mandatory", note: "Document what was investigated (electrical, mechanical, weather, third-party) and why none could be confirmed as the operative cause. This claim may still require Advanced-tier fraud & recovery review (Section I)." },
  ] };

  const s4 = basicFields['s4'];
  if (s4 && s4.fields.length) {
    basicFields['s1'].fields.push(...s4.fields);
    s4.fields = [];
  }
  const s4pos = basicOrder.indexOf('s4');
  if (s4pos > -1) basicOrder.splice(s4pos, 1);
  const s3pos = basicOrder.indexOf('s3');
  if (basicOrder.indexOf('PERIL_SLOT') === -1) basicOrder.splice(s3pos + 1, 0, 'PERIL_SLOT');

  return perilFields;
}
export const perilFields: Record<string, SectionDef> = buildPerilFields();

export function getSectionData(key: string, ps01: string, ps02: string, answers: Record<string, any>): SectionDef | undefined {
  if (key === 'PERIL_SLOT') {
    const primary = perilFields[ps01];
    if (!primary) return { title: '⚠️ Peril module not yet available', fields: [] };
    let fields = [...primary.fields];
    let title = primary.title;
    if (ps02 && ps02 !== ps01 && ps02 !== 'None') {
      const secondary = perilFields[ps02];
      if (secondary) {
        const existingIds = new Set(fields.map(f => f.id));
        secondary.fields.forEach(f => { if (!existingIds.has(f.id)) fields.push(f); });
        title = title + '  +  ' + secondary.title.replace(/^\S+\s*/, '');
      }
    }
    const fireTriggered = (answers['LT06'] === 'Yes' || answers['EX12'] === 'Yes');
    if (fireTriggered && ps01 !== 'Fire' && ps02 !== 'Fire' && perilFields['Fire']) {
      const existingIds = new Set(fields.map(f => f.id));
      perilFields['Fire'].fields.forEach(f => { if (!existingIds.has(f.id)) fields.push(f); });
      title = title + '  +  🔥 Fire fields (consequential fire reported)';
    }
    return { title, fields };
  }
  return basicFields[key];
}

export const ps0Fields: FieldDef[] = [PS09_FIELD, ...psFields.filter(f => ['PS04','PS05','PS06','PS08'].includes(f.id))];

