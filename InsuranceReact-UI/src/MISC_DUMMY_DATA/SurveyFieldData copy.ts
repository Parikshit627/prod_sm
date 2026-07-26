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
  'period': '25/05/2024 to 24/05/2025',
  'sum-insured': '₹ 14,00,00,000.00',
  'endorsement': 'As per policy',
  'relevant-si': '₹ 1,00,00,000.00',
  'deputing-office': 'UNITED INDIA INSURANCE COMPANY LIMITED',
  'deputing-office-address': 'DRO-IV, 803-A, 8th Floor, Konnectus Bld., Bhavbhuti Marg, Delhi-110002',
  'underwriting-office': 'DRO-IV, 803-A, 8th Floor, Konnectus Bld., Bhavbhuti Marg, Delhi-110002',
  'policy-holder': 'M/s Directorate of Animal Husbandry (HP)',
  'policy-holder-address': 'IRIS House, Nangal Raya Distt. South West Delhi, Delhi -110046',
  'policy-type': 'SFDA/MFAL/DPAP/IRDP/GOI ?',
  'finance': 'M/s Punjab National Bank',
  'subject-matter': 'Cattle/Buffalo',
  'claimant': 'Insured Himself',
  'additional-box-1': 'Pursuant to instructions received from the insurer\'s deputing office on 24 March 2025, the claimant was promptly contacted and all vital particulars relating to the insured Subject-Matter were collected for the survey and inspection under the issued policy.',
  'loss-revealed-date': '24-03-2025',
  'actual-time-loss': '24.03.2025 at 05:00 AM',
  'place-loss': 'Vill & Po: Chhaprauli Distt: Baghpat (UP)',
  'person-loss': 'Shyam Kishore (Insured)',
  'intimation-received': '25.03.2025',
  'survey-conducted': '25.03.2025 at 04:00 PM Onwards',
  'representative-survey': 'Ramswaroop (Representative)',
  'location-loss': 'Insured Premisis',
  'nature-loss': 'Death due to sudden Injury',
  'notes-box-1': '• While survey location & \'Subject-Matter\' insured found same as written in the policy wordings.\n• Prima-Facie, \'Peril\' causing the \'Loss\' found covered in the issued insurance policy.\n• Policy conditions, warranties & clauses observed keenly and considered for our assessment\n• Mandatory 6 P\'s Checked ; (Policy, Period, Property, Person, Place & Premium)',

  // About Policy Page Fields
  'policy-number': '252402/47/2025/99 A',
  'active-status': 'yes',
  'close-proximity': 'no',
  'vb-64': 'tocheck',
  'insurer-name': 'UNITED INDIA INSURANCE CO.',
  'insurer-address': 'DO-14, Azadpur Delhi-110085',
  'insured-name-policy': 'Soyab S/o Sh. Khursheed',
  'insured-address-policy': 'Add: Vill & Po: Chhaprauli, Distt: Baghpat, Pin-250617 (Uttar-Pradesh)',
  'type-of-policy': 'Cattle Insurance (Misc. Insurance)',
  'location-in-policy': 'Vill & Po: Chhaprauli Distt: Baghpat (UP)',
  'type-of-policy-g': 'Cattle Insurance (Misc. Insurance)',
  'any-other-policy': 'None',
  'asset-in-proposal': 'Live Stock (Cattle)',
  'identification': 'Cow-Jersy bearing TAG No: 102285-674732',
  'additional-description': 'Proposal Asset No: --(2)--',
  'total-sum-insured': 'As per policy.',
  'relevant-si-asset': 'Rs. 50,000.00/-(As per proposal)',
  'under-insurance': 'As per the assessment section.',
  'policy-coverage': 'Death & TPD',
  'express-clause': 'Market value at the time of death or SI whichever is less.',
  'excess-clause': 'No Excess-Clause specified.',
  'latitude': '28.613955',
  'longitude': '77.209047',
  'property-address': 'Vill & Po: Chhaprauli, Distt: Baghpat, Uttar-Pradesh',
  'north-description': 'North: [Description of adjacent property]',
  'south-description': 'South: [Description of adjacent property]',
  'west-description': 'West: [Description of adjacent property]',
  'east-description': 'East: [Description of adjacent property]',

  // About Loss Page Fields
  'initial-info': `<div class="mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 9px; margin-bottom: 4px;">(I) CIRCUMSTANCES OF THE LOSS: Claimant's point of view</div><div class="w-full"><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">1)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;">Owner of the cattle <span style="font-weight: bold;">Soyab S/o Sh. Khursheed</span>.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">2)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;">During our survey on dated <span style="font-weight: bold;">18.01.2025</span>, a discussion held with insured & representative of <span style="font-weight: bold;">Mr Soyab (Ph. 7863832345)</span> about the said incident. Statements taken for the reference.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">3)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">Date & Time:</span> Representative told that on <span style="font-weight: bold;">18.01.2025 at 04:00 PM</span>, insured cattle got expired because of unforeseen & unfortunate incident.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">4)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">Place:</span> Loss was happened at premises of insured.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">5)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">FIR etc: Not</span> lodged by the 'Insured' or the 'Beneficiary' about said incident.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">6)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">STEP TAKEN:</span> Insurance Company was intimated for the said loss.</div></div><div class="flex mb-1"><div class="min-w-[25px]" style="font-weight: bold;">7)</div><div class="flex-1" style="font-family: Times New Roman, serif; font-size: 12pt;"><span style="font-weight: bold;">Witness:</span> Witness provided family members, neighbours & others.</div></div></div><div class="mt-3 mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 12px;">(II) CAUSE of LOSS Narrated by Insured/Representative. (As Stated,)</div><p class="my-1 text-justify" style="font-family: Roboto, sans-serif; font-size: 12pt;">As stated by the insured at the time of survey the cow got uncomfortable. Tried to cure but the disease grown exponential result into the death.</p><div class="mt-3 mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 12px;">(III) OBSERVATION of the PROXIMATE CAUSE following "Utmost Good Faith:</div><p class="my-1 text-justify" style="font-family: Roboto, sans-serif; font-size: 12pt;">As mentioned in claim-form and relying on insured & other relevant statements, following the basic insurance principle of <span style="font-style: italic;">"uberrima-fides"</span> we prima-facie considered the loss covered in the policy till no condition or warranty was found breached.</p><p class="mt-1" style="font-family: Roboto, sans-serif; font-size: 9.5pt; font-style: italic;">Remark: No intentional or loss, and also not any sole negligence found in the case.</p><div class="mt-3 mb-1" style="font-weight: bold; font-family: Roboto, sans-serif; font-size: 11pt; margin-top: 12px;">(IV) CLAIMED Amt. <span style="text-decoration: underline;">(As Estimated)</span></div><p class="my-1 text-justify" style="font-family: Roboto, sans-serif; font-size: 12pt;">The Insured raised a claimed for amount total  <span style="font-weight: bold; color: #8B0000;">Estimated : Rs. ENTER_AMOUNT</span></p><p class="mt-1" style="font-family: Roboto, sans-serif; font-size: 9.5pt; font-style: italic;">Remark: Estimation described brief in our report and observations.</p>`,
  'asset-description': `<p style="font-weight: bold;">Cattle / Livestock Death</p><p style="font-style: italic;"><span style="font-weight: bold;">Survey observations:</span> verify <span style="text-decoration: underline;">identity</span> (ear tag/brand), record carcass location & condition, and check transport docs/times.</p><p style="font-style: italic;">Inspect carcass for <span style="text-decoration: underline;">lesions, wounds, rigor mortis</span> and body condition to distinguish disease vs trauma.</p><p style="font-size: 12pt; font-style: italic;">Take clear photographs of carcass, surroundings, loading/unloading points and feed/water.</p>`,

  // Communication Page Fields
  'communication-info': `<div class="w-full"><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">1)</div><div class="flex-1">Actions taken: On-site inspection completed, photographs and information collected.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">2)</div><div class="flex-1">Acknowledgement & status that initial Survey conducted and observations recorded;</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">3)</div><div class="flex-1">LOR (List of Requirements) is already raised as claim supporting papers.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">4)</div><div class="flex-1">LOR outstanding: outstanding and arriving piece-by-piece.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">5)</div><div class="flex-1">Delay / impact on reporting: Submission of documents in instalments is delaying completion; final report will be issued after receipt of the LOR, outstanding papers.</div></div><div class="flex mb-0" style="line-height: 1.1;"><div class="min-w-[25px]" style="font-weight: bold;">6)</div><div class="flex-1">Next steps: Complete mail communication associated with the claim is as follows.</div></div></div>`,
  'surveyor-details': `With Regards\nRajiv Chauhan (72735)\nContact (9837575722)\nFor ABC surveyors and loss assessors`,

  // Assessment Page Fields - Section I: Health Certificate Details
  'health-cert-date': '2024-05-20',
  'health-cert-number': 'HC-2024-00123',
  'health-cert-value': '₹ 8,500.00',

  // Section II: Treatment History
  'doctor-name': 'Dr. Sharma',
  'disease-start-date': '2024-05-15',
  'treatment-details': 'Antibiotics and fluid therapy administered for 3 days',

  // Section III: Postmortem & Valuation Details
  'postmortem-by': 'Dr Ram Prashad',
  'death-datetime': '2024-05-24T10:30',
  'postmortem-datetime': '2024-05-25T16:00',

  // Animal Details Table
  'tag-no': 'TAG-001',
  'tag-intact': 'Yes',
  'breed': 'Holstein',
  'age': '4 years',
  'colour': 'Black & White',
  'horns': 'Yes',
  'marks': 'Star on forehead',
  'condition': 'Good',
  'calving': 'No',
  'pregnancy': 'No',
  'others': 'None',

  // Cause of Death & Valuation
  'cause-death-text': 'The cattle was suddenly caught the disease and expired suddenly due to cardiac attack. Unable to save the livestock (Cattle) from the sudden disease.',
  'valuation-death': '₹ 7,000.00',
  'market-value': '₹ 7,000.00',

  // Assessment Table
  'value-commencement': '₹ 8,000.00',
  'notes-commencement': 'As per the policy schedule attached.',
  'market-value-death': '₹ 7,000.00',
  'notes-market-value': 'With growing age the market value.',
  'gross-loss': '₹ 7,000.00',
  'notes-gross-loss': 'Whichever is Lower',
  'deduction-ptd': '₹ 0.00',
  'notes-ptd': 'As per policy rules',
  'less-excess': '₹ 0.00',
  'notes-excess': 'XX % of the SUB INSURED [SI]',
  'net-loss': '₹ 7,000.00',
  'notes-net-loss': 'Rupees Seven Thousand Only',

  // Comment Section
  'assessment-comment': 'No Breach of warrant observed in the case, All the documents checked and the policy condition checked, also checked the claim history after that the assessment is produced. The market value at the time of loss is assessed for the fair indemnity.',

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
  'signature-name': 'Rajiv Chauhan',
  'signature-sla': 'SLA-72735, M-9837575722',
  'signature-company': 'For ABC Insurance Surveyors & Loss Assessors',
  'enclosures': 'Encls: Survey Report, Fee Bill, Claim Documents (As per LOR)',

  // Account Details Table
  'legal-name': 'Aryavart Chaudhary',
  'bank-name': 'Punjab National bank',
  'aadhaar': '1001 2002 3003',
  'account-number': '04322010082940',
  'pan': 'AFQPC3610M',
  'ifsc': 'PUNB0004200',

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