
export interface SurveyFieldData {
  [key: string]: string;
}

export const initialSurveyData: SurveyFieldData = {
  // About Claim Page Fields
  'report-title': '',
  'policy-no': '',
  'claim-no': '',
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
  'additional-box-1': '',
  'loss-revealed-date': '',
  'actual-time-loss': '',
  'place-loss': '',
  'person-loss': '',
  'intimation-received': '',
  'survey-conducted': '',
  'representative-survey': '',
  'location-loss': '',
  'nature-loss': '',
  'notes-box-1': '• While survey location & \'Subject-Matter\' insured found same as written in the policy wordings.\n• Prima-Facie, \'Peril\' causing the \'Loss\' found covered in the issued insurance policy.\n• Policy conditions, warranties & clauses observed keenly and considered for our assessment\n• Mandatory 6 P\'s Checked ; (Policy, Period, Property, Person, Place & Premium)',

  // Schedule Page Fields (New - replacing About Policy)
  'schedule-recipient-authority': 'The Competent Authority',
  'schedule-company-name': '<strong>Enter_Company_Name</strong>',
  'schedule-company-address': 'Enter_Company_Address',
  'schedule-content': `<p>With reference to the instructions received dated <strong>INSTRUCTIONS_DATE</strong> from the respected office of <strong>OFFICE_NAME</strong>, ENTER_OFFICE_ADDRESS, we contacted the claimant/insured, <strong>M/s INSURED_NAME</strong>, on the same day by phone/video call to ascertain the nature of the loss and the material facts. Preliminary measures and precautions were advised to the claimant pending our visit.</p><p>Thereafter, the location was visited on <strong>VISIT_DATE</strong> to carry out the survey of the reported loss of the insured cattle/livestock following a fortuitous incident of sudden disease, which resulted in deaths on <strong>LOSS_DATE</strong> from <strong>LOSS_TIME onwards</strong>. During the aforesaid visit we met the claimant's representative <strong>REPRESENTATIVE_NAME (REPRESENTATIVE_NUMBER)</strong> and other witnesses; various details were collected and relevant discussions regarding documentation were held. Photo & statements were obtained.</p><p>During our visit to the insured location, <strong>INSURED_LOCATION</strong>, we inspected the premises thoroughly. The said location is used for animal husbandry along with other household occupations. We observed the condition and construction of the facilities used to house the livestock and found them suitable. The building is <strong>BUILDING_TYPE</strong> construction with adequate spacing for the cattle/livestock and arrangements for timely supply of water and feed. The entire insured stock was examined and the diseased animal was identified.</p><p>&nbsp;</p><p>We examined the deceased animals carefully; <strong>tag number</strong> and <strong>tag integrity</strong> were checked and the external condition of each dead animal was recorded and noted by us. While preparing the report, these observations were compared with the health certificates issued at the commencement of the policy. <em>(Intact tag/certificate attached.)</em></p><p>We instructed the claimant/representative to provide the necessary documents required for claim processing. An <strong>LOR (List of requirements)</strong> was issued in accordance with claim procedure to proceed further in the matter. After collecting the available information, statements and documents, the undersigned left the premises.</p><p>Thereafter, we made telephonic calls and sent emails to the claimant/representative on subsequent dates regarding the <strong>LOR</strong> and the documents needed to examine and quantify the affected stock and to reach a fair indemnification.</p><p>To establish insurable interest in the subject matter, the <em>policy document, endorsements, health certificates, claim form, post-mortem report, valuation, bank details, KYC</em> and other statements were requested and need to be reconciled in a legally consistent manner.</p><p>Meanwhile, the undersigned investigated the various aspects of the loss professionally and compared the facts with the information and documents provided. Based on our observations, we concluded that the loss occurred due to a <em>fortuitous incident</em>.</p><p><span class="narrow11">Further, the undersigned has not admitted any liability. The decision is held in abeyance pending scrutiny of documentation, witness statements, the manner in which the loss occurred, the proximate cause, and coverage of the peril in accordance with the policy terms and conditions.</span></p><p class="final-line">Our recommendations and necessary actions are as stated in our issued brief report.</p>`,

  // Parameters Page Fields (renamed from About Loss)
  'parameters-content': `<p><strong>Cattle/Livestock Policy — Scope of Indemnity:</strong></p>
<p><strong>Cattle/livestock Policy</strong> indemnifies the Insured for the <em>death of the insured animal</em> caused by disease or accident occurring during the period of insurance, subject to payment up to the <strong>Sum Insured</strong> or the animal's <em>market value at the time of loss</em> (whichever is less). Liability may be limited (for example, to <strong>50%</strong>) where the animal was not in milk or not pregnant at the time of loss. <em>Excluded perils</em> include pre-existing diseases, disease contracted within the initial <strong>15‑day waiting period</strong>, willful or malicious injury, neglect, misuse or unskilled treatment, intentional slaughter (except where humane euthanasia is certified by a qualified veterinarian or as ordered by law), theft/clandestine sale or disappearance, war/hostilities and nuclear risks, and losses during unauthorised air/sea transit. <strong>Permanent Total Disability (PTD)</strong> is not payable unless specifically endorsed by separate premium and then only as per the endorsement limits.</p>
<p><strong>Material Conditions:</strong> Each animal must be sound and healthy at inception and properly identified (ear‑tag). The carcass and tag should be preserved for inspection and prompt veterinary treatment must be provided. Immediate written intimation to the insurer and submission of veterinary/post‑mortem and ownership proofs are required; non‑disclosure, mis‑representation or breach of these obligations may render the policy voidable and may forfeit claims.</p>`,
  'pre-valuation-content': `<p><strong>Valuation, Indemnity &amp; Excess:</strong></p>
<p>The <strong>Sum Insured</strong> of each animal is prima facie fixed on the basis of its market value (or an expressly agreed value) at the time of inception, determined by reference to <em>breed, age, condition</em> and local realisable rates; valuation may be supported by veterinary appraisal, purchase bills or official rate charts. Upon a valid loss (death or covered Permanent Total Disability where endorsed), the Insurer's liability is limited to the <em>pre‑loss market value</em> or the <strong>Sum Insured</strong>, whichever is less. <strong>PTD benefits</strong> — if insured — are payable only to the extent and percentage (for example, <em>75%</em>) expressly provided in the policy endorsement.</p>
<p>Notwithstanding the absence of a conventional monetary "deductible," the policy operates with effective limits and reductions — inter alia sub‑limits for PTD, salvage/value‑of‑remains deductions, age/condition based reductions where stipulated, and rateable adjustments for multiple insurance. The contract is subject to conditions precedent (ear‑tag/identification, animals being sound and disease‑free at inception, observance of waiting periods for disease, prompt veterinary treatment and production of post‑mortem/veterinary certificates); failure to comply with these conditions may result in partial or total repudiation of indemnity.</p>`
};

//kishore start 18-12-2026
export const fireScheduleContent = `<p>With reference to the instructions received dated <strong>INSTRUCTIONS_DATE</strong> from the respected office of <strong>OFFICE_NAME</strong>, ENTER_OFFICE_ADDRESS, we contacted the claimant/insured, <strong>M/s INSURED_NAME</strong>, on the same day by phone/mail to ascertain the nature of the loss and material facts, and conducted a visit to carry out the survey of the reported loss to the insured property/contents caused by a fire / allied peril incident, which, as per the claim form and statements, occurred on <strong>LOSS_DATE</strong> at <strong>LOSS_TIME onwards</strong>.</p>
<p>The inspection was carried out at the insured premises: <strong>INSURED_LOCATION</strong>.</p>
<p>During our site visit on <strong>VISIT_DATE</strong>, we met the claimant's representative <strong>REPRESENTATIVE_NAME (REPRESENTATIVE_NUMBER)</strong> and collected various details pertaining to the reported loss. Relevant discussions were held, and the incident was verified with available evidence, witness statements, and site photographs/videos taken during the inspection.</p>
<p>Upon physical inspection of the captioned location, the affected property/contents were observed carefully to assess the nature and extent of damage caused by the reported incident. Subsequent to the visit, telephonic and email communications were maintained with the claimant/representative to examine, verify, and quantify the extent of loss.</p>
<p>During the inspection, we requested the claimant to furnish the necessary documents and relevant details (LOR – List of Requirements) to proceed further with the assessment of the claim. Upon receipt, the submitted documents and information were thoroughly checked, verified, and scrutinized.</p>
<p>Now that the claimant has provided the requisite information and supporting documents, and based on our physical verification of the site and circumstances of the loss, we have prepared the Survey and Loss Assessment Report, which is submitted herewith for your kind perusal and further necessary action.</p>
<p>It is clearly stated that the undersigned has not committed to the admissibility of the claim or any liability. The final decision shall remain subject to a comprehensive scrutiny of all related documents, claimant's statements, manner and proximate cause of loss, and coverage of the peril under the policy terms and conditions.</p>
<p class="final-line">Our report and necessary action recommendation are as under.</p>`;

export const fireParametersContent = `<p><strong>Fire &amp; Allied Perils Policy — Scope of Indemnity:</strong></p>
<p><strong>Standard Fire &amp; Special Perils / Laghu Udyam Suraksha / Shopkeepers Policy</strong> indemnifies the Insured for physical loss or damage to the insured property/contents caused by covered perils such as <em>fire, lightning, explosion/implosion, riot/strike/malicious damage, storm, tempest, flood, inundation (STFI), and allied perils</em> occurring during the policy period, subject to payment up to the <strong>Sum Insured</strong> or the actual reinstatement/indemnity value at the time of loss (whichever is less). Raised claim quotes and claim bills are scrutinized and compared with physical inspection findings and supporting records before final assessment.</p>
<p><strong>Material Conditions &amp; Policy Compliance:</strong> All policy terms, conditions, warranties, and clauses are checked and verified. <em>Excluded perils</em> generally include willful act or gross negligence of the insured, war and nuclear risks, wear and tear, electrical breakdown to the machine itself (unless fire ensues), and consequential loss unless specifically endorsed. Immediate written intimation to the insurer, preservation of salvage/damaged property, and submission of LOR documents (invoices, stock records, Fixed Asset Register, claim form, estimates) are mandatory; non-disclosure or breach of conditions may affect claim admissibility.</p>`;

export const firePreValuationContent = `<p><strong>Valuation, Underinsurance, Salvage &amp; Excess:</strong></p>
<p>The <strong>Sum Insured</strong> is verified against the policy schedule, Fixed Asset Register (FAR), purchase invoices, stock statements, and accounting records as applicable. Loss assessment is carried out on <em>Indemnity or Reinstatement Value basis</em> as stipulated in the policy, restricted to the actual substantiated value of the affected property/contents at the time of loss.</p>
<p><strong>Key Assessment Deductions:</strong></p>
<ul>
  <li><strong>Salvage:</strong> Deducted based on insured declaration, physical condition, or best realizable market value.</li>
  <li><strong>Underinsurance (Pro-Rata Average Clause):</strong> Applied where the Sum Insured is less than the actual value at risk at the time of loss (subject to policy-specific waiver limits, e.g., Laghu Udyam Suraksha guidelines).</li>
  <li><strong>Policy Excess (Deductible):</strong> Compulsory excess is deducted as specified in the policy schedule (e.g., 5% of claim amount subject to policy minimum).</li>
  <li><strong>GST:</strong> Where the insured can avail Input Tax Credit (ITC), assessment is calculated excluding GST.</li>
</ul>`;

//kishore ennd 18-12-2026
/**
 * Tab configuration for navigation
 */
export interface TabConfig {
  id: string;
  label: string;
}

export const tabsConfig: TabConfig[] = [
  { id: 'schedule', label: 'SCHEDULE' },
  { id: 'parameters', label: 'PARAMETERS' }
];