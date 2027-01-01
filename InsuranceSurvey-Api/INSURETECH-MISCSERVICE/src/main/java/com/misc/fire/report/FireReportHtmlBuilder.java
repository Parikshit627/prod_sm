package com.misc.fire.report;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.fasterxml.jackson.databind.JsonNode;
import com.misc.fire.entity.FireAboutClaim;
import com.misc.fire.entity.FireAboutLoss;
import com.misc.fire.entity.FireAboutLossLor;
import com.misc.fire.entity.FireAboutPolicy;
import com.misc.common.model.MiscIntimationSnapshot;
import com.misc.fire.entity.CompanyRegistered;
import com.misc.fire.entity.FireAssessment;
import com.misc.fire.entity.FireCase;
import com.misc.fire.entity.FireCaseAnswer;
import com.misc.fire.entity.FireConclusion;

@Component
public class FireReportHtmlBuilder {

    private static final java.util.Map<String, String> CHECKLIST_LABELS = new java.util.HashMap<>();
    static {
        CHECKLIST_LABELS.put("AO01", "Earthquake (Fire & Shock)");
        CHECKLIST_LABELS.put("AO02", "Terrorism Damage");
        CHECKLIST_LABELS.put("AO03", "Impact Damage by Insured's Own Vehicles / Forklifts / Cranes / Stackers");
        CHECKLIST_LABELS.put("AO04", "Architects, Surveyors & Consulting Engineers' Fees (excess of base 3%)");
        CHECKLIST_LABELS.put("AO05", "Debris Removal (excess of base 1%)");
        CHECKLIST_LABELS.put("AO06", "Forest Fire");
        CHECKLIST_LABELS.put("AO07", "Spontaneous Combustion");
        CHECKLIST_LABELS.put("AO08", "Omission to Insure � Additions / Alterations / Extensions");
        CHECKLIST_LABELS.put("AO09", "Deterioration of Stocks in Cold Storage (Power Failure / Temperature Change)");
        CHECKLIST_LABELS.put("AO10", "Loss of Rent / Additional Rent for Alternative Accommodation");
        CHECKLIST_LABELS.put("AO11", "Start-Up / Shut-Down Expenses");
        CHECKLIST_LABELS.put("AO12", "Escalation Clause");
        CHECKLIST_LABELS.put("AO13", "Spoilage Material Damage Cover");
        CHECKLIST_LABELS.put("AO14", "Leakage and Contamination Cover");
        CHECKLIST_LABELS.put("AO15", "Temporary Removal of Stocks");
        CHECKLIST_LABELS.put("EC01", "Policy Excess / Deductible Correctly Applied");
        CHECKLIST_LABELS.put("EC02", "War & Allied Perils Involvement");
        CHECKLIST_LABELS.put("EC03", "Nuclear Risk / Radioactivity Involvement");
        CHECKLIST_LABELS.put("EC04", "Pollution / Contamination � Not Caused by an Insured Peril");
        CHECKLIST_LABELS.put("EC05", "Bullion, Curios, Manuscripts, Documents, Computer Records Beyond Limits");
        CHECKLIST_LABELS.put("EC06", "Cold Storage Stock Damage From Temperature Change Alone");
        CHECKLIST_LABELS.put("EC07", "Electrical Machine / Apparatus � Damage Confined to Source Item Only");
        CHECKLIST_LABELS.put("EC08", "Professional Fees / Debris Removal Claimed Beyond Base Caps Without Add-on");
        CHECKLIST_LABELS.put("EC09", "Consequential Loss Claimed Under Base Property Policy");
        CHECKLIST_LABELS.put("EC10", "Spoilage From Process Interruption Without Spoilage Add-on");
        CHECKLIST_LABELS.put("EC11", "Theft During or After the Insured Peril � Outside RSMD Provision");
        CHECKLIST_LABELS.put("EC12", "Earthquake / Volcanic Contribution to Loss");
        CHECKLIST_LABELS.put("EC13", "Property at Another Location Beyond 60-Day Exception");
        CHECKLIST_LABELS.put("GC01", "Discrepancy Between Proposal-Form Declarations and Site-Verified Facts");
        CHECKLIST_LABELS.put("GC02", "Building Fall / Displacement � Date & 7-Day Notice Given to Insurer");
        CHECKLIST_LABELS.put("GC03", "Premises Unoccupied Immediately Prior to Loss");
        CHECKLIST_LABELS.put("GC04", "Change of Ownership / Interest in Property Since Policy Inception");
        CHECKLIST_LABELS.put("GC05", "Property Also Covered Under a Marine / Transit Policy at Time of Loss");
        CHECKLIST_LABELS.put("GC06", "Claim Documents Submitted Within Insurer's Allowed Timeline");
        CHECKLIST_LABELS.put("GC07", "Loss-Minimisation Steps Taken by Insured");
        CHECKLIST_LABELS.put("GC08", "Salvage / Damaged Items Preserved for Inspection Before Survey");
        CHECKLIST_LABELS.put("GC09", "Insured's Settlement Preference � Cash Settlement vs. Reinstatement");
    }


    @Autowired
    private FireLetterheadService letterhead;

    public static class TocEntry {
        public final String number;
        public final String title;
        public final int page;
        public final String html;

        public TocEntry(String number, String title, int page, String html) {
            this.number = number;
            this.title = title;
            this.page = page;
            this.html = html;
        }
    }

    public String style() {
        return """
                <style>
                  @page { size: A4; margin: 22mm 15mm 26mm 15mm; }
                  * { box-sizing: border-box; }
                  html, body { margin: 0; padding: 0; background: #fff; }
                  body {
                    font-family: 'Segoe UI', 'Noto Sans', Arial, sans-serif;
                    color: #1F2937; font-size: 12pt; line-height: 1.35;
                  }
                  .page { padding: 0; }
                  .page-break { page-break-before: always; }
                  .section { }
                  .cover { padding: 0; }
                  .full-letterhead { border-bottom: 1.2pt solid #6B1F24; padding-bottom: 5mm; margin-bottom: 8mm; }
                  .lh-flex { display: flex; justify-content: space-between; gap: 8mm; }
                  .lh-name { font-size: 21pt; font-weight: 700; color: #6B1F24; letter-spacing: .3pt; }
                  .lh-sub { font-size: 9.5pt; font-weight: 700; letter-spacing: .6pt; color: #374151; margin-top: 1mm; }
                  .lh-services { font-size: 8.5pt; color: #6B7280; margin-top: 1.5mm; }
                  .lh-small { font-size: 8.2pt; color: #374151; margin-top: 1.2mm; }
                  .lh-qr { width: 30mm; height: 30mm; }
                  .compact-letterhead { display: flex; justify-content: space-between; align-items: flex-start;
                    border-bottom: .8pt solid #6B1F24; padding-bottom: 2.5mm; margin-bottom: 5mm; }
                  .compact-letterhead .name { font-size: 12.5pt; font-weight: 700; color: #6B1F24; }
                  .compact-letterhead .sub { font-size: 6.8pt; letter-spacing: .4pt; color: #4B5563; }
                  .compact-letterhead .tiny { font-size: 6.5pt; color: #6B7280; margin-top: .6mm; }
                  .compact-qr { width: 14mm; height: 14mm; }
                  h1 { font-size: 17pt; color: #6B1F24; margin: 0 0 3mm 0; }
                  h2 { font-size: 13.5pt; color: #6B1F24; margin: 0 0 3mm 0;
                       border-bottom: .8pt solid #6B1F24; padding-bottom: 1.5mm; }
                  h3 { font-size: 10.5pt; color: #1F2937; margin: 3mm 0 1.5mm 0; }
                  p { margin: 0 0 2mm 0; text-align: justify; font-size: 12pt; }
                  .muted { color: #6B7280; }
                  .kicker { font-size: 8pt; letter-spacing: 1.4pt; text-transform: uppercase; color: #6B7280; }
                  .title-main { font-size: 23pt; font-weight: 700; color: #6B1F24; margin: 10mm 0 2mm 0; }
                  .title-sub { font-size: 11pt; color: #374151; margin-bottom: 9mm; }
                  table { width: 100%; border-collapse: collapse; margin: 1.5mm 0 3mm 0; }
                  thead { display: table-header-group; }
                  tr { page-break-inside: avoid; }
                  h2, h3 { page-break-after: avoid; }
                  p { orphans: 3; widows: 3; }
                  th, td { border: .5pt solid #D1D5DB; padding: 1mm 1.6mm; vertical-align: top; }
                  th { background: #F3F4F6; font-size: 11pt; text-align: left; color: #374151; }
                  td { font-size: 12pt; }
                  td.num, th.num { text-align: right; white-space: nowrap; }
                  table.kv td:first-child { width: 42%; background: #FAFAFA; color: #374151; }
                  .highlight { background: #FBF3E6; border: .8pt solid #E4C9A8; padding: 2.5mm; margin: 2mm 0; }
                  .highlight .amount { font-size: 14pt; font-weight: 700; color: #6B1F24; }
                  .small { font-size: 8.2pt; }
                  .signature { margin-top: 5mm; }
                  .cover .full-letterhead { margin-bottom: 5mm; }
                  .cover .title-main { margin-top: 6mm; }
                  .cover .title-sub { margin-bottom: 6mm; }
                  .letter p { margin-bottom: 0.8mm; line-height: 1.2; font-size: 8.2pt; }
                  .letter { font-size: 8.2pt; }
                  .letter .full-letterhead { margin-bottom: 3mm; padding-bottom: 2mm; }
                  .letter .signature { margin-top: 2mm; }
                  .signature img { height: 16mm; }
                  .sig-line { border-top: .6pt solid #374151; width: 62mm; margin-top: 3mm; padding-top: 1.5mm; }
                  .photo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
                  .photo-card { border: .5pt solid #D1D5DB; padding: 2mm; page-break-inside: avoid; }
                  .photo-card img { width: 100%; height: 62mm; object-fit: contain; background: #F9FAFB; }
                  .photo-card .cap { font-size: 7.6pt; color: #4B5563; margin-top: 1mm; }
                  .toc { margin-top: 6mm; }
                  .toc-row { display: flex; align-items: baseline; gap: 2mm; padding: 2.1mm 0;
                    border-bottom: .4pt dotted #9CA3AF; }
                  .toc-row .no { width: 10mm; font-weight: 700; color: #6B1F24; }
                  .toc-row .ti { flex: 1; }
                  .toc-row .pg { font-weight: 600; }
                  .note { font-size: 8.2pt; color: #6B7280; font-style: italic; }
                  .pill { display: inline-block; padding: .6mm 2mm; border: .6pt solid #6B1F24;
                    color: #6B1F24; border-radius: 3mm; font-size: 8pt; }
                  .avoid-break { page-break-inside: avoid; }
                  .photo-sheet { page-break-after: always; }
                  .photo-sheet:last-child { page-break-after: auto; }
                  .photo-grid-2x4 { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 55mm); gap: 3mm; }
                  .photo-grid-2x4 .photo-card { height: 55mm; border: .5pt solid #D1D5DB; padding: 1.5mm; page-break-inside: avoid; display: flex; flex-direction: column; }
                  .photo-grid-2x4 .photo-card img { width: 100%; height: 44mm; object-fit: contain; background: #F9FAFB; }
                  .photo-grid-2x4 .photo-card .cap { font-size: 10pt; color: #374151; margin-top: 1mm; }
                  .inline-photo-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 3mm; margin: 2mm 0; }
                  .inline-photo-grid .photo-card { border: .5pt solid #D1D5DB; padding: 1.5mm; }
                  .inline-photo-grid .photo-card img { width: 100%; height: 65mm; object-fit: contain; background: #F9FAFB; }
                  .inline-photo-grid .photo-card .cap { font-size: 10pt; color: #374151; margin-top: 1mm; }
                  .field-name-row { display: flex; justify-content: space-between; align-items: baseline; gap: 2mm; }
                  .field-name-row .field-name { font-weight: 700; }
                  .field-name-row .field-code { font-size: 9.5pt; color: #6B7280; white-space: nowrap; margin-left: auto; font-weight: 400; }
                </style>
                """;
    }

    public String frontMatter(FireReportData data) {
        CompanyRegistered company = data.getCompany();
        String qr = data.getQrDataUri() != null ? data.getQrDataUri() : letterhead.qrDataUri(ref(data), claim(data));
        String coverTable = kvTable(linkMap(
                "Insurer", insurer(data),
                "Insured", insured(data),
                "Policy No.", policyNo(data),
                "Claim No.", claim(data),
                "Date of Loss", date(lossDate(data)),
                "Survey Reference No.", ref(data),
                "Date of Report", data.getReportDate(),
                "Sum Insured", money(data.getFireCase() != null ? data.getFireCase().getSumInsured() : null),
                "Occupancy / Risk", value(data.getFireCase() != null ? data.getFireCase().getOccupancy() : null),
                "Peril Declared / Confirmed", peril(data)
        ));
        String assessed = data.getAssessment() != null && data.getAssessment().getNetAssessment() != null
                ? "<div class='highlight'><div class='kicker'>Net Assessed Loss</div><div class='amount'>"
                + money(data.getAssessment().getNetAssessment()) + "</div><div class='small muted'>"
                + escape(data.getAssessment().getAmountInWords()) + "</div></div>"
                : "";

        StringBuilder cover = new StringBuilder();
        cover.append("<div class='cover'>");
        cover.append(fullLetterhead(company, qr, data.getLogoDataUri()));
        cover.append("<div class='kicker' style='margin-top:8mm'>Fire Loss Survey</div>");
        String mode = data.getRequest() != null && "draft".equalsIgnoreCase(data.getRequest().getMode())
                ? "DRAFT FIRE LOSS SURVEY REPORT"
                : "FINAL FIRE LOSS SURVEY REPORT";
        cover.append("<div class='title-main'>").append(mode).append("</div>");
        cover.append("<div class='title-sub'>")
                .append(escape(value(data.getFireCase() != null ? data.getFireCase().getPolicyForm() : null)))
                .append("</div>");
        cover.append(coverTable);
        cover.append(assessed);
        cover.append("<table class='kv'>")
                .append(row("Prepared by", escape(data.getSurveyorName())))
                .append(row("License No.", escape(data.getSurveyorLicense())))
                .append(row("Firm", escape(letterhead.companyName(company))))
                .append(row("Submitted to", escape(insurer(data))))
                .append(row("Report Date", escape(data.getReportDate())))
                .append("</table>");
        cover.append("<p class='note'>This report is strictly confidential and has been prepared solely for the use of ")
                .append(escape(insurer(data))).append(" in connection with the captioned claim.</p>");
        cover.append("</div>");

        StringBuilder letter = new StringBuilder();
        letter.append("<div class='page page-break letter'>");
        letter.append(fullLetterhead(company, qr, data.getLogoDataUri()));
        letter.append("<div style='display:flex;justify-content:space-between;font-size:9pt;margin-bottom:6mm'>")
                .append("<div><strong>Ref:</strong> ").append(escape(ref(data))).append("</div>")
                .append("<div><strong>Date:</strong> ").append(escape(data.getReportDate())).append("</div></div>");
        letter.append("<p>To,<br/>The Claims Manager / Divisional Manager,<br/>")
                .append(escape(insurer(data))).append("<br/>")
                .append(escape(deputingAddress(data))).append("</p>");
        letter.append("<p><strong>Subject:</strong> Fire Loss Survey &ndash; Claim No. ")
                .append(escape(claim(data))).append(" &ndash; Policy No. ").append(escape(policyNo(data)))
                .append(" &ndash; ").append(escape(insured(data))).append(" &ndash; Loss dated ")
                .append(escape(date(data.getFireCase() != null ? data.getFireCase().getDateOfLoss() : null)))
                .append("</p>");
        letter.append("<p>Sir/Madam,</p>");
        letter.append("<p>We refer to the captioned claim. We were deputed by ").append(escape(insurer(data)))
                .append(" to conduct a fire loss survey. Accordingly, the undersigned visited the insured&rsquo;s premises at ")
                .append(escape(place(data))).append(" on ").append(escape(surveyDates(data)))
                .append(" and verified the policy, claim documents, damaged property, and related records.</p>");
        letter.append("<p>2. The insured, M/s ").append(escape(insured(data))).append(", holds Policy No. ")
                .append(escape(policyNo(data))).append(" for a sum insured of ").append(escape(money(
                        data.getFireCase() != null ? data.getFireCase().getSumInsured() : null)))
                .append(", covering the subject matter at ").append(escape(place(data)))
                .append(". The policy was in force on the date of loss. The operative peril is ")
                .append(escape(peril(data))).append(" under the ")
                .append(escape(value(data.getFireCase() != null ? data.getFireCase().getPolicyForm() : null)))
                .append(".</p>");
        letter.append("<p>3. On the basis of the documents verified, site inspection, photographs, and records, the cause of loss is assessed as ")
                .append(escape(conclusionCause(data))).append(". ")
                .append(escape(conclusionLiability(data))).append("</p>");
        letter.append("<p>4. The loss has been assessed as follows:</p>");
        letter.append(assessmentSummaryTable(data.getAssessment()));
        String words = data.getAssessment() != null ? data.getAssessment().getAmountInWords() : null;
        if (words != null && !words.isBlank()) {
            letter.append("<p class='small'>(Rupees ").append(escape(words)).append(")</p>");
        }
        letter.append("<p>5. ").append(escape(salvageNote(data))).append("</p>");
        letter.append("<p>6. ").append(escape(subrogationNote(data))).append("</p>");
        letter.append("<p>7. ").append(escape(recommendationNote(data))).append("</p>");
        letter.append("<p>We trust the above is in order and remain available for any clarification.</p>");
        letter.append("<p>Thanking you,<br/>Yours faithfully,<br/>For ")
                .append(escape(letterhead.companyName(company))).append("</p>");
        letter.append("<div class='signature'>")
                .append(signatureBlock(data))
                .append("</div>");
        letter.append("</div>");
        return cover + letter.toString();
    }

    public String toc(List<TocEntry> entries) {
        StringBuilder html = new StringBuilder();
        html.append("<div class='section'>");
        html.append("<h2>Table of Contents</h2><div class='toc'>");
        for (TocEntry entry : entries) {
            html.append("<div class='toc-row'><div class='no'>").append(escape(entry.number))
                    .append("</div><div class='ti'>").append(escape(entry.title))
                    .append("</div><div class='pg'>").append(entry.page).append("</div></div>");
        }
        html.append("</div></div>");
        return html.toString();
    }

    public String executiveSummary(FireReportData data) {
        StringBuilder body = new StringBuilder();
        body.append("<h3>Preamble &amp; Scope</h3>");
        body.append("<p>On receipt of instructions from ").append(escape(insurer(data)))
                .append(", the undersigned visited the insured premises at ").append(escape(place(data)))
                .append(" on ").append(escape(surveyDates(data)))
                .append(" and carried out a survey and inspection of the subject matter in the presence of the insured / representative. ")
                .append("The report sets out the cause, nature and extent of loss, the policy verification, the assessment of loss and the surveyor's recommendation. ")
                .append("The findings are subject to the terms, conditions, warranties and clauses of the policy and the documents made available during the survey.</p>");
        body.append(kvTable(linkMap(
                "Insurer", insurer(data),
                "Insured", insured(data),
                "Policy No.", policyNo(data),
                "Claim No.", claim(data),
                "Date of Loss", date(lossDate(data)),
                "Survey Reference", ref(data),
                "Sum Insured", money(data.getFireCase() != null ? data.getFireCase().getSumInsured() : null),
                "Peril", peril(data)
        )));
        body.append("<h3>Cause of Loss</h3><p>").append(escape(conclusionCause(data))).append("</p>");
        body.append("<h3>Coverage Opinion</h3><p>").append(escape(conclusionLiability(data))).append("</p>");
        body.append("<h3>Quantum Summary</h3>");
        body.append(assessmentSummaryTable(data.getAssessment()));
        body.append("<h3>Key Observations &amp; Recommendation</h3><p>")
                .append(escape(recommendationNote(data))).append("</p>");
        body.append("<p class='small muted'>This executive summary must be read together with the detailed sections and annexures that follow.</p>");
        return section("1", "Executive Summary", body.toString(), data);
    }

    public String aboutClaim(FireReportData data) {
        FireAboutClaim claim = data.getAboutClaim();
        MiscIntimationSnapshot intimation = data.getIntimation();
        StringBuilder body = new StringBuilder();
        body.append("<h3>2.1 Parties and Policy Particulars</h3>");
        if (claim != null) {
            body.append(kvTable(linkMap(
                    "Deputing Office", claim.getDeputingOffice(),
                    "Deputing Office Address", claim.getDeputingOfficeAddress(),
                    "Underwriting Office", claim.getUnderwritingOffice(),
                    "Policy Holder", claim.getPolicyHolder(),
                    "Policy Holder Address", claim.getPolicyHolderAddress(),
                    "Policy No.", claim.getPolicyNo(),
                    "Claim No.", claim.getClaimNo(),
                    "Period of Insurance", claim.getPeriodOfInsurance(),
                    "Sum Insured", money(claim.getSumInsured()),
                    "Relevant Sum Insured", money(claim.getRelevantSumInsured()),
                    "Policy Type", claim.getPolicyType(),
                    "Finance / Hypothecation", claim.getFinanceDetails(),
                    "Subject Matter", claim.getSubjectMatter(),
                    "Claimant", claim.getClaimant(),
                    "Endorsement", claim.getEndorsement()
            )));
            body.append("<h3>2.2 Loss and Survey Details</h3>");
            body.append(kvTable(linkMap(
                    "Date of Loss", claim.getLossRevealedDate(),
                    "Time of Loss", claim.getActualTimeOfLoss(),
                    "Place of Loss", claim.getPlaceOfLoss(),
                    "Person Present at Loss", claim.getPersonPresentAtLoss(),
                    "Intimation Received", claim.getIntimationReceived(),
                    "Survey Conducted", claim.getSurveyConducted(),
                    "Representative at Survey", claim.getRepresentativeAtSurvey(),
                    "Location of Loss", claim.getLocationOfLoss(),
                    "Nature of Loss", claim.getNatureOfLoss(),
                    "Deputation", claim.getDeputation(),
                    "Location of Survey", claim.getLocationOfSurvey()
            )));
            if (hasText(claim.getNotesBox1())) {
                body.append("<h3>2.3 Verification Notes (6 P's)</h3><div class='rich'>")
                        .append(claim.getNotesBox1()).append("</div>");
            }
            if (hasText(claim.getAdditionalBox1())) {
                body.append("<h3>2.4 Additional Information</h3><div class='rich'>")
                        .append(claim.getAdditionalBox1()).append("</div>");
            }
        } else if (intimation != null) {
            body.append(kvTable(linkMap(
                    "Insurer", intimation.getInsurerName(),
                    "Insured", intimation.getInsuredName(),
                    "Policy No.", intimation.getPolicyNo(),
                    "Claim No.", intimation.getClaimNo(),
                    "Date of Loss", date(intimation.getDateOfLoss()),
                    "Place of Loss", intimation.getPlaceOfLoss(),
                    "Asset / Risk", intimation.getAssetDetail()
            )));
            body.append("<p class='note'>Detailed About Claim data has not been saved for this case.</p>");
        }
        return section("2", "About the Claim", body.toString(), data);
    }

    public String aboutPolicy(FireReportData data) {
        FireAboutPolicy policy = data.getAboutPolicy();
        StringBuilder body = new StringBuilder();
        if (policy == null) {
            body.append("<p class='note'>Policy verification data has not been saved for this case.</p>");
        } else {
        body.append("<h3>3.1 Policy Particulars</h3>");
        body.append(kvTable(linkMap(
                "Policy Number", policy.getPolicyNumber(),
                "Active Status", policy.getActiveStatus(),
                "Close Proximity", policy.getCloseProximity(),
                "VB-64 / 64VB", policy.getVb64(),
                "Insurer", policy.getInsurerName(),
                "Insurer Address", policy.getInsurerAddress(),
                "Insured", policy.getInsuredName(),
                "Insured Address", policy.getInsuredAddress(),
                "Type of Policy", policy.getTypeOfPolicy(),
                "Location in Policy", policy.getLocationInPolicy(),
                "Other Policy", policy.getOtherPolicy()
        )));
        appendKvSection(body, "3.2 Subject Matter and Sum Insured", linkMap(
                "Asset in Proposal", policy.getAssetInProposal(),
                "Identification", policy.getIdentification(),
                "Additional Description", policy.getAdditionalDescription(),
                "Total Sum Insured", policy.getTotalSumInsured(),
                "Relevant Sum Insured", policy.getRelevantSumInsured(),
                "Underinsurance / Average Clause", policy.getUnderInsurance()
        ));
        appendKvSection(body, "3.3 Coverage, Clauses and Location", linkMap(
                "Policy Coverage", policy.getPolicyCoverage(),
                "Express Clause", policy.getExpressClause(),
                "Excess Clause", policy.getExcessClause(),
                "Property Address", policy.getPropertyAddress(),
                "North", policy.getNorthDescription(),
                "South", policy.getSouthDescription(),
                "East", policy.getEastDescription(),
                "West", policy.getWestDescription()
        ));
        Map<String, String> checks = new LinkedHashMap<>();
        checks.put("Insurer name verified", tick(policy.getCheckInsurerName()));
        checks.put("Insurer address verified", tick(policy.getCheckInsurerAddress()));
        checks.put("Insured name verified", tick(policy.getCheckInsuredName()));
        checks.put("Insured address verified", tick(policy.getCheckInsuredAddress()));
        checks.put("Type of policy verified", tick(policy.getCheckTypeOfPolicy()));
        checks.put("Location in policy verified", tick(policy.getCheckLocationInPolicy()));
        checks.put("Other policy verified", tick(policy.getCheckOtherPolicy()));
        checks.put("Asset in proposal verified", tick(policy.getCheckAssetInProposal()));
        checks.put("Identification verified", tick(policy.getCheckIdentification()));
        checks.put("Total sum insured verified", tick(policy.getCheckTotalSumInsured()));
        checks.put("Relevant sum insured verified", tick(policy.getCheckRelevantSumInsured()));
        checks.put("Underinsurance verified", tick(policy.getCheckUnderInsurance()));
        checks.put("Policy coverage verified", tick(policy.getCheckPolicyCoverage()));
        checks.put("Express clause verified", tick(policy.getCheckExpressClause()));
        checks.put("Excess clause verified", tick(policy.getCheckExcessClause()));
        appendKvSection(body, "3.4 Verification Checklist", checks);
        }
        body.append(locationSection(data));
        FireAboutClaim claim = data.getAboutClaim();
        if (claim != null) {
            appendKvSection(body, "3.6 Other Insurable Interest", linkMap(
                    "Financier / Hypothecation", claim.getFinanceDetails(),
                    "Subject Matter", claim.getSubjectMatter(),
                    "Endorsement", claim.getEndorsement()
            ));
        }
        return section("3", "Policy Verification", body.toString(), data);
    }

    private String locationSection(FireReportData data) {
        FireAboutPolicy policy = data.getAboutPolicy();
        FireAboutClaim claim = data.getAboutClaim();
        String address = firstText(
                policy != null ? policy.getPropertyAddress() : null,
                claim != null ? claim.getPlaceOfLoss() : null,
                data.getIntimation() != null ? data.getIntimation().getPlaceOfLoss() : null,
                data.getFireCase() != null ? data.getFireCase().getOccupancy() : null);
        String latitude = policy != null ? value(policy.getLatitude()) : "";
        String longitude = policy != null ? value(policy.getLongitude()) : "";
        String boundaries = firstText(
                joinNonBlank(
                        policy != null ? policy.getNorthDescription() : null,
                        policy != null ? policy.getSouthDescription() : null,
                        policy != null ? policy.getEastDescription() : null,
                        policy != null ? policy.getWestDescription() : null),
                "");
        if (!hasText(address) && !hasText(latitude) && !hasText(longitude) && !hasText(boundaries)) {
            return "";
        }
        StringBuilder html = new StringBuilder();
        html.append("<h3>3.5 Location of the Property</h3>");
        html.append(kvTable(linkMap(
                "Address", address,
                "Latitude", latitude,
                "Longitude", longitude,
                "Boundaries", boundaries
        )));
        String photo = firstPhoto(data);
        if (photo != null) {
            html.append("<div class='inline-photo-grid'>").append(photoCard(photo, photoCaption(data, 0), "Location of Property Photograph")).append("</div>");
        }
        html.append("<p class='small'>The insured location and premises were verified during the survey. Mandatory 6 Ps checked: Policy, Period, Property, Person, Place and Premium.</p>");
        return html.toString();
    }

    private String joinNonBlank(String... values) {
        List<String> parts = new ArrayList<>();
        String[] labels = new String[]{"North", "South", "East", "West"};
        for (int i = 0; i < values.length; i++) {
            if (hasText(values[i])) {
                parts.add(labels[i] + ": " + values[i]);
            }
        }
        return String.join("; ", parts);
    }

    public String aboutLoss(FireReportData data) {
        FireAboutLoss loss = data.getAboutLoss();
        StringBuilder body = new StringBuilder();
        if (loss == null) {
            body.append("<p class='note'>About Loss narrative has not been saved for this case.</p>");
        } else {
            body.append("<h3>4.1 Incident Narrative</h3><div class='rich'>")
                    .append(nullSafeHtml(replacePlaceholders(loss.getInitialInformationHtml(), data))).append("</div>");
            body.append("<h3>4.2 Asset Description</h3><div class='rich'>")
                    .append(nullSafeHtml(replacePlaceholders(loss.getAssetDescriptionHtml(), data))).append("</div>");
            if (!data.getPhotoDataUris().isEmpty()) {
                body.append("<h3>4.2.1 Asset Description Photographs</h3><div class='inline-photo-grid'>");
                int limit = Math.min(2, data.getPhotoDataUris().size());
                for (int i = 0; i < limit; i++) {
                    body.append(photoCard(data.getPhotoDataUris().get(i), photoCaption(data, i), "Asset Description Photograph"));
                }
                body.append("</div>");
            }
        }
        if (data.getAssessment() != null && data.getAssessment().getClaimedAmount() != null
                && data.getAssessment().getClaimedAmount() > 0) {
            body.append("<p><strong>Claimed Amount:</strong> ").append(money(data.getAssessment().getClaimedAmount())).append("</p>");
        }
        if (!data.getLor().isEmpty()) {
            body.append("<h3>4.3 List of Requirements</h3>");
            body.append("<table><thead><tr><th>Sr.</th><th>Document</th><th>Sr.</th><th>Document</th></tr></thead><tbody>");
            for (FireAboutLossLor lor : data.getLor()) {
                body.append("<tr><td class='num'>").append(intValue(lor.getSerialNumberLeft()))
                        .append("</td><td>").append(nullSafeHtml(lor.getRequirementLeftHtml()))
                        .append("</td><td class='num'>").append(intValue(lor.getSerialNumberRight()))
                        .append("</td><td>").append(nullSafeHtml(lor.getRequirementRightHtml()))
                        .append("</td></tr>");
            }
            body.append("</tbody></table>");
        }
        return section("4", "About the Loss", body.toString(), data);
    }

    public String causeOfLossPhotos(FireReportData data) {
        if (data.getPhotoDataUris().isEmpty()) {
            return "";
        }
        StringBuilder body = new StringBuilder();
        int perPage = 8;
        int total = data.getPhotoDataUris().size();
        for (int start = 0; start < total; start += perPage) {
            int end = Math.min(total, start + perPage);
            body.append("<div class='photo-sheet'>");
            if (start == 0) {
                body.append("<h3>Cause of Loss &amp; Site Photographs</h3>");
            }
            body.append("<div class='photo-grid-2x4'>");
            for (int i = start; i < end; i++) {
                body.append(photoCard2x4(data.getPhotoDataUris().get(i), photoCaption(data, i)));
            }
            body.append("</div></div>");
        }
        return section("4A", "Photographs - Cause of Loss & Site", body.toString(), data);
    }

    private String firstText(String... values) {
        for (String value : values) {
            if (hasText(value)) return value;
        }
        return "";
    }

    private String firstPhoto(FireReportData data) {
        return data.getPhotoDataUris().isEmpty() ? null : data.getPhotoDataUris().get(0);
    }

    private String photoCaption(FireReportData data, int index) {
        if (index < data.getPhotoCaptions().size() && hasText(data.getPhotoCaptions().get(index))) {
            return data.getPhotoCaptions().get(index);
        }
        return "Photograph " + (index + 1);
    }

    private String photoCard(String uri, String caption, String fallbackCaption) {
        return "<div class='photo-card'><img src='" + uri + "'/><div class='cap'>"
                + escape(hasText(caption) ? caption : fallbackCaption) + "</div></div>";
    }

    private String photoCard2x4(String uri, String caption) {
        return "<div class='photo-card'><img src='" + uri + "'/><div class='cap'>"
                + escape(caption) + "</div></div>";
    }

    public String fieldSurvey(FireReportData data) {
        StringBuilder body = new StringBuilder();
        body.append("<h3>5.1 Peril &amp; Coverage Selection</h3>");
        body.append(kvTable(linkMap(
                "Policy Form (PS09)", answer(data, "PS09"),
                "Primary Peril (PS01)", answer(data, "PS01"),
                "Secondary Peril (PS02)", answer(data, "PS02"),
                "Declared vs Confirmed (PS07)", answer(data, "PS07"),
                "Interview Mode", tick(data.getFireCase() != null ? data.getFireCase().getInterviewMode() : null)
        )));
        body.append("<h3>5.2 Survey Responses</h3>");
        if (data.getRawAnswers().isEmpty()) {
            body.append("<p class='note'>No SFSP answers have been saved for this case.</p>");
        } else {
            body.append("<table><thead><tr><th style='width:34%'>Field</th><th>Response</th></tr></thead><tbody>");
            for (FireCaseAnswer answer : data.getRawAnswers()) {
                if ("FIRE_ANNEXURE".equals(answer.getFieldId())) {
                    continue;
                }
                String value = answer.getValueText();
                if ((value == null || value.isBlank()) && answer.getValueJson() != null) {
                    value = jsonSummary(answer.getValueJson());
                }
                String fieldId = value(answer == null ? null : answer.getFieldId());
                String fieldLabel = answer.getFieldLabel();
                String checklistLabel = CHECKLIST_LABELS.get(fieldId);
                boolean checklist = checklistLabel != null;
                String displayName = checklist
                        ? checklistLabel
                        : (hasText(fieldLabel) ? fieldLabel : fieldId);
                body.append("<tr><td><div class='field-name-row'><span class='field-name'>")
                        .append(escape(displayName)).append("</span>")
                        .append(!checklist && hasText(fieldLabel) && hasText(fieldId)
                                ? "<span class='field-code'>" + escape(fieldId) + "</span>" : "")
                        .append("</div></td><td>")
                        .append(escape(value)).append("</td></tr>");
            }
            body.append("</tbody></table>");
        }
        body.append("<h3>5.3 Checklists</h3>");
        body.append("<p class='note'>Add-on covers, exclusions and general conditions are listed above by their descriptive names.</p>");
        return section("5", "Field Survey - SFSP", body.toString(), data);
    }

    public String assetSupplement(FireReportData data) {
        StringBuilder body = new StringBuilder();
        JsonNode payload = data.getSupplement() != null ? data.getSupplement().getPayload() : null;
        if (payload == null || payload.isNull() || payload.isEmpty()) {
            return "";
        } else {
            body.append("<table><thead><tr><th style='width:38%'>Particular</th><th>Details</th></tr></thead><tbody>");
            appendJsonRows(body, payload, "");
            body.append("</tbody></table>");
        }
        return section("6", "Detailed Asset / P&M Supplement", body.toString(), data);
    }

    public String assessment(FireReportData data) {
        FireAssessment assessment = data.getAssessment();
        StringBuilder body = new StringBuilder();
        if (assessment == null) {
            body.append("<p class='note'>Assessment has not been saved for this case.</p>");
            return section("7", "Assessment of Loss", body.toString(), data);
        }
        body.append("<h3>7.1 Basis of Assessment</h3><p>")
                .append(escape(value(assessment.getBasisOfAssessment()))).append("</p>");
        body.append("<h3>7.2 Head-wise Loss</h3>");
        body.append(assessmentLineTable(data));
        body.append("</tbody></table>");

        body.append("<h3>7.3 Additions</h3>");
        body.append(kvTable(linkMap(
                "Professional fees", money(assessment.getProfessionalFees()),
                "Debris removal", money(assessment.getDebrisRemoval()),
                "Temporary repairs", money(assessment.getTemporaryRepairs()),
                "Other admissible additions", money(assessment.getOtherAdditions())
        )));
        body.append("<h3>7.4 Deductions</h3>");
        body.append(kvTable(linkMap(
                "Policy excess / deductible", money(assessment.getPolicyExcess()),
                "Average clause / underinsurance", money(assessment.getAverageClauseDeduction()),
                "Other deductions", money(assessment.getOtherDeductions())
        )));
        if (Boolean.TRUE.equals(assessment.getAverageClauseOverride()) && hasText(assessment.getOverrideReason())) {
            body.append("<p class='small'><strong>Manual override applied &mdash; reason:</strong> ")
                    .append(escape(assessment.getOverrideReason())).append("</p>");
        }
        body.append("<h3>7.5 Net Assessed Loss</h3>");
        body.append("<div class='highlight'><div class='kicker'>Net Assessed Loss</div><div class='amount'>")
                .append(money(assessment.getNetAssessment())).append("</div><div class='small'>")
                .append(escape(value(assessment.getAmountInWords()))).append("</div></div>");
        body.append("<h3>7.6 Claimed vs Assessed</h3>");
        body.append(kvTable(linkMap(
                "Claimed amount", money(assessment.getClaimedAmount()),
                "Assessed amount", money(assessment.getNetAssessment()),
                "Difference", money(diff(assessment.getClaimedAmount(), assessment.getNetAssessment())),
                "Sum insured", money(assessment.getSumInsured()),
                "Assessed value at risk", money(assessment.getAssessedValue())
        )));
        if (hasText(assessment.getAssessmentNotes())) {
            body.append("<h3>7.7 Surveyor Remarks</h3><p>").append(escape(assessment.getAssessmentNotes()))
                    .append("</p>");
        }
        return section("7", "Assessment of Loss", body.toString(), data);
    }

    public String conclusion(FireReportData data) {
        FireConclusion conclusion = data.getConclusion();
        JsonNode ui = data.getConclusionUi();
        if (ui != null && ui.isObject() && !ui.isEmpty()) {
            StringBuilder rich = new StringBuilder();
            rich.append("<h3>8.1 Observations &amp; Notes</h3><div class='rich'>")
                    .append(nullSafeHtml(text(ui, "observationsAndNotes"))).append("</div>");
            rich.append("<h3>8.2 Proximate Cause of Loss</h3><div class='rich'>")
                    .append(nullSafeHtml(text(ui, "proximateCauseOfLoss"))).append("</div>");
            rich.append("<h3>8.3 Concluding Remarks</h3><div class='rich'>")
                    .append(nullSafeHtml(text(ui, "concludingRemarks"))).append("</div>");
            if (conclusion != null) {
                rich.append("<h3>8.4 Quantum</h3>");
                rich.append(assessmentSummaryTable(data.getAssessment()));
                appendKvSection(rich, "8.5 Recovery & Subrogation", linkMap(
                        "Salvage disposal recommendation", conclusion.getSalvageRecommendation(),
                        "Subrogation / recovery", conclusion.getSubrogation()));
            }
            JsonNode disclaimers = ui.get("disclaimers");
            if (disclaimers != null && disclaimers.isObject()) {
                String disclosure = text(disclaimers, "disclosureText");
                String thanks = text(disclaimers, "thankYouText");
                if (hasText(disclosure)) {
                    rich.append("<h3>8.6 Disclosure</h3><div class='rich'>")
                            .append(nullSafeHtml(disclosure)).append("</div>");
                }
                if (hasText(thanks)) {
                    rich.append("<p>").append(escape(thanks)).append("</p>");
                }
            }
            rich.append("<div class='signature'>").append(signatureBlock(data)).append("</div>");
            return section("8", "Conclusion & Recommendation", rich.toString(), data);
        }
        StringBuilder body = new StringBuilder();
        if (conclusion == null) {
            body.append("<p class='note'>Conclusion has not been saved for this case.</p>");
            return section("8", "Conclusion & Recommendation", body.toString(), data);
        }
        body.append("<h3>8.1 Cause of Loss</h3><p>").append(escape(conclusion.getCauseOfLoss())).append("</p>");
        body.append("<h3>8.2 Liability / Coverage Opinion</h3>");
        body.append(kvTable(linkMap(
                "Classification", conclusion.getCauseClassification(),
                "Opinion", conclusion.getLiabilityOpinion(),
                "Reasons", conclusion.getLiabilityReasons()
        )));
        body.append("<h3>8.3 Quantum</h3>");
        body.append("<div class='highlight'><div class='kicker'>Net Assessed Loss</div><div class='amount'>")
                .append(money(conclusion.getNetAssessment())).append("</div><div class='small'>")
                .append(escape(value(conclusion.getAmountInWords()))).append("</div></div>");
        appendKvSection(body, "8.4 Salvage and Subrogation", linkMap(
                "Salvage disposal recommendation", conclusion.getSalvageRecommendation(),
                "Subrogation / recovery", conclusion.getSubrogation()
        ));
        appendKvSection(body, "8.5 Policy Compliance and Recommendations", linkMap(
                "Policy compliance observations", conclusion.getPolicyCompliance(),
                "Recommendations to insurer", conclusion.getRecommendations(),
                "Overall remarks", conclusion.getOverallRemarks()
        ));
        if (hasText(conclusion.getDeclaration())) {
            body.append("<h3>8.6 Surveyor Declaration</h3><p>").append(escape(conclusion.getDeclaration()))
                    .append("</p>");
        }
        body.append("<div class='signature'>").append(signatureBlock(data)).append("</div>");
        return section("8", "Conclusion & Recommendation", body.toString(), data);
    }

    private JsonNode asJson(Object value) {
        if (value == null) return null;
        if (value instanceof JsonNode) return (JsonNode) value;
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                    new com.fasterxml.jackson.databind.ObjectMapper();
            return value instanceof String ? mapper.readTree(String.valueOf(value)) : mapper.valueToTree(value);
        } catch (Exception e) {
            return null;
        }
    }

    private String jsonText(JsonNode node, String field) {
        if (node == null || node.isNull() || node.isMissingNode() || !node.hasNonNull(field)) return "";
        JsonNode value = node.get(field);
        if (value.isArray()) {
            List<String> parts = new ArrayList<>();
            value.forEach(item -> {
                String text = item.isTextual() ? item.asText() : jsonSummary(item);
                if (hasText(text)) parts.add(text);
            });
            return String.join(", ", parts);
        }
        return value.isTextual() ? value.asText() : value.asText("");
    }

    public String fsrReport(FireReportData data) {
        JsonNode fsr = asJson(data.getAnswers() != null ? data.getAnswers().get("FIRE_FSR") : null);
        if (fsr == null || fsr.isNull() || fsr.isEmpty()) {
            return "";
        }
        JsonNode fields = fsr.has("fields") && fsr.get("fields").isObject() ? fsr.get("fields") : fsr;
        StringBuilder body = new StringBuilder();
        body.append("<h3>Fire Survey Report (On Site)</h3>");
        Map<String, String> pairs = new LinkedHashMap<>();
        pairs.put("FSR No.", jsonText(fields, "jirNumber"));
        pairs.put("Insurer", jsonText(fields, "consignor"));
        pairs.put("Insured", jsonText(fields, "consignee"));
        pairs.put("Location", jsonText(fields, "logistics"));
        pairs.put("Asset / Occupancy", jsonText(fields, "voyageFrom"));
        pairs.put("Sum Insured", jsonText(fields, "bolCnGr"));
        pairs.put("Relevant Sum Insured", jsonText(fields, "dated"));
        pairs.put("Policy No.", jsonText(fields, "ewayBill"));
        pairs.put("Policy Validity", jsonText(fields, "validity"));
        pairs.put("Section / Asset Class", joinNonBlank(jsonText(fields, "carrierNo"), jsonText(fields, "transShip")));
        pairs.put("Peril", jsonText(fields, "jerkJolts"));
        pairs.put("Nature of Damage", jsonText(fields, "mainLeg"));
        pairs.put("Recovery Right", jsonText(fields, "endorsedGR"));
        pairs.put("Date of Loss", jsonText(fields, "dateOfLoss"));
        pairs.put("Date of Intimation", jsonText(fields, "intimatedOn"));
        pairs.put("Date of JIR / Survey", jsonText(fields, "dateOfJIR"));
        pairs.put("Place of Survey", jsonText(fields, "placeOfJIR"));
        pairs.put("Survey Conducted By", jsonText(fields, "surveyInspectionBy"));
        pairs.put("Representative Present", jsonText(fields, "representative"));
        pairs.put("Damage Comment", jsonText(fields, "packingComment"));
        pairs.put("Surveyor Comment", jsonText(fields, "surveyorComment"));
        pairs.put("Estimated Cost & Remarks", jsonText(fields, "pctOfLoss"));
        body.append(kvTable(pairs));

        JsonNode items = fields.has("invoiceItems") ? fields.get("invoiceItems") : null;
        if (items != null && items.isArray() && items.size() > 0) {
            body.append("<h3>Item-wise Damage Assessment</h3>");
            body.append("<table><thead><tr><th>Sr.</th><th>Code #</th><th>Item / Asset Description</th>")
                    .append("<th>Status</th><th>Qty</th><th>Estimated (Rs.)</th><th>Labour (Rs.)</th>")
                    .append("<th>Damage Observed</th></tr></thead><tbody>");
            int index = 1;
            for (JsonNode item : items) {
                body.append("<tr><td class='num'>").append(index++).append("</td>")
                        .append("<td>").append(escape(jsonText(item, "batchSerial"))).append("</td>")
                        .append("<td>").append(escape(jsonText(item, "productName"))).append("</td>")
                        .append("<td>").append(escape(jsonText(item, "packingType"))).append("</td>")
                        .append("<td class='num'>").append(escape(jsonText(item, "qtyDispatch"))).append("</td>")
                        .append("<td class='num'>").append(escape(jsonText(item, "qtyReceived"))).append("</td>")
                        .append("<td class='num'>").append(escape(jsonText(item, "short"))).append("</td>")
                        .append("<td>").append(escape(jsonText(item, "natureOfLoss"))).append("</td></tr>");
            }
            body.append("</tbody></table>");
        }
        return section("FSR", "Fire Survey Report (On Site)", body.toString(), data);
    }

    public String coverPage(FireReportData data) {
        StringBuilder body = new StringBuilder();
        body.append("<div style='text-align:center;margin-top:24mm'>");
        body.append("<div style='font-size:15pt;font-weight:700;letter-spacing:1px;color:#0a2a5a'>")
                .append(escape(letterhead.companyName(data.getCompany()))).append("</div>");
        body.append("<div style='font-size:9pt;color:#555;margin-top:2mm'>")
                .append(escape(letterhead.companySubtitle())).append("</div>");
        body.append("<div style='margin:28mm auto 8mm;border-top:1.5pt solid #600909;border-bottom:1.5pt solid #600909;padding:8mm 4mm'>")
                .append("<div style='font-size:22pt;font-weight:700;color:#0a2a5a'>MISCELLANEOUS (FIRE) SURVEY REPORT</div>")
                .append("<div style='font-size:10pt;color:#444;margin-top:4mm'>Survey &amp; Loss Assessment Report</div>")
                .append("</div>");
        body.append("</div>");
        Map<String, String> pairs = new LinkedHashMap<>();
        pairs.put("Reference No.", ref(data));
        pairs.put("Claim No.", claim(data));
        pairs.put("Policy No.", policyNo(data));
        pairs.put("Insurer", insurer(data));
        pairs.put("Insured", insured(data));
        pairs.put("Asset / Risk", data.getIntimation() != null ? value(data.getIntimation().getAssetDetail()) : "");
        pairs.put("Date of Loss", date(lossDate(data)));
        pairs.put("Place of Loss", place(data));
        pairs.put("Surveyor", data.getSurveyorName());
        pairs.put("Report Date", data.getReportDate());
        body.append(kvTable(pairs));
        body.append("<div class='signature'>").append(signatureBlock(data)).append("</div>");
        return "<div class='section'>" + compactLetterhead(data) + body + "</div>";
    }

    public String checklist(FireReportData data) {
        JsonNode annexure = data.getAnnexure();
        StringBuilder body = new StringBuilder();
        body.append("<h3>Fire-Claim Checklist</h3>");
        Map<String, String> info = new LinkedHashMap<>();
        info.put("Insured Name", annexure != null ? jsonText(annexure, "insuredName") : "");
        info.put("Address", annexure != null ? jsonText(annexure, "address") : "");
        info.put("Contact No.", annexure != null ? jsonText(annexure, "contactNo") : "");
        info.put("Date & Time of Loss", annexure != null ? jsonText(annexure, "dateTimeOfLoss") : "");
        info.put("Investigator", annexure != null ? jsonText(annexure, "investigator") : "");
        body.append(kvTable(info));
        JsonNode rows = annexure != null && annexure.has("rows") ? annexure.get("rows") : null;
        if (rows != null && rows.isArray() && rows.size() > 0) {
            body.append("<table><thead><tr><th style='width:8%'>Sr.</th><th>Document</th>")
                    .append("<th>Document (Hindi)</th><th style='width:14%'>State</th></tr></thead><tbody>");
            int index = 1;
            for (JsonNode row : rows) {
                int state = row.has("state") ? row.get("state").asInt(0) : 0;
                String mark = state == 1 ? "&#10003; Tick" : (state == 2 ? "&#10007; Cross" : "Blank");
                body.append("<tr><td class='num'>").append(index++).append("</td>")
                        .append("<td>").append(escape(jsonText(row, "english"))).append("</td>")
                        .append("<td>").append(escape(jsonText(row, "hindi"))).append("</td>")
                        .append("<td class='num'>").append(mark).append("</td></tr>");
            }
            body.append("</tbody></table>");
        } else {
            body.append("<p class='note'>No Fire checklist rows have been saved for this case.</p>");
        }
        String office = annexure != null ? jsonText(annexure, "officeContent") : "";
        if (!hasText(office) && annexure != null) office = jsonText(annexure, "officeUse");
        if (hasText(office)) {
            body.append("<h3>For Office Use Only</h3><div class='rich'>")
                    .append(nullSafeHtml(office)).append("</div>");
        }
        return section("9C", "Annexure C - Fire Claim Checklist", body.toString(), data);
    }

    public String annexurePhotos(FireReportData data) {
        StringBuilder body = new StringBuilder();
        body.append("<h3>Annexure A &mdash; Photographs</h3>");
        if (data.getPhotoDataUris().isEmpty()) {
            return "";
        } else {
            body.append("<div class='photo-grid'>");
            for (int i = 0; i < data.getPhotoDataUris().size(); i++) {
                body.append("<div class='photo-card'><img src='").append(data.getPhotoDataUris().get(i))
                        .append("'/><div class='cap'>")
                        .append(escape(i < data.getPhotoCaptions().size()
                                ? data.getPhotoCaptions().get(i) : "Photograph " + (i + 1)))
                        .append("</div></div>");
            }
            body.append("</div>");
        }
        return section("9A", "Annexure A - Photographs", body.toString(), data);
    }

    public String annexureDocuments(FireReportData data) {
        StringBuilder body = new StringBuilder();
        body.append("<h3>Annexure B &mdash; Documents Verified</h3>");
        JsonNode docs = data.getAnnexure();
        if (docs != null && docs.has("documents") && docs.get("documents").isArray() && docs.get("documents").size() > 0) {
            body.append("<table><thead><tr><th style='width:58%'>Document</th><th style='width:18%'>Status</th><th>Remarks</th></tr></thead><tbody>");
            for (JsonNode doc : docs.get("documents")) {
                body.append("<tr><td>").append(escape(text(doc, "name"))).append("</td><td>")
                        .append(escape(text(doc, "status"))).append("</td><td>")
                        .append(escape(text(doc, "remarks"))).append("</td></tr>");
            }
            body.append("</tbody></table>");
        } else if (!data.getLor().isEmpty()) {
            body.append("<table><thead><tr><th>Sr.</th><th>Document</th><th>Status</th></tr></thead><tbody>");
            for (FireAboutLossLor lor : data.getLor()) {
                body.append("<tr><td class='num'>").append(intValue(lor.getSerialNumberLeft())).append("</td><td>")
                        .append(nullSafeHtml(lor.getRequirementLeftHtml()))
                        .append("</td><td>Verified / Received</td></tr>");
                body.append("<tr><td class='num'>").append(intValue(lor.getSerialNumberRight())).append("</td><td>")
                        .append(nullSafeHtml(lor.getRequirementRightHtml()))
                        .append("</td><td>Verified / Received</td></tr>");
            }
            body.append("</tbody></table>");
        } else {
            body.append("<p class='note'>No document checklist was saved for this case.</p>");
        }
        return section("9B", "Annexure B - Documents", body.toString(), data);
    }

    public String certificate(FireReportData data) {
        StringBuilder body = new StringBuilder();
        body.append("<h3>Annexure E &mdash; Surveyor's Certificate</h3>");
        body.append("<p>I, ").append(escape(data.getSurveyorName()))
                .append(", a licensed insurance surveyor and loss assessor (License No. ")
                .append(escape(data.getSurveyorLicense()))
                .append("), hereby certify that I have personally inspected the loss, verified the policy and claim documents, "
                        + "and assessed the loss as recorded in this report. The facts stated herein are true to the best of my "
                        + "knowledge, information and belief.</p>");
        body.append("<div class='signature'>").append(signatureBlock(data)).append("</div>");
        return section("9E", "Annexure E - Certificate", body.toString(), data);
    }

    public String section(String number, String title, String bodyHtml, FireReportData data) {
        StringBuilder html = new StringBuilder();
        html.append("<div class='section'>");
        html.append(compactLetterhead(data));
        html.append("<h2>").append(escape(number)).append(". ").append(escape(title)).append("</h2>");
        html.append(bodyHtml);
        html.append("</div>");
        return html.toString();
    }

    // ───────────────────────── helpers ─────────────────────────

    public String fullLetterhead(CompanyRegistered company, String qr, String logo) {
        String logoHtml = logo != null && !logo.isBlank()
                ? "<img style='height:24mm;max-width:44mm;object-fit:contain;margin-right:6mm' src='" + logo + "'/>"
                : "";
        return "<div class='full-letterhead'><div class='lh-flex'>" + logoHtml + "<div style='flex:1'>"
                + "<div class='lh-name'>" + escape(letterhead.companyName(company)) + "</div>"
                + "<div class='lh-sub'>" + escape(letterhead.companySubtitle()) + "</div>"
                + "<div class='lh-services'>" + escape(letterhead.services()) + "</div>"
                + "<div class='lh-small'>" + escape(letterhead.licenseLine(company)) + "</div>"
                + "<div class='lh-small'>" + escape(letterhead.addressLine(company)) + "</div>"
                + "<div class='lh-small'>Mobile: " + escape(letterhead.phoneLine(company))
                + " &nbsp;|&nbsp; Email: " + escape(letterhead.emailLine(company)) + "</div>"
                + "</div><div><img class='lh-qr' src='" + qr + "'/></div></div></div>";
    }

    private String compactLetterhead(FireReportData data) {
        CompanyRegistered company = data.getCompany();
        String qr = data.getQrDataUri() != null ? data.getQrDataUri() : letterhead.qrDataUri(ref(data), claim(data));
        return "<div class='compact-letterhead'><div><div class='name'>"
                + escape(letterhead.companyName(company)) + "</div><div class='sub'>"
                + escape(letterhead.companySubtitle()) + "</div><div class='tiny'>"
                + escape(letterhead.services()) + "</div><div class='tiny'>"
                + escape(letterhead.licenseLine(company)) + "</div><div class='tiny'>"
                + escape(letterhead.addressLine(company)) + "</div><div class='tiny'>Mobile: "
                + escape(letterhead.phoneLine(company)) + " | " + escape(letterhead.emailLine(company))
                + "</div></div><div><img class='compact-qr' src='" + qr + "'/></div></div>";
    }

    private String signatureBlock(FireReportData data) {
        StringBuilder html = new StringBuilder();
        if (data.getSignatureDataUri() != null && !data.getSignatureDataUri().isBlank()) {
            html.append("<img src='").append(data.getSignatureDataUri()).append("'/>");
        } else {
            html.append("<div style='height:4mm'></div>");
        }
        html.append("<div class='sig-line'><strong>").append(escape(data.getSurveyorName()))
                .append("</strong><br/>").append(escape(data.getSurveyorLicense()))
                .append("<br/>").append(escape(letterhead.companyName(data.getCompany())))
                .append("<br/>").append(escape(value(place(data)))).append(" | ")
                .append(escape(data.getReportDate())).append("</div>");
        return html.toString();
    }

    private String assessmentSummaryTable(FireAssessment a) {
        if (a == null) {
            return "<p class='note'>Assessment not available.</p>";
        }
        StringBuilder html = new StringBuilder();
        html.append("<table><tbody>");
        html.append(moneyRow("Gross assessed loss", a.getTotalGrossLoss() != null ? a.getTotalGrossLoss() : a.getGrossLossBuilding()));
        html.append(moneyRow("Less: depreciation", a.getTotalDepreciation()));
        html.append(moneyRow("Less: salvage", a.getTotalSalvage()));
        html.append(moneyRow("Add: admissible additions", sum(a.getProfessionalFees(), a.getDebrisRemoval(),
                a.getTemporaryRepairs(), a.getOtherAdditions())));
        html.append(moneyRow("Less: policy excess / deductible", a.getPolicyExcess()));
        html.append(moneyRow("Less: average clause / underinsurance", a.getAverageClauseDeduction()));
        html.append(moneyRow("Less: other deductions", a.getOtherDeductions()));
        html.append("<tr><th>Net assessed loss</th><th class='num'>").append(money(a.getNetAssessment()))
                .append("</th></tr>");
        html.append("</tbody></table>");
        return html.toString();
    }

    private String moneyRow(String label, Double value) {
        return "<tr><td>" + escape(label) + "</td><td class='num'>" + money(value) + "</td></tr>";
    }

    private String assessmentLineTable(FireReportData data) {
        FireAssessment assessment = data.getAssessment();
        JsonNode rows = null;
        for (var sheet : data.getAssessmentSheets()) {
            if ("loss-summary".equals(sheet.getTabName()) && sheet.getTabData() != null) {
                rows = sheet.getTabData().get("rows");
                break;
            }
        }
        StringBuilder html = new StringBuilder();
        html.append("<table><thead><tr><th style='width:46%'>Description</th><th class='num'>Gross</th>"
                + "<th class='num'>Depreciation</th><th class='num'>Salvage</th><th class='num'>Net</th></tr></thead><tbody>");
        if (rows != null && rows.isObject() && rows.size() > 0) {
            String[][] heads = new String[][]{
                    {"building", "Building"},
                    {"plant", "Plant &amp; Machinery"},
                    {"stock", "Stock"},
                    {"contents", "Contents &amp; Others"}
            };
            for (String[] head : heads) {
                JsonNode headRows = rows.get(head[0]);
                if (headRows == null || !headRows.isArray() || headRows.size() == 0) {
                    continue;
                }
                html.append("<tr><th colspan='5'>").append(head[1]).append("</th></tr>");
                double gross = 0, depreciation = 0, salvage = 0;
                for (JsonNode row : headRows) {
                    double g = row.path("gross").asDouble(0);
                    double d = row.path("depreciation").asDouble(0);
                    double s = row.path("salvage").asDouble(0);
                    gross += g;
                    depreciation += d;
                    salvage += s;
                    html.append("<tr><td>").append(escape(row.path("description").asText(""))).append("</td><td class='num'>")
                            .append(money(g)).append("</td><td class='num'>").append(money(d))
                            .append("</td><td class='num'>").append(money(s)).append("</td><td class='num'>")
                            .append(money(g - d - s)).append("</td></tr>");
                }
                html.append("<tr class='small'><td><strong>Sub-total</strong></td><td class='num'>").append(money(gross))
                        .append("</td><td class='num'>").append(money(depreciation))
                        .append("</td><td class='num'>").append(money(salvage))
                        .append("</td><td class='num'>").append(money(gross - depreciation - salvage))
                        .append("</td></tr>");
            }
        } else {
            html.append(lossRow("Building", assessment.getGrossLossBuilding(), assessment.getDepreciationBuilding(),
                    assessment.getSalvageBuilding()));
            html.append(lossRow("Plant &amp; Machinery", assessment.getGrossLossPlant(),
                    assessment.getDepreciationPlant(), assessment.getSalvagePlant()));
            html.append(lossRow("Stock", assessment.getGrossLossStock(), null, assessment.getSalvageStock()));
            html.append(lossRow("Contents &amp; Others", assessment.getGrossLossContents(),
                    assessment.getDepreciationContents(), assessment.getSalvageContents()));
            html.append(lossRow("Others", assessment.getGrossLossOthers(), null, null));
        }
        html.append("<tr><th>Total</th><th class='num'>").append(money(assessment.getTotalGrossLoss()))
                .append("</th><th class='num'>").append(money(assessment.getTotalDepreciation()))
                .append("</th><th class='num'>").append(money(assessment.getTotalSalvage()))
                .append("</th><th class='num'>").append(money(assessment.getNetLossBeforeDeductions()))
                .append("</th></tr>");
        return html.toString();
    }

    private String lossRow(String label, Double gross, Double depreciation, Double salvage) {
        double g = gross == null ? 0 : gross;
        double dep = depreciation == null ? 0 : depreciation;
        double sal = salvage == null ? 0 : salvage;
        return "<tr><td>" + label + "</td><td class='num'>" + money(gross) + "</td><td class='num'>"
                + money(depreciation) + "</td><td class='num'>" + money(salvage) + "</td><td class='num'>"
                + money(g - dep - sal) + "</td></tr>";
    }

    private String kvTable(Map<String, String> values) {
        StringBuilder rows = new StringBuilder();
        for (Map.Entry<String, String> entry : values.entrySet()) {
            if (!hasText(entry.getValue())) {
                continue;
            }
            rows.append("<tr><td>").append(escape(entry.getKey())).append("</td><td>")
                    .append(escape(entry.getValue())).append("</td></tr>");
        }
        if (rows.length() == 0) {
            return "";
        }
        return "<table class='kv'><tbody>" + rows + "</tbody></table>";
    }

    private String row(String label, String value) {
        return "<tr><td>" + escape(label) + "</td><td>" + value + "</td></tr>";
    }

    private void appendKvSection(StringBuilder body, String heading, Map<String, String> values) {
        String table = kvTable(values);
        if (!table.isBlank()) {
            body.append("<h3>").append(heading).append("</h3>").append(table);
        }
    }
    private void appendJsonRows(StringBuilder body, JsonNode node, String prefix) {
        if (node.isObject()) {
            java.util.Iterator<Map.Entry<String, JsonNode>> fields = node.fields();
            while (fields.hasNext()) {
                Map.Entry<String, JsonNode> entry = fields.next();
                String label = prefix.isBlank() ? humanize(entry.getKey()) : prefix + " / " + humanize(entry.getKey());
                JsonNode value = entry.getValue();
                if (value.isObject() || value.isArray()) {
                    appendJsonRows(body, value, label);
                } else {
                    body.append("<tr><td>").append(escape(label)).append("</td><td>")
                            .append(escape(value.asText())).append("</td></tr>");
                }
            }
        } else if (node.isArray()) {
            int index = 1;
            for (JsonNode item : node) {
                if (item.isObject()) {
                    appendJsonRows(body, item, prefix + " #" + index);
                } else {
                    body.append("<tr><td>").append(escape(prefix)).append(" #").append(index)
                            .append("</td><td>").append(escape(item.asText())).append("</td></tr>");
                }
                index++;
            }
        } else if (!node.isNull()) {
            body.append("<tr><td>").append(escape(prefix)).append("</td><td>")
                    .append(escape(node.asText())).append("</td></tr>");
        }
    }

    private Map<String, String> linkMap(String... pairs) {
        Map<String, String> map = new LinkedHashMap<>();
        for (int i = 0; i + 1 < pairs.length; i += 2) {
            map.put(pairs[i], value(pairs[i + 1]));
        }
        return map;
    }

    private String answer(FireReportData data, String fieldId) {
        Object value = data.getAnswers().get(fieldId);
        return value == null ? "" : String.valueOf(value);
    }

    private String jsonSummary(JsonNode node) {
        if (node.isArray()) {
            StringBuilder sb = new StringBuilder();
            for (JsonNode item : node) {
                if (sb.length() > 0) sb.append("; ");
                if (item.isObject()) {
                    List<String> parts = new ArrayList<>();
                    item.fields().forEachRemaining(entry -> {
                        if (!entry.getValue().asText().isBlank()) {
                            parts.add(entry.getValue().asText());
                        }
                    });
                    sb.append(String.join(" / ", parts));
                } else {
                    sb.append(item.asText());
                }
            }
            return sb.toString();
        }
        return node.asText();
    }

    private String text(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) return "";
        return node.get(field).asText();
    }

    private String humanize(String key) {
        if (key == null) return "";
        String spaced = key.replaceAll("([a-z])([A-Z])", "$1 $2").replace('_', ' ');
        return spaced.substring(0, 1).toUpperCase() + spaced.substring(1);
    }

    private String insurer(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getDeputingOffice())) {
            return data.getAboutClaim().getDeputingOffice();
        }
        if (data.getIntimation() != null) {
            return value(data.getIntimation().getInsurerName());
        }
        return "";
    }

    private String insured(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getPolicyHolder())) {
            return data.getAboutClaim().getPolicyHolder();
        }
        if (data.getAboutPolicy() != null && hasText(data.getAboutPolicy().getInsuredName())) {
            return data.getAboutPolicy().getInsuredName();
        }
        if (data.getIntimation() != null) {
            return value(data.getIntimation().getInsuredName());
        }
        return "";
    }

    private String policyNo(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getPolicyNo())) {
            return data.getAboutClaim().getPolicyNo();
        }
        if (data.getAboutPolicy() != null && hasText(data.getAboutPolicy().getPolicyNumber())) {
            return data.getAboutPolicy().getPolicyNumber();
        }
        return data.getIntimation() != null ? value(data.getIntimation().getPolicyNo()) : "";
    }

    private String claim(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getClaimNo())) {
            return data.getAboutClaim().getClaimNo();
        }
        return data.getIntimation() != null ? value(data.getIntimation().getClaimNo()) : "";
    }

    private String ref(FireReportData data) {
        if (data.getFireCase() != null) return value(data.getFireCase().getReferenceNo());
        return data.getIntimation() != null ? value(data.getIntimation().getReferenceNo()) : "";
    }

    private String peril(FireReportData data) {
        FireCase fireCase = data.getFireCase();
        if (fireCase != null) {
            if (hasText(fireCase.getPrimaryPeril())) {
                return fireCase.getPrimaryPeril()
                        + (hasText(fireCase.getSecondaryPeril()) ? " / " + fireCase.getSecondaryPeril() : "");
            }
            return value(fireCase.getPerilDeclared());
        }
        return "";
    }

    private String place(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getPlaceOfLoss())) {
            return data.getAboutClaim().getPlaceOfLoss();
        }
        if (data.getAboutPolicy() != null && hasText(data.getAboutPolicy().getPropertyAddress())) {
            return data.getAboutPolicy().getPropertyAddress();
        }
        return data.getIntimation() != null ? value(data.getIntimation().getPlaceOfLoss()) : "";
    }

    private String deputingAddress(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getDeputingOfficeAddress())) {
            return data.getAboutClaim().getDeputingOfficeAddress();
        }
        if (data.getIntimation() != null && hasText(data.getIntimation().getDeputingAddress())) {
            return data.getIntimation().getDeputingAddress();
        }
        return "Claims Department";
    }

    private String surveyDates(FireReportData data) {
        if (data.getAboutClaim() != null && hasText(data.getAboutClaim().getSurveyConducted())) {
            return data.getAboutClaim().getSurveyConducted();
        }
        if (data.getIntimation() != null) {
            return date(data.getIntimation().getDateOfSurvey());
        }
        return data.getReportDate();
    }

    private String conclusionCause(FireReportData data) {
        if (data.getConclusion() != null && hasText(data.getConclusion().getCauseOfLoss())) {
            return data.getConclusion().getCauseOfLoss();
        }
        return "To be confirmed on the basis of the field survey and documents verified.";
    }

    private String conclusionLiability(FireReportData data) {
        if (data.getConclusion() != null && hasText(data.getConclusion().getLiabilityOpinion())) {
            String reasons = hasText(data.getConclusion().getLiabilityReasons())
                    ? " " + data.getConclusion().getLiabilityReasons() : "";
            return "Coverage opinion: " + data.getConclusion().getLiabilityOpinion() + "." + reasons;
        }
        return "Coverage opinion is recorded in the conclusion section.";
    }

    private String salvageNote(FireReportData data) {
        if (data.getConclusion() != null && hasText(data.getConclusion().getSalvageRecommendation())) {
            return data.getConclusion().getSalvageRecommendation();
        }
        return "Salvage has been considered in the assessment where applicable.";
    }

    private String subrogationNote(FireReportData data) {
        if (data.getConclusion() != null && hasText(data.getConclusion().getSubrogation())) {
            return data.getConclusion().getSubrogation();
        }
        return "Subrogation / recovery potential is not applicable on the basis of the available evidence.";
    }

    private String recommendationNote(FireReportData data) {
        if (data.getConclusion() != null && hasText(data.getConclusion().getRecommendations())) {
            return data.getConclusion().getRecommendations();
        }
        return "The claim may be settled as per the assessed loss, subject to the policy terms and submission of the pending documents.";
    }

    private String date(Date date) {
        if (date == null) return "";
        return new SimpleDateFormat("dd/MM/yyyy", Locale.ENGLISH).format(date);
    }

    public String date(java.sql.Timestamp timestamp) {
        return timestamp == null ? "" : date((Date) timestamp);
    }

    private String money(Double value) {
        if (value == null) return "";
        NumberFormat format = NumberFormat.getNumberInstance(new Locale("en", "IN"));
        format.setMinimumFractionDigits(2);
        format.setMaximumFractionDigits(2);
        return "\u20B9 " + format.format(value);
    }

    private String money(BigDecimal value) {
        return value == null ? "" : money(value.doubleValue());
    }

    private String intValue(Integer value) {
        return value == null ? "" : String.valueOf(value);
    }

    private double sum(Double... values) {
        double total = 0;
        for (Double value : values) {
            total += value == null ? 0 : value;
        }
        return total;
    }

    private double diff(Double claimed, Double assessed) {
        return (claimed == null ? 0 : claimed) - (assessed == null ? 0 : assessed);
    }

    private String tick(Boolean value) {
        if (value == null) return "";
        return value ? "Verified" : "Not verified";
    }

    private String value(String value) {
        return value == null ? "" : value;
    }

    private String value(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String escape(String value) {
        if (value == null) return "";
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private java.sql.Timestamp lossDate(FireReportData data) {
        if (data.getFireCase() != null && data.getFireCase().getDateOfLoss() != null) {
            return data.getFireCase().getDateOfLoss();
        }
        return data.getIntimation() != null ? data.getIntimation().getDateOfLoss() : null;
    }

    private java.sql.Timestamp intimationDate(FireReportData data) {
        if (data.getFireCase() != null && data.getFireCase().getDateOfIntimation() != null) {
            return data.getFireCase().getDateOfIntimation();
        }
        return data.getIntimation() != null ? data.getIntimation().getDateOfIntimation() : null;
    }

    private java.math.BigDecimal sumInsured(FireReportData data) {
        if (data.getFireCase() != null && data.getFireCase().getSumInsured() != null) {
            return data.getFireCase().getSumInsured();
        }
        return data.getIntimation() != null ? data.getIntimation().getEstimatedAmount() : null;
    }
    private String replacePlaceholders(String html, FireReportData data) {
        if (html == null || html.isBlank()) {
            return html;
        }
        FireCase fireCase = data.getFireCase();
        String result = html;
        result = result.replace("{{insuredName}}", insured(data));
        result = result.replace("{{policyNo}}", policyNo(data));
        result = result.replace("{{claimNo}}", claim(data));
        result = result.replace("{{insurerName}}", insurer(data));
        result = result.replace("{{placeOfLoss}}", place(data));
        result = result.replace("{{sumInsured}}", money(sumInsured(data)).replace("\u20B9 ", "").replace("INR ", ""));
        result = result.replace("{{peril}}", peril(data));
        result = result.replace("{{policyForm}}", value(fireCase != null ? fireCase.getPolicyForm() : null));
        result = result.replace("{{dateOfLoss}}", date(lossDate(data)));
        result = result.replace("{{dateOfIntimation}}", date(intimationDate(data)));
        result = result.replace("{{surveyDate}}", surveyDates(data));
        result = result.replace("{{occupancy}}", value(fireCase != null ? fireCase.getOccupancy() : null));
        return result;
    }

    private String nullSafeHtml(String html) {
        return html == null ? "" : html;
    }
}






















