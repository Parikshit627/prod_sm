import React, { forwardRef, useImperativeHandle, useMemo, useState } from "react";
import { firePreliminaryService } from "../services/fire-preliminary-service";

export interface FireAboutPolicyPageRef {
  getFormData: () => any;
}

interface FireAboutPolicyPageProps {
  fieldData?: Record<string, any>;
  onFieldChange?: (key: string, value: string) => void;
  readOnly?: boolean;
  uuid?: string;
  referenceNo?: string;
  refreshTrigger?: number;
  intimationGenId?: number;
  tagNo?: string;
  currentFocusedElement?: string;
  onFocus?: (key: string) => void;
  onFormatUpdate?: (state: any) => void;
}

const FIELD_LABELS: Record<string, string> = {
  "policy-number": "Policy number",
  "active-status": "Policy active status",
  "close-proximity": "Close proximity",
  "vb-64": "VB-64 / 64VB compliance",
  "insurer-name": "Insurer name",
  "insurer-address": "Insurer address",
  "insured-name-policy": "Insured name",
  "insured-address-policy": "Insured address",
  "type-of-policy": "Type of policy",
  "location-in-policy": "Location in policy",
  "type-of-policy-g": "Type of policy (G)",
  "any-other-policy": "Any other policy",
  "asset-in-proposal": "Asset in proposal",
  identification: "Identification",
  "additional-description": "Additional description",
  "total-sum-insured": "Total sum insured",
  "relevant-si-asset": "Relevant sum insured",
  "under-insurance": "Underinsurance / average clause",
  "policy-coverage": "Policy coverage",
  "express-clause": "Express clause",
  "excess-clause": "Excess clause",
  "property-address": "Property address",
  "north-description": "North",
  "south-description": "South",
  "east-description": "East",
  "west-description": "West",
};

const FIRE_COVERS = [
  "Fire",
  "Lightning",
  "Explosion / Implosion",
  "Aircraft Damage",
  "RSMD",
  "STFI",
  "Impact Damage",
  "Subsidence & Landslide",
  "Water Tank Bursting",
  "Missile Testing",
  "Sprinkler Leakage",
  "Bush Fire",
  "Earthquake",
  "Theft within 7 days",
  "Terrorism",
  "Add-ons",
];

const CHECKBOX_DEFS: Array<{ key: string; label: string; group: "ip" | "sm" | "cc"; prop: string }> = [
  { key: "A_insurerName", label: "Insurer name verified", group: "ip", prop: "CheckInsurerName" },
  { key: "B_insurerAddress", label: "Insurer address verified", group: "ip", prop: "CheckInsurerAddress" },
  { key: "C_insuredName", label: "Insured name verified", group: "ip", prop: "CheckInsuredName" },
  { key: "D_insuredAddress", label: "Insured address verified", group: "ip", prop: "CheckInsuredAddress" },
  { key: "E_typeOfPolicy", label: "Type of policy verified", group: "ip", prop: "CheckTypeOfPolicy" },
  { key: "F_locationInPolicy", label: "Location in policy verified", group: "ip", prop: "CheckLocationInPolicy" },
  { key: "G_typeOfPolicyG", label: "Type G policy verified", group: "ip", prop: "CheckTypeOfPolicyG" },
  { key: "H_anyOtherPolicy", label: "Other policy verified", group: "ip", prop: "CheckAnyOtherPolicy" },
  { key: "2_1A_assetInProposal", label: "Asset in proposal verified", group: "sm", prop: "CheckAssetInProposal" },
  { key: "2_1B_identification", label: "Identification verified", group: "sm", prop: "CheckIdentification" },
  { key: "2_1C_additionalDescription", label: "Additional description verified", group: "sm", prop: "CheckAdditionalDescription" },
  { key: "2_1D_totalSumInsured", label: "Total sum insured verified", group: "sm", prop: "CheckTotalSumInsured" },
  { key: "2_1E_relevantSiAsset", label: "Relevant sum insured verified", group: "sm", prop: "CheckRelevantSiAsset" },
  { key: "2_1F_underInsurance", label: "Underinsurance verified", group: "sm", prop: "CheckUnderInsurance" },
  { key: "2_2A_policyCoverage", label: "Policy coverage verified", group: "cc", prop: "CheckPolicyCoverage" },
  { key: "2_2B_expressClause", label: "Express clause verified", group: "cc", prop: "CheckExpressClause" },
  { key: "2_2C_excessClause", label: "Excess clause verified", group: "cc", prop: "CheckExcessClause" },
];

export const FireAboutPolicyPage = forwardRef<FireAboutPolicyPageRef, FireAboutPolicyPageProps>(
  ({ fieldData = {}, onFieldChange, readOnly, intimationGenId }, ref) => {
    const data = fieldData || {};
    const [checks, setChecks] = React.useState<Record<string, boolean>>({});
    const covers = useMemo(
      () => String(data["policy-coverage"] || "").split(/\s*[,;]\s*/).filter(Boolean),
      [data["policy-coverage"]],
    );

    React.useEffect(() => {
      if (!intimationGenId) return;
      firePreliminaryService
        .getAboutPolicy(Number(intimationGenId))
        .then((response) => {
          const payload = (response as any)?.data?.data;
          if (!payload) return;
          const maps = [
            payload.insurancePolicyParticularsCheckboxes,
            payload.subjectMatterCheckboxes,
            payload.coverageCheckboxes,
          ].filter(Boolean);
          const next: Record<string, boolean> = {};
          maps.forEach((map: Record<string, string>) => {
            Object.entries(map).forEach(([key, value]) => {
              if (value) next[key] = value === "tick";
            });
          });
          setChecks(next);
        })
        .catch(() => undefined);
    }, [intimationGenId]);

    const set = (key: string, value: string) => {
      onFieldChange?.(key, value);
    };

    const toggleCover = (cover: string) => {
      if (readOnly) return;
      const next = covers.includes(cover) ? covers.filter((item) => item !== cover) : [...covers, cover];
      set("policy-coverage", next.join(", "));
    };

    const toggleCheck = (key: string) => {
      if (readOnly) return;
      setChecks((current) => ({ ...current, [key]: !current[key] }));
    };

    useImperativeHandle(ref, () => ({
      getFormData: () => ({
        data: {
          headerSection: {
            policyNumber: data["policy-number"] || "",
            activeStatus: data["active-status"] || "tocheck",
            closeProximity: data["close-proximity"] || "tocheck",
            vb64: data["vb-64"] || "tocheck",
          },
          insurancePolicyParticulars: {
            insurerName: data["insurer-name"] || "",
            insurerAddress: data["insurer-address"] || "",
            insuredNamePolicy: data["insured-name-policy"] || "",
            insuredAddressPolicy: data["insured-address-policy"] || "",
            typeOfPolicy: data["type-of-policy"] || "",
            locationInPolicy: data["location-in-policy"] || "",
            typeOfPolicyG: data["type-of-policy-g"] || "",
            anyOtherPolicy: data["any-other-policy"] || "",
          },
          subjectMatterDetails: {
            assetInProposal: data["asset-in-proposal"] || "",
            identification: data["identification"] || "",
            additionalDescription: data["additional-description"] || "",
            totalSumInsured: data["total-sum-insured"] || "",
            relevantSiAsset: data["relevant-si-asset"] || "",
            underInsurance: data["under-insurance"] || "",
          },
          coverageAndClauses: {
            policyCoverage: data["policy-coverage"] || "",
            expressClause: data["express-clause"] || "",
            excessClause: data["excess-clause"] || "",
          },
          locationOfProperty: {
            latitude: data["latitude"] || "",
            longitude: data["longitude"] || "",
            propertyAddress: data["property-address"] || "",
            northDescription: data["north-description"] || "",
            southDescription: data["south-description"] || "",
            eastDescription: data["east-description"] || "",
            westDescription: data["west-description"] || "",
          },
          insurancePolicyParticularsCheckboxes: buildCheckMap("ip"),
          subjectMatterCheckboxes: buildCheckMap("sm"),
          coverageCheckboxes: buildCheckMap("cc"),
        },
        metadata: {
          formVersion: "fire-v1",
          totalCheckboxes: CHECKBOX_DEFS.length,
        },
      }),
    }));

    const buildCheckMap = (group: "ip" | "sm" | "cc") => {
      const map: Record<string, string> = {};
      CHECKBOX_DEFS.filter((item) => item.group === group).forEach((item) => {
        map[item.key] = checks[item.key] ? "tick" : "";
      });
      return map;
    };

    const textField = (key: string, type: "text" | "textarea" = "text", rows = 2) => {
      const value = data[key] ?? "";
      return type === "textarea" ? (
        <textarea
          rows={rows}
          value={value}
          readOnly={readOnly}
          onChange={(event) => set(key, event.target.value)}
          className="w-full rounded border border-slate-300 bg-white p-1.5 text-[12px]"
        />
      ) : (
        <input
          value={value}
          readOnly={readOnly}
          onChange={(event) => set(key, event.target.value)}
          className="w-full rounded border border-slate-300 bg-white p-1.5 text-[12px]"
        />
      );
    };

    const row = (key: string, type: "text" | "textarea" = "text", rows = 2) => (
      <div className="grid grid-cols-[200px_1fr] items-start gap-2 border-b border-slate-100 py-1">
        <div className="pt-1 text-[12px] font-semibold text-slate-600">{FIELD_LABELS[key] || key}</div>
        <div>{textField(key, type, rows)}</div>
      </div>
    );

    const yesNoRow = (key: string) => (
      <div className="grid grid-cols-[200px_1fr] items-center gap-2 border-b border-slate-100 py-1">
        <div className="text-[12px] font-semibold text-slate-600">{FIELD_LABELS[key] || key}</div>
        <select
          value={data[key] || "tocheck"}
          disabled={readOnly}
          onChange={(event) => set(key, event.target.value)}
          className="w-56 rounded border border-slate-300 bg-white p-1.5 text-[12px]"
        >
          <option value="tocheck">To check</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
          <option value="na">Not applicable</option>
        </select>
      </div>
    );

    return (
      <div className="mx-auto w-[210mm] bg-white p-6 shadow-sm">
        <div className="mb-4 border-b-2 border-[#7a2331] pb-2">
          <h2 className="text-lg font-bold text-[#7a2331]">Fire Policy Verification</h2>
          <p className="text-xs text-slate-500">
            Verify the policy particulars, sum insured, coverage and location against the policy document.
          </p>
        </div>

        <section className="mb-4">
          <h3 className="mb-2 bg-slate-100 px-2 py-1 text-[13px] font-bold text-slate-800">1. Policy Particulars</h3>
          {row("policy-number")}
          {yesNoRow("active-status")}
          {yesNoRow("close-proximity")}
          {yesNoRow("vb-64")}
        </section>

        <section className="mb-4">
          <h3 className="mb-2 bg-slate-100 px-2 py-1 text-[13px] font-bold text-slate-800">2. Insurer &amp; Insured</h3>
          {row("insurer-name")}
          {row("insurer-address", "textarea")}
          {row("insured-name-policy")}
          {row("insured-address-policy", "textarea")}
          {row("type-of-policy")}
          {row("location-in-policy", "textarea")}
          {row("type-of-policy-g")}
          {row("any-other-policy", "textarea")}
        </section>

        <section className="mb-4">
          <h3 className="mb-2 bg-slate-100 px-2 py-1 text-[13px] font-bold text-slate-800">3. Subject Matter &amp; Sum Insured</h3>
          {row("asset-in-proposal", "textarea")}
          {row("identification")}
          {row("additional-description", "textarea")}
          {row("total-sum-insured")}
          {row("relevant-si-asset")}
          {row("under-insurance", "textarea")}
        </section>

        <section className="mb-4">
          <h3 className="mb-2 bg-slate-100 px-2 py-1 text-[13px] font-bold text-slate-800">4. Coverage &amp; Clauses</h3>
          <div className="mb-2 grid grid-cols-2 gap-1 rounded border border-slate-200 bg-slate-50 p-2 sm:grid-cols-3">
            {FIRE_COVERS.map((cover) => (
              <label key={cover} className="flex items-center gap-1 text-[11px] text-slate-700">
                <input
                  type="checkbox"
                  checked={covers.includes(cover)}
                  disabled={readOnly}
                  onChange={() => toggleCover(cover)}
                />
                {cover}
              </label>
            ))}
          </div>
          {row("policy-coverage", "textarea", 3)}
          {row("express-clause", "textarea", 2)}
          {row("excess-clause", "textarea", 2)}
        </section>

        <section className="mb-4">
          <h3 className="mb-2 bg-slate-100 px-2 py-1 text-[13px] font-bold text-slate-800">5. Location of Property</h3>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px] font-semibold text-slate-600">
              Latitude
              {textField("latitude")}
            </label>
            <label className="text-[11px] font-semibold text-slate-600">
              Longitude
              {textField("longitude")}
            </label>
          </div>
          {row("property-address", "textarea", 2)}
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px] font-semibold text-slate-600">North{textField("north-description")}</label>
            <label className="text-[11px] font-semibold text-slate-600">South{textField("south-description")}</label>
            <label className="text-[11px] font-semibold text-slate-600">East{textField("east-description")}</label>
            <label className="text-[11px] font-semibold text-slate-600">West{textField("west-description")}</label>
          </div>
        </section>

        <section>
          <h3 className="mb-2 bg-slate-100 px-2 py-1 text-[13px] font-bold text-slate-800">6. Verification Checklist</h3>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {CHECKBOX_DEFS.map((item) => (
              <label key={item.key} className="flex items-center gap-2 rounded border border-slate-100 px-2 py-1 text-[11px] text-slate-700">
                <input
                  type="checkbox"
                  checked={!!checks[item.key]}
                  disabled={readOnly}
                  onChange={() => toggleCheck(item.key)}
                />
                {item.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-[11px] italic text-slate-500">
            Ticks are recorded with the policy and included in the report's policy verification section.
          </p>
        </section>
      </div>
    );
  },
);

FireAboutPolicyPage.displayName = "FireAboutPolicyPage";
export default FireAboutPolicyPage;

