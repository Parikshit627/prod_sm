/**
 * Survey Field Data Type Definitions and Initial Data
 * ===========================
 */

export interface SurveyFieldData {
  [key: string]: string;
}

export const initialSurveyData: SurveyFieldData = {
  // About Claim Page Fields
  'report-title': 'Misc. (Cattle) SURVEY-REPORT',
  'policy-no': '340100-2124-10000032',
  'claim-no': '5555555555',
  'period': '',
  'sum-insured': '',
  'endorsement': '',
  'relevant-si': '',
  'deputing-office': '',
  'deputing-office-address': '',
  'underwriting-office': '',
  'policy-holder': '',
  'policy-holder-address': '',
  'policy-type': '',
  'finance': '',
  'subject-matter': '',
  'claimant': '',
  'loss-revealed-date': '',
  'actual-time-loss': '',
  'place-loss': '',
  'person-loss': '',
  'intimation-received': '',
  'survey-conducted': '',
  'representative-survey': '',
  'location-loss': '',
  'nature-loss': '',

  'additional-box-1': 'Pursuant to instructions received from the insurer\'s deputing office on ENTER_DATE_ABOUT_POLICY, the claimant was promptly contacted and all vital particulars relating to the insured Subject-Matter were collected for the survey and inspection under the issued policy.',
  'notes-box-1': '• While survey location & \'Subject-Matter\' insured found same as written in the policy wordings.\n• Prima-Facie, \'Peril\' causing the \'Loss\' found covered in the issued insurance policy.\n• Policy conditions, warranties & clauses observed keenly and considered for our assessment\n• Mandatory 6 P\'s Checked ; (Policy, Period, Property, Person, Place & Premium)',

  // About Policy Page Fields
  'active-status': 'yes',
  'close-proximity': 'no',
  'vb-64': 'tocheck',

  'policy-number': '',
  'insurer-name': '',
  'insurer-address': '',
  'insured-name-policy': '',
  'insured-address-policy': '',
  'type-of-policy': '',
  'location-in-policy': '',
  'type-of-policy-g': '',
  'any-other-policy': '',
  'asset-in-proposal': '',
  'identification': '',
  'additional-description': '',
  'total-sum-insured': '',
  'relevant-si-asset': '',
  'under-insurance': '',
  'policy-coverage': '',
  'express-clause': '',
  'excess-clause': '',
  'latitude': '',
  'longitude': '',
  'property-address': '',
  'north-description': '',
  'south-description': '',
  'west-description': '',
  'east-description': '',

  // About Loss Page Fields
  // 'initial-info': `<div class="mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 9px; margin-bottom: 4px;">(I) CIRCUMSTANCES OF THE LOSS: Claimant's point of view</div><div class="w-full"><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">1)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;">Owner of the cattle <span style="font-weight: bold;"> OWNER_NAME</span>.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">2)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;">During our survey on dated <span style="font-weight: bold;">SURVEY_dATE</span>, a discussion held with insured & representative of <span style="font-weight: bold;">SURVEYOR_NAME (Ph. SURVEYOR_NUMBER)</span> about the said incident. Statements taken for the reference.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">3)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">Date & Time:</span> Representative told that on <span style="font-weight: bold;">REPORTING_TIME</span>, insured cattle got expired because of unforeseen & unfortunate incident.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">4)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">Place:</span> Loss was happened at premises of insured.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">5)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">FIR etc: Not</span> lodged by the 'Insured' or the 'Beneficiary' about said incident.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">6)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">STEP TAKEN:</span> Insurance Company was intimated for the said loss.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">7)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">Witness:</span> Witness provided family members, neighbours & others.</div></div></div><div class="mt-3 mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 12px;">(II) CAUSE of LOSS Narrated by Insured/Representative. (As Stated,)</div><p class="my-1 text-justify" style="font-family: Roboto, sans-serif; font-size: 12pt;">As stated by the insured at the time of survey the cow got uncomfortable. Tried to cure but the disease grown exponential result into the death.</p><div class="mt-3 mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 12px;">(III) OBSERVATION of the PROXIMATE CAUSE following "Utmost Good Faith:</div><p class="my-1 text-justify" style="font-family: Roboto, sans-serif; font-size: 12pt;">As mentioned in claim-form and relying on insured & other relevant statements, following the basic insurance principle of <span style="font-style: italic;">"uberrima-fides"</span> we prima-facie considered the loss covered in the policy till no condition or warranty was found breached.</p><p class="mt-1" style="font-family: Roboto, sans-serif; font-size: 9.5pt; font-style: italic;">Remark: No intentional or loss, and also not any sole negligence found in the case.</p><div class="mt-3 mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 12px;">(IV) CLAIMED Amt. <span style="text-decoration: underline;">(As Estimated)</span></div><p class="my-1 text-justify" style="font-family: Roboto, sans-serif; font-size: 12pt;">The Insured raised a claimed for amount total  <span style="font-weight: bold; color: #8B0000;">Estimated : ENTER_AMOUNT</span></p><p class="mt-1" style="font-family: Roboto, sans-serif; font-size: 9.5pt; font-style: italic;">Remark: Estimation described brief in our report and observations.</p>`,
  // 'asset-description': `<p style="font-weight: bold;">Cattle / Livestock Death</p><p style="font-style: italic;"><span style="font-weight: bold;">Survey observations:</span> verify <span style="text-decoration: underline;">identity</span> (ear tag/brand), record carcass location & condition, and check transport docs/times.</p><p style="font-style: italic;">Inspect carcass for <span style="text-decoration: underline;">lesions, wounds, rigor mortis</span> and body condition to distinguish disease vs trauma.</p><p style="font-size: 12pt; font-style: italic;">Take clear photographs of carcass, surroundings, loading/unloading points and feed/water.</p>`,



  // Communication Page Fields
  'communication-info': `<div class="w-full"><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">1)</div><div class="flex-1">Actions taken: On-site inspection completed, photographs and information collected.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">2)</div><div class="flex-1">Acknowledgement & status that initial Survey conducted and observations recorded;</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">3)</div><div class="flex-1">LOR (List of Requirements) is already raised as claim supporting papers.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">4)</div><div class="flex-1">LOR outstanding: outstanding and arriving piece-by-piece.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">5)</div><div class="flex-1">Delay / impact on reporting: Submission of documents in instalments is delaying completion; final report will be issued after receipt of the LOR, outstanding papers.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">6)</div><div class="flex-1">Next steps: Complete mail communication associated with the claim is as follows.</div></div></div>`,
  'surveyor-details': `With Regards\nRajiv Chauhan (72735)\nContact (9837575722)\nFor ABC surveyors and loss assessors`,

  // Assessment Page Fields - Section I: Health Certificate Details
  'health-cert-date': '',
  'health-cert-number': '',
  'health-cert-value': '',

  // Section II: Treatment History
  'doctor-name': '',
  'disease-start-date': '',
  'treatment-details': '',

  // Section III: Postmortem & Valuation Details
  'postmortem-by': '',
  'death-datetime': '',
  'postmortem-datetime': '',

  // Animal Details Table
  'tag-no': '',
  'tag-intact': '',
  'breed': '',
  'age': '',
  'colour': '',
  'horns': '',
  'marks': '',
  'condition': '',
  'calving': '',
  'pregnancy': '',
  'others': '',

  // Cause of Death & Valuation
  'cause-death-text': '',
  'valuation-death': '',
  'market-value': '',

  // Assessment Table
  'value-commencement': '',
  'notes-commencement': 'As per the policy schedule attached.',
  'market-value-death': '',
  'notes-market-value': 'With growing age the market value.',
  'gross-loss': '',
  'notes-gross-loss': 'Whichever is Lower',
  'deduction-ptd': '',
  'notes-ptd': 'As per policy rules',
  'less-excess': '',
  'notes-excess': 'XX % of the SUB INSURED [SI]',
  'net-loss': '',
  'notes-net-loss': '',


  // Comment Section
  'assessment-comment': '',

  // Conclusion Page Fields - Section 10: Observations & Notes
  'observations-content': `1) The ear tag applied at the commencement of the policy was carefully examined and found to be present and intact.
2) The animal inspected was predominantly black with a reddish tinge, with a white patch on the lower belly and udder (subject to veterinary health certificate).
3) The animal-husbandry premises were constructed of RCC with a tin shade, and appropriate winter and summer safeguards were in place; the cattle were kept in a satisfactory environment suitable for milk production.
4) The dairy was inspected by the undersigned; the livestock and tagging were verified, and photographs taken for future loss assessment.
5) A loan for milk/others production had been taken, and the related records were reviewed by the undersigned.
6) The medical history of the deceased animal and other livestock was examined, to the extent records were available.
7) All available documents were checked, and the claimant was advised to arrange a post-mortem.`,

  // Section 11: Proximate Cause of Loss
  'proximate-cause-content': `As stated in the claim form and as observed in the insured's statements, documentation, and evidence, the undersigned reviewed the post-mortem report issued by the veterinary doctor and confirmed that the peril — the proximate cause — of loss was covered under the issued policy. However, final admissibility of the claim remains at the insurer's discretion.`,

  // Section 12: Concluding Remarks
  'concluding-remarks-content': `1) Policy cover: Applicable livestock section provides indemnity for death/theft/specified perils, subject to terms, limits & exclusions.
2) Insurable interest: Deceased animal(s) were in insured's custody; ear-tags, invoices and farm records confirm ownership.
3) Assessment & indemnity: Indemnity limited to actual provable loss and subject to policy limits, deductibles, depreciation and salvage (if applicable).
4) Recommendation: subject to the verification of outstanding documents (if any) and the final policy 'underwriting', the claim is admissible and recommended for approval.`,

  // Disclaimer & Disclosure
  'bold-disclaimer': 'This Report is issued without prejudice & bias, holding the right to amend/alter unintentional error/omission, if any.',
  'disclosure-text': 'Disclosure: It is hereby declared that we have no interest in the subject-matter in question reported as above in our report. We are neither related to the insured nor the business either by blood, business or share-holding of whatsoever nature.',
  'thank-you-text': 'Thanking you and assuring you for our best services always.',

  // Signature Section
  'signature-name': 'Enter Signature Name',
  'signature-sla': 'Enter Signature SLA',
  'signature-company': 'Enter Signature Company',
  'enclosures': 'Encls: Survey Report, Fee Bill, Claim Documents (As per LOR)',

  // Account Details Table
  'legal-name': '',
  'bank-name': '',
  'aadhaar': '',
  'account-number': '',
  'pan': '',
  'ifsc': '',

  // Schedule Page Fields
  'schedule-recipient-authority': 'The Competent Authority',
  'schedule-company-name': '<span class="bold">THE NEW INDIA ASSURANCE CO. LTD.</span>',
  'schedule-company-address': '[900000] CBO-II: N-34, Bombay Life Building, Connaught Place, New Delhi-110001 (India)',
  'schedule-content': 'Content goes here...'
};

/**
 * Tab confi// guratioor navigation
 */
export interface TabConfig {
  id: string;
  label: string;
}

export const tabsConfig: TabConfig[] = [
  { id: 'about-claim', label: 'About Claim' },
  { id: 'about-policy', label: 'About Policy' },
  { id: 'about-loss', label: 'About Loss' },
  // { id: 'communication', label: 'Communication' }
];