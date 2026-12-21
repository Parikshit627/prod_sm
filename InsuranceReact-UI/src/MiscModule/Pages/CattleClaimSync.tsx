import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { API_BASE_URL } from "../../api-constants/baseUrls";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";

const ORIENTAL_ABBREVIATION = "OIC";
const ORIENTAL_NAME = "THE ORIENTAL INSURANCE COMPANY LTD.";

interface ClaimData {
  [key: string]: any;
}

interface InsurerMaster {
  abbreviation: string;
  insurer: string;
  address?: string;
  city?: string;
  state?: string;
  gstn?: string;
  pincode?: string;
}

const toIsoTimestamp = (value?: string | null): string | null => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
};

const toAmount = (value?: string | number | null): number => {
  const amount = Number(String(value ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
};

const display = (value: any): string => {
  if (value === null || value === undefined || value === "") return "-";
  return String(value);
};

const getPolicyDetails = (policy: any) => {
  if (!policy) return {};

  return (
    policy?.fetchDetailsLists?.[0] ||
    policy?.data?.fetchDetailsLists?.[0] ||
    policy
  );
};

export function CattleClaimSync() {
  const navigate = useNavigate();
  const [insurers, setInsurers] = useState<InsurerMaster[]>([]);
  const [selectedInsurer, setSelectedInsurer] = useState<InsurerMaster | null>(
    null,
  );
  const [claimNo, setClaimNo] = useState("");
  const [claimData, setClaimData] = useState<ClaimData | null>(null);
  const [policyData, setPolicyData] = useState<any>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const [createdCase, setCreatedCase] = useState<{
    referenceNo: string;
    cattleIntimationGenId?: number;
  } | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const insurerName = selectedInsurer?.insurer || "";

  useEffect(() => {
    let cancelled = false;
    const loadInsurers = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/defineDataIntimation/getInsurerAllDetails?abbreviation=`,
        );
        const result = await response.json();
        if (cancelled || result?.httpStatus !== "OK") return;
        const list: InsurerMaster[] = Array.isArray(result.data)
          ? result.data
          : [];
        setInsurers(list);
        const oriental = list.find(
          (item) =>
            String(item.abbreviation).toUpperCase() === ORIENTAL_ABBREVIATION,
        );
        if (oriental) setSelectedInsurer(oriental);
      } catch {
        // Leave the dropdown empty; submit validates the selection.
      }
    };
    loadInsurers();
    return () => {
      cancelled = true;
    };
  }, []);

  const companyGenId = localStorage.getItem("companyGenId") || "";
  const accessBy =
    localStorage.getItem("userName") || localStorage.getItem("fullName") || "";

  const isDuplicateClaim = async (value: string): Promise<boolean> => {
    const params = new URLSearchParams({ claimNo: value.trim() });

    const response = await fetch(
      `${API_BASE_URL}/userSurveyor/checkDuplicateBasicDetailsByClaimNo?${params.toString()}`,
    );

    const result = await response.json();

    return result?.httpStatus !== "OK";
  };

  const handleClaimBlur = async () => {
    if (!claimNo.trim()) return;
    try {
      if (await isDuplicateClaim(claimNo)) {
        setError("Claim ID already exists in Survey Master.");
      }
    } catch {
      // Non-blocking; final duplicate check runs before creation.
    }
  };

  const handleSync = async () => {
    setError("");
    setCreatedCase(null);
    setClaimData(null);
    setPolicyData(null);

    if (!claimNo.trim()) {
      setError("Claim ID is required.");
      return;
    }
    if (!selectedInsurer) {
      setError("Please select an insurer.");
      return;
    }
    if (selectedInsurer.abbreviation.toUpperCase() !== ORIENTAL_ABBREVIATION) {
      setError("Only Oriental Insurance (OIC) is supported for claim sync.");
      return;
    }
    if (!companyGenId || !accessBy) {
      setError(
        "Company/user context is missing. Please reopen Cattle from SurveyMaster.",
      );
      return;
    }

    setIsSyncing(true);
    try {
      const params = new URLSearchParams({
        claimNo: claimNo.trim(),
        accessBy,
        companyGenId,
        company: selectedInsurer.abbreviation.toUpperCase(),
      });
      const response = await fetch(
        `${API_BASE_URL}/insurenceCompany/fetchCattleClaimDetails?${params.toString()}`,
      );
      const result = await response.json();

      if (!response.ok || result?.httpStatus !== "OK") {
        const backendMessage = String(result?.message || "");
        const errorText = `${response.status} ${backendMessage}`;

        let title = "Claim Sync Failed";
        let message = "Unable to fetch claim details. Please try again.";

        if (/401|unauthorized/i.test(errorText)) {
          title = "Authentication Failed";
          message =
            "Oriental Insurance authentication failed. Please verify the login and access token.";
        } else if (/403|forbidden/i.test(errorText)) {
          title = "Access Denied";
          message =
            "Oriental Insurance has denied access to this claim. Please verify the claim ID and account permissions.";
        } else if (/400|404|invalid claim|does not exist/i.test(errorText)) {
          title = "Invalid Claim ID";
          message = "The entered Claim ID is not valid or does not exist.";
        } else if (/timeout|timed out|connection refused/i.test(errorText)) {
          title = "Connection Failed";
          message =
            "Unable to connect to Oriental Insurance. Please try again later.";
        }

        setError(message);
        toast.error(title, { description: message });
        return;
      }

      const data = result?.data?.claimFetchDetail;
      const policy = result?.data?.policyFetchDetail;
      const isEmpty =
        !data ||
        Object.values(data).every(
          (value) => value === "" || value === null || value === undefined,
        );

      if (isEmpty) {
        setError("No claim details were returned for this Claim ID.");
        return;
      }

      setClaimData(data);
      setPolicyData(policy ?? null);
      toast.success(
        "Claim fetched successfully. Review the details before creating the case.",
      );
    } catch (syncError: any) {
      const message =
        syncError?.message ||
        "Unable to reach the claim service. Please try again.";
      setError(message);
      toast.error("Claim sync failed", { description: message });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConfirmCreateCase = async () => {
    if (!claimData) return;
    if (String(claimData.claimStatus || "").toUpperCase() === "C") {
      setError("This claim is closed and cannot be created.");
      return;
    }
    if (!companyGenId || !accessBy) {
      setError(
        "Company/user context is missing. Please reopen Cattle from SurveyMaster.",
      );
      return;
    }

    setIsCreating(true);
    setError("");
    try {
      if (await isDuplicateClaim(claimData.claimNumber || claimNo)) {
        setError("Claim ID already exists in Survey Master.");
        toast.error("Duplicate Claim ID", {
          description: "A Cattle case already exists for this claim.",
        });
        return;
      }
      const policyDetails = getPolicyDetails(policyData);

      const insuredAddress = [
        policyDetails.policyHolderAddrLine1,
        policyDetails.policyHolderAddrLine2,
        policyDetails.policyHolderAddrLine3,
      ]
        .filter(Boolean)
        .join(", ");

      const payload = {
        nonMotorType: "cattle",
        surveyType: "final",
        dateIntimation: toIsoTimestamp(claimData.dateOfIntimation),
        dateLoss: toIsoTimestamp(claimData.dateOfLoss),
        assetDetail: claimData.lossDescription || "",
        placeLoss: claimData.placeOfLoss || "",
        // placeLoss: "As per claim",

        policyStart: toIsoTimestamp(claimData.policyStartDate),
        policyTime: "00:00",
        policyEnd: toIsoTimestamp(claimData.policyEndDate),
        policyNo: claimData.policyNumber || "",
        claimNo: claimData.claimNumber || claimNo.trim(),
        insurer: selectedInsurer?.abbreviation || ORIENTAL_ABBREVIATION,
        insurerName: selectedInsurer?.insurer || ORIENTAL_NAME,
        deputingOffice: claimData.cpoCode || "",
        deputingOfficeName: claimData.assignedTo || "",
        deputingAddress: "",
        underwritingOffice: "",
        underwritingOfficeName: "",
        underwritingAddress: "",
        breed: claimData.breed || "",
        age: claimData.age ? String(claimData.age) : "",
        colour: claimData.colour || "",

        insuredName:
          policyDetails.policyHolderAssrName || claimData.insuredName || "",

        insuredMobile: policyDetails.policyHolderTelNumber || "",
        insuredEmail: policyDetails.policyHolderEmailId || "",
        insuredAddress: insuredAddress,

        estimatedAmount: 0,
        provisionalAmount: 0,
        branch: "",
        branchId: null,
        surveyor: "",
        surveyorRegId: null,
        surveyorMobile: "",
        surveyorEmail: "",
        backOfficer: "",
        backOfficerRegId: null,
        backOfficerMobile: "",
        backOfficerEmail: "",
        cattleCommentsModel: [
          {
            timeAdded: new Date().toLocaleTimeString(),
            comments: `Claim synced from Oriental. Claim No: ${claimData.claimNumber || claimNo}`,
            createdBy: accessBy,
          },
        ],
        metaData: {
          cattleIntimationGenId: null,
          referenceNo: null,
          createdAt: new Date().toISOString(),
          regCode: localStorage.getItem("regCode") || "PAR",
          companyGenId,
          createdBy: accessBy,
          updatedBy: null,
        },
      };

      const response = await fetch(
        `${API_BASE_URL}/cattle/saveCattelIntimationDetails`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = await response.json();

      if (!response.ok || result?.httpStatus !== "OK") {
        const message =
          result?.message ||
          "The cattle case could not be created. Please review the claim data.";
        setError(message);
        toast.error("Cattle case creation failed", { description: message });
        return;
      }

      const meta = result?.data?.metaData;
      const cattleIntimationGenId = Number(meta?.cattleIntimationGenId);

      if (!cattleIntimationGenId) {
        throw new Error(
          "Cattle Intimation ID was not returned after saving basic details.",
        );
      }

      // Save Cattle Additional + Livestock Details
      const incidentPayload = {
        additionalDetails: {
          financeBank: "",
          policyType: claimData.policyType || "",
          subjectMatter: claimData.lossDescription || "",
          endorsement: "",
          totalSumInsured: "",
          relevantSumInsured: "",
          lossRevealedDate: "",
          personAtLoss: "",
          witnessAtLoss: "",
          surveyLocation: claimData.placeOfLoss || "",
          representativeAtSurvey: "",
          firStatus: "",
          otherAuthority: "",
          purposeOfLivestock: "",
          numberOfLivestock: "",
        },

        livestockCattleDetail: {
          healthCertificateDate: "",
          healthCertificateNo: "",
          valueInHealthCertificate: "",
          treatmentByDoctor: "",
          doctorName: "",
          diseaseStartOn: "",
          treatmentDetails: "",
          postMortemHeldBy: "",
          postMortemDoctorName: "",
          dateTimeDeath: "",
          postMortemHeld: "",
          identificationTagNo: "",
          identificationTagIntact: "",
          breed: claimData.breed || "",
          age: claimData.age ? String(claimData.age) : "",
          colour: claimData.colour || "",
          horns: "",
          marks: "",
          condition: "",
          maltster: "",
          milk2MonthBefore: "",
          milkAtDeath: "",
          valuationByDoctor: "",
          marketValueAtLoss: "",
          disposalMethod: "",
          causeOfLossByDoctor: "",
        },

        metaData: {
          cattleIntimationGenId,
          createdBy: accessBy,
        },
      };

      const incidentResponse = await fetch(
        `${API_BASE_URL}/cattle/saveIncidentDetails`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(incidentPayload),
        },
      );

      const incidentResult = await incidentResponse.json();

      if (!incidentResponse.ok || incidentResult?.httpStatus !== "OK") {
        throw new Error(
          incidentResult?.message ||
            "Cattle Incident and Livestock details could not be saved.",
        );
      }

      // Both APIs saved successfully
      setCreatedCase({
        referenceNo: meta?.referenceNo || "",
        cattleIntimationGenId,
      });

      if (!meta?.referenceNo) {
        toast.warning("Case created, but no reference number was generated.", {
          description:
            "The company reference counter appears to be missing. Please contact the administrator.",
          duration: 8000,
        });
      } else {
        toast.success(
          `Cattle case and incident details created: ${meta.referenceNo}`,
        );
      }
    } catch (createError: any) {
      const message =
        createError?.message ||
        "Unable to create the cattle case. Please try again.";
      setError(message);
      toast.error("Cattle case creation failed", { description: message });
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateCase = () => {
    if (!claimData) return;

    if (String(claimData.claimStatus || "").toUpperCase() === "C") {
      setError("This claim is closed and cannot be created.");
      return;
    }

    if (!companyGenId || !accessBy) {
      setError(
        "Company/user context is missing. Please reopen Cattle from SurveyMaster.",
      );
      return;
    }

    setError("");
    setShowConfirmDialog(true);
  };

  const handleConfirmCreate = async () => {
    await handleConfirmCreateCase();
    setShowConfirmDialog(false);
  };
  const openCreatedCase = () => {
    if (!createdCase?.referenceNo) {
      navigate("/misc?type=misc");
      return;
    }
    navigate(
      `/misc/${encodeURIComponent(createdCase.referenceNo)}?cattleIntimationGenId=${createdCase.cattleIntimationGenId ?? ""}`,
    );
  };

  const claimFields = claimData
    ? [
        ["Claim Number", claimData.claimNumber],
        ["Policy Number", claimData.policyNumber],
        ["Insured Name", claimData.insuredName],
        ["Policy Type", claimData.policyType],
        ["Policy Start Date", claimData.policyStartDate],
        ["Policy End Date", claimData.policyEndDate],
        ["Date of Intimation", claimData.dateOfIntimation],
        ["Date of Loss", claimData.dateOfLoss],
        ["Claim Status", claimData.claimStatus],
        ["Loss Description", claimData.lossDescription],
        ["CPO Code", claimData.cpoCode],
        ["Assigned To", claimData.assignedTo],
      ]
    : [];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fffef7] px-4 pb-24 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#263238]">
              Cattle Insurance Company Synchronization
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Fetch an Oriental claim, review the cattle details, and create the
              Cattle case in SurveyMaster.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/misc?type=misc")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Cattle Dashboard
          </Button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="insurerAbbreviation">Insurer</Label>
              <select
                id="insurerAbbreviation"
                value={selectedInsurer?.abbreviation || ""}
                onChange={(event) => {
                  const next = insurers.find(
                    (item) => item.abbreviation === event.target.value,
                  );
                  setSelectedInsurer(next || null);
                  setError("");
                }}
                className="mt-1 flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#3f51b5]"
              >
                <option value="">Select Insurer</option>
                {insurers.map((insurer) => (
                  <option
                    key={`${insurer.abbreviation}-${insurer.insurer}`}
                    value={insurer.abbreviation}
                  >
                    {insurer.abbreviation} - {insurer.insurer}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Insurer name is filled automatically from the master. Claim sync
                currently supports OIC.
              </p>
            </div>
            <div>
              <Label htmlFor="insurerName">Insurer Name</Label>
              <Input
                id="insurerName"
                value={insurerName}
                readOnly
                placeholder="Select an insurer"
                className="mt-1 bg-slate-50"
              />
            </div>
          </div>

          <div className="mt-4 max-w-xl">
            <Label htmlFor="claimNo">Claim ID *</Label>
            <Input
              id="claimNo"
              value={claimNo}
              onChange={(event) => {
                setClaimNo(event.target.value);
                setError("");
              }}
              onBlur={handleClaimBlur}
              placeholder="Enter Claim Number"
              className="mt-1"
            />
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-5 flex justify-center">
            <Button
              type="button"
              onClick={handleSync}
              disabled={isSyncing || !claimNo.trim() || !selectedInsurer}
              className="min-w-[180px] bg-[#ff9800] px-6 text-[#333] hover:bg-[#ffb74d] disabled:bg-slate-200 disabled:text-slate-500 disabled:opacity-100"
            >
              <Search className="mr-2 h-4 w-4" />
              {isSyncing ? "Processing..." : "Submit"}
            </Button>
          </div>
        </div>

        {createdCase && (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-green-900">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="flex-1">
                <div className="font-semibold">Cattle case created</div>
                <div className="mt-1 text-sm">
                  Reference Number:{" "}
                  <strong>{createdCase.referenceNo || "Not generated"}</strong>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button type="button" onClick={openCreatedCase}>
                    Open Case
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/misc?type=misc")}
                  >
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-4 min-h-[340px] rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#263238]">
              <FileText className="h-5 w-5" />
              Fetched Claim Details
            </h2>
            {claimData && (
              <Button
                type="button"
                onClick={handleCreateCase}
                disabled={
                  isCreating ||
                  String(claimData.claimStatus || "").toUpperCase() === "C"
                }
                className="bg-[#ff9800] text-[#263238] hover:bg-[#fb8c00]"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {isCreating ? "Creating Cattle Case..." : "Create Cattle Case"}
              </Button>
            )}
          </div>

          {claimData ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {claimFields.map(([label, value]) => (
                  <div key={String(label)}>
                    <div className="mb-1 text-xs font-medium text-slate-500">
                      {label}
                    </div>
                    <div className="min-h-9 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                      {display(value)}
                    </div>
                  </div>
                ))}
              </div>

              {policyData && (
                <div className="mt-6">
                  <h3 className="mb-3 text-lg font-semibold text-[#263238]">
                    Fetched Policy Details
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      [
                        "Policy Holder Name",
                        getPolicyDetails(policyData).policyHolderAssrName,
                      ],
                      [
                        "Mobile Number",
                        getPolicyDetails(policyData).policyHolderTelNumber,
                      ],
                      [
                        "Email",
                        getPolicyDetails(policyData).policyHolderEmailId,
                      ],
                      [
                        "Address Line 1",
                        getPolicyDetails(policyData).policyHolderAddrLine1,
                      ],
                      [
                        "Address Line 2",
                        getPolicyDetails(policyData).policyHolderAddrLine2,
                      ],
                      [
                        "Address Line 3",
                        getPolicyDetails(policyData).policyHolderAddrLine3,
                      ],
                    ].map(([label, value]) => (
                      <div key={String(label)}>
                        <div className="mb-1 text-xs font-medium text-slate-500">
                          {label}
                        </div>
                        <div className="min-h-9 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                          {display(value)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {String(claimData.claimStatus || "").toUpperCase() === "C" && (
                <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  This claim is marked closed, so case creation is disabled.
                </div>
              )}
            </>
          ) : (
            <div className="flex min-h-[240px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center">
              <FileText className="mb-3 h-10 w-10 text-slate-400" />
              <p className="font-medium text-slate-700">
                Fetched claim details will appear here
              </p>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                Select the insurer, enter the Claim ID, and click Submit. The
                Oriental claim response will be displayed in this section for
                review before creating the Cattle case.
              </p>
            </div>
          )}
        </div>
      </div>
      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">
              Confirm Cattle Case Creation
            </h2>

            <p className="mt-3 text-sm text-slate-600">
              Are you sure you want to create a Cattle case for Claim ID{" "}
              <strong>{claimData?.claimNumber || claimNo}</strong>?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={isCreating}
                onClick={() => setShowConfirmDialog(false)}
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={isCreating}
                onClick={handleConfirmCreate}
                className="bg-[#ff9800] text-[#263238] hover:bg-[#fb8c00]"
              >
                {isCreating ? "Creating..." : "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
