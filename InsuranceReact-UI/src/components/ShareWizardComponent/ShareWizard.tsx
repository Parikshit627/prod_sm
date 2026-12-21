import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  X,
  Share2,
  Copy,
  Mail,
  MessageCircle,
  History,
  Send,
  ClipboardList,
  Camera,
  Eye,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { EmailDialog } from "./EmailDialog";
import { MailHistoryDialog } from "./MailHistoryDialog";
import { CameraInterface } from "./CameraInterface";
import { toast } from "sonner@2.0.3";
import { useAppSelector } from "../../store/hooks";
import { isProduction } from "../../api-constants/environment";
import { shareWizardService, EmailHistoryItem } from "../../services";
import { miscSurveyWizardService } from "../../MiscModule/services/misc-survey-wizard-service";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import TempReferenceDialog from "./TempReferenceDialog";

interface MailEntry {
  sent: boolean;
  datetime: string | null;
}

interface State {
  mails: Record<string, MailEntry>;
  checks: Record<string, boolean>;
  expenses: {
    amount: string;
    comment: string;
  };
  linkEnabled: boolean;
}

interface ShareWizardProps {
  isOpen: boolean;
  onClose: () => void;
  caseData?: {
    referenceNo?: string;
    refNo?: string;
    asset?: string;
    assetDetail?: string;
    insuranceClaimId?: number | string;
    cattleIntimationGenId?: number;
    currentStatus?: number;
    productType?: string;
    nonMotorType?: string;
    [key: string]: any;
  } | null;
}

export function ShareWizard({ isOpen, onClose, caseData }: ShareWizardProps) {
  console.log("[ShareWizard] Component rendered");
  console.log("[ShareWizard] Case data received:", caseData);

  // Detect if we're on a /misc route
  const location = useLocation();
  const isMiscRoute = location.pathname.startsWith("/misc");
  const searchParams = new URLSearchParams(location.search);

  const routeType = searchParams.get("type")?.toLowerCase();

const caseProductType = caseData?.productType?.toUpperCase();
const caseNonMotorType = caseData?.nonMotorType?.toUpperCase();

const productType: "MARINE" | "ENGINEERING" | "CATTLE" =
  routeType === "cattle" || caseProductType === "CATTLE" ||
  caseNonMotorType === "CATTLE"
    ? "CATTLE"
    : routeType === "marine" || caseProductType === "MARINE" ||
        caseNonMotorType === "MARINE"
      ? "MARINE"
      : routeType === "engineering" ||
          caseProductType === "ENGINEERING" ||
          caseNonMotorType === "LIABILITY"
        ? "ENGINEERING"
        : "MARINE";

console.log("Route Type:", routeType);
console.log("Case Product Type:", caseProductType);
console.log("Case NonMotor Type:", caseNonMotorType);
console.log("Final Product Type:", productType);
  console.log("[ShareWizard] Current route:", location.pathname);
  console.log("[ShareWizard] Is Misc route:", isMiscRoute);

  // Map case data based on route
  // For /misc routes: use refNo and assetDetail
  // For other routes: use referenceNo and asset
  const mappedCaseData =
    isMiscRoute && caseData
      ? {
          referenceNo: caseData.refNo || caseData.referenceNo || "",
          asset: caseData.assetDetail || caseData.asset || "",
          insuranceClaimId:
            caseData.cattleIntimationGenId || caseData.insuranceClaimId || "",
          ...caseData,
        }
      : caseData;

  console.log("[ShareWizard] Mapped case data:", mappedCaseData);

  // Get user login info from Redux
  const userLoginInfo = useAppSelector((state) => state.user.userLoginInfo);
  console.log("[ShareWizard] User login info from Redux:", userLoginInfo);

  const [showAutoSave, setShowAutoSave] = useState(false);
  const [surveyDateTime, setSurveyDateTime] = useState("");
  const [preReportDateTime, setPreReportDateTime] = useState("");
  const [reportSentDateTime, setReportSentDateTime] = useState("");
  const [mailPageOpen, setMailPageOpen] = useState(false);
  const [mailHistoryOpen, setMailHistoryOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [tempReferenceDialogOpen, setTempReferenceDialogOpen] = useState(false);
  const [currentMailKey, setCurrentMailKey] = useState("");
  const [currentMailLabel, setCurrentMailLabel] = useState("");
  const [emailHistory, setEmailHistory] = useState<EmailHistoryItem[]>([]);

  // Generate dynamic survey link
  const generateSurveyLink = () => {
    console.log("[ShareWizard] Generating survey link...");

    if (!mappedCaseData) {
      console.log("[ShareWizard] No case data available, using default link");
      return `${window.location.origin}/s/abc123`;
    }

    // Always stay on the current local origin (no external motosurvey/surveymaster host)
    const baseUrl = window.location.origin;

    console.log("[ShareWizard] Environment base URL:", baseUrl);
    console.log("[ShareWizard] Is Production:", isProduction());

    // Get required parameters
    const assetValue = mappedCaseData.asset || "";
    // const companyGenId = userLoginInfo?.companyGenId || '';
    const companyGenId = localStorage.getItem("companyGenId") || "";
    const referenceNo = mappedCaseData.referenceNo || "";
    const insuranceGenId = mappedCaseData.insuranceClaimId || "";

    // Use different parameter name based on route
    // For /misc routes: use assetNumber
    // For other routes: use vehicleNumber
    const assetParamName = isMiscRoute ? "assetNumber" : "vehicleNumber";

    console.log("[ShareWizard] Link parameters:");
    console.log(`  - ${assetParamName}:`, assetValue);
    console.log("  - companyGenId:", companyGenId);
    console.log("  - referenceNo:", referenceNo);
    console.log("  - insuranceGenId:", insuranceGenId);

    // Build survey link without encoding special characters
    const surveyLink = `${baseUrl}/survey?${assetParamName}=${assetValue}&companyGenId=${companyGenId}&referenceNo=${referenceNo}&insuranceGenId=${insuranceGenId}`;

    console.log("[ShareWizard] Generated survey link:", surveyLink);
    return surveyLink;
  };

  // Initialize survey link when caseData changes
  const [surveyLink, setSurveyLink] = useState(generateSurveyLink());

  // Update link when caseData changes
  useEffect(() => {
    const newLink = generateSurveyLink();
    setSurveyLink(newLink);
    console.log("[ShareWizard] Survey link updated:", newLink);
  }, [mappedCaseData, userLoginInfo]);

  // TODO: Replace with actual data from database/API
  // Expected API endpoint: GET /api/share-wizard/:assetId
  const [state, setState] = useState<State>({
    mails: {
      confirmation: { sent: false, datetime: null },
      linkSent: { sent: false, datetime: null },
      papersPending: { sent: false, datetime: null },
      preliminary: { sent: false, datetime: null },
      approval: { sent: false, datetime: null },
      consent: { sent: false, datetime: null },
      submit: { sent: false, datetime: null },
      other: { sent: false, datetime: null },
    },
    checks: {
      surveyReport: false,
      documents: false,
      photos: false,
      scrutinySheet: false,
      coverPage: false,
      feeBill: false,
    },
    expenses: {
      amount: "₹ 0.00",
      comment: "Remark: ",
    },
    linkEnabled: true,
  });

  const mailEntries: [string, string][] = [
    ["confirmation", "Confirmation Mail"],
    ["linkSent", "Link Sent Mail"],
    ["papersPending", "Papers Pending (LOR)"],
    ["preliminary", "Preliminary (ILA)"],
    ["approval", "Approval Mail"],
    ["consent", "Consent Mail"],
    ["submit", "Submit Mail"],
    ["other", "Other Mails"],
  ];

  // TODO: Implement actual auto-save to database
  // Expected API endpoint: POST /api/share-wizard/auto-save
  const autoSave = () => {
    setShowAutoSave(true);
    setTimeout(() => {
      const payload = {
        refNo: "SM0023/TISLA/2025-26/1",
        assetNo: "UP-15DR-6934",
        linkText: surveyLink,
        linkEnabled: state.linkEnabled,
        surveyDateTime,
        mails: state.mails,
        checks: state.checks,
        preReportDateTime,
        reportSentDateTime,
        expenses: state.expenses,
      };
      // TODO: Send to database/API endpoint
      console.log("[ShareWizard AUTO-SAVE]", payload);
      setTimeout(() => setShowAutoSave(false), 2000);
    }, 1000);
  };

  const toggleLink = () => {
    setState((prev) => ({ ...prev, linkEnabled: !prev.linkEnabled }));
    autoSave();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(surveyLink);
      toast.success("Link copied to clipboard!");
    } catch (e) {
      toast.error("Failed to copy link");
    }
  };

  // TODO: Integrate with actual email client/service
  const emailLink = () => {
    window.location.href = `mailto:?subject=Survey%20Link&body=${encodeURIComponent(surveyLink)}`;
  };

  // TODO: Integrate with WhatsApp Business API
  const whatsappLink = () => {
    const message = encodeURIComponent(`Survey Link: ${surveyLink}`);
    window.open(`https://wa.me/?text=${message}`, "_blank");
  };

  // TODO: Integrate with SMS gateway API
  const messageLink = () => {
    toast.info("SMS integration: " + surveyLink);
  };

  const openMailPage = (key: string, label: string) => {
    setCurrentMailKey(key);
    setCurrentMailLabel(label);
    setMailPageOpen(true);
  };

  const openMailHistory = (key: string, label: string) => {
    setCurrentMailKey(key);
    setCurrentMailLabel(label);
    setMailHistoryOpen(true);
  };

  // TODO: Update database when mail is sent
  // Expected API endpoint: POST /api/mails/send
  const handleMailSent = (timestamp: string) => {
    setState((prev) => ({
      ...prev,
      mails: {
        ...prev.mails,
        [currentMailKey]: { sent: true, datetime: timestamp },
      },
    }));
    autoSave();
    toast.success("Mail sent successfully!");
  };

  const toggleCheck = (key: string) => {
    setState((prev) => ({
      ...prev,
      checks: {
        ...prev.checks,
        [key]: !prev.checks[key],
      },
    }));
    autoSave();
  };

  const selectAll = () => {
    const allChecked = Object.values(state.checks).every((v) => v);
    setState((prev) => ({
      ...prev,
      checks: Object.keys(prev.checks).reduce(
        (acc, key) => ({
          ...acc,
          [key]: !allChecked,
        }),
        {},
      ),
    }));
    autoSave();
  };

  // Fetch email history from API
  const fetchEmailHistory = async () => {
    console.log("[ShareWizard] Fetching email history...");

    // Skip API calls for /misc routes
    if (isMiscRoute) {
      console.log("[ShareWizard] Skipping email history fetch for /misc route");
      return;
    }

    if (!mappedCaseData?.referenceNo) {
      console.log("[ShareWizard] No reference number available");
      return;
    }

    try {
      const response = await shareWizardService.getEmailHistory({
        referenceNo: mappedCaseData.referenceNo,
      });

      console.log(
        "[ShareWizard] Email history fetched successfully:",
        response.data,
      );
      setEmailHistory(response.data);

      // Update mail section status based on email history
      const updatedMails = { ...state.mails };

      response.data.forEach((email) => {
        console.log(
          "[ShareWizard] Processing email:",
          email.templateName,
          email.status,
        );

        // Format the date
        const formattedDate = new Date(email.createdDtm)
          .toLocaleString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
          .replace(",", "");

        // Map template names to mail keys
        if (email.templateName === "Intimation Email") {
          updatedMails.confirmation = {
            sent: email.status === "success",
            datetime: formattedDate,
          };
        } else if (email.templateName === "Documents Requirement") {
          updatedMails.papersPending = {
            sent: email.status === "success",
            datetime: formattedDate,
          };
        } else if (
          email.templateName === "Survey Wizard Final Submission Email"
        ) {
          updatedMails.submit = {
            sent: email.status === "success",
            datetime: formattedDate,
          };
        } else if (email.templateName === "Assessment Submission Email") {
          updatedMails.consent = {
            sent: email.status === "success",
            datetime: formattedDate,
          };
        }
      });

      setState((prev) => ({ ...prev, mails: updatedMails }));
      console.log("[ShareWizard] Mail section updated with history");
    } catch (error) {
      console.error("[ShareWizard] ❌ Error fetching email history:", error);
      toast.error("Failed to fetch email history");
    }
  };

  // Fetch email history when component opens and case data is available
  useEffect(() => {
    if (isOpen && mappedCaseData?.referenceNo) {
      console.log(
        "[ShareWizard] Panel opened, fetching email history for:",
        mappedCaseData.referenceNo,
      );
      fetchEmailHistory();
    }
  }, [isOpen, mappedCaseData?.referenceNo]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <>
      <aside
        className="fixed top-0 right-0 h-full w-full sm:w-[95vw] md:w-[85vw] lg:w-[4.25in] max-w-[408px] flex flex-col overflow-auto transition-transform duration-300 z-[9999]"
        style={{
          background: "#f0f9ff",
          boxShadow: "-8px 0 24px rgba(0,0,0,0.15)",
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
        }}
        aria-hidden={!isOpen}
        role="dialog"
        aria-label="Share Wizard"
      >
        {/* Header */}
        <div
          className="flex justify-between items-center px-3 py-2.5"
          style={{
            background: "linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)",
            borderBottom: "3px solid rgba(0,0,0,0.08)",
            color: "white",
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-8 flex items-center justify-center bg-white/95 rounded-md shadow-md"
              style={{ color: "#1f7bd6" }}
            >
              <Share2 size={18} strokeWidth={2.5} />
            </div>
            <div
              style={{
                fontSize: "18px",
                fontWeight: "800",
                letterSpacing: "0.5px",
              }}
            >
              Share Wizard
            </div>
          </div>
          <Button
            onClick={onClose}
            size="sm"
            className="h-9 px-4 shadow-lg hover:shadow-xl transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
              color: "#fff",
              fontSize: "13px",
              fontWeight: "700",
              border: "2px solid rgba(255,255,255,0.3)",
            }}
          >
            <X size={16} className="mr-1.5" strokeWidth={2.5} />
            Close
          </Button>
        </div>

        <div
          className="px-3 py-2"
          style={{
            background: "#fff9db",
            borderBottom: "1px solid #cfcfcf",
            borderLeft: "4px solid #ffc107",
          }}
        >
          <div style={{ fontWeight: "800", fontSize: "13px" }}>
            Ref no.{" "}
            <span style={{ color: "#052f9c", marginLeft: "4px" }}>
              {mappedCaseData?.referenceNo || "SM0023/TISLA/2025-26/1"}
            </span>
          </div>
          <div
            style={{ fontWeight: "900", fontSize: "14px", marginTop: "2px" }}
          >
            Asset:{" "}
            <span style={{ color: "#8a1414", marginLeft: "4px" }}>
              {mappedCaseData?.asset || "UP-15DR-6934"}
            </span>
          </div>
        </div>

        {/* Panel content */}
        <div className="p-2.5 flex flex-col gap-2.5">
          {/* Send survey link */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <div style={{ fontWeight: "700", fontSize: "14px" }}>
                Send Survey link
              </div>
              <div
                className="flex items-center gap-1"
                style={{ fontSize: "11px" }}
              >
                {state.linkEnabled ? "Enabled" : "Disabled"}
                <button
                  onClick={toggleLink}
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    padding: "0",
                  }}
                  aria-label="Toggle link"
                >
                  {state.linkEnabled ? (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      style={{ color: "#16a34a" }}
                    >
                      <rect
                        x="1"
                        y="5"
                        width="22"
                        height="14"
                        rx="7"
                        fill="currentColor"
                      />
                      <circle cx="16" cy="12" r="5" fill="white" />
                    </svg>
                  ) : (
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      style={{ color: "#ef4444" }}
                    >
                      <rect
                        x="1"
                        y="5"
                        width="22"
                        height="14"
                        rx="7"
                        fill="currentColor"
                      />
                      <circle cx="8" cy="12" r="5" fill="white" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <Input
              value={surveyLink}
              onChange={(e) => setSurveyLink(e.target.value)}
              className="h-8 rounded-full border-gray-300 px-3"
              style={{
                fontSize: "13px",
                color: state.linkEnabled ? "#1f7bd6" : "#9ca3af",
                fontWeight: state.linkEnabled ? "600" : "400",
                background: state.linkEnabled ? "#ffffff" : "#f3f4f6",
              }}
            />

            <div className="flex justify-between items-center gap-1">
              <div className="flex gap-1">
                <Button
                  onClick={copyLink}
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-400 transition-colors"
                  title="Copy link"
                >
                  <Copy size={15} className="text-blue-600" strokeWidth={2.5} />
                </Button>
                <Button
                  onClick={() => {
                    console.log(
                      "[ShareWizard] Opening survey link in new tab:",
                      surveyLink,
                    );
                    window.open(surveyLink, "_blank", "noopener,noreferrer");
                    toast.success("Survey link opened in new tab!");
                  }}
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 hover:bg-indigo-50 hover:border-indigo-400 transition-colors"
                  title="Open Survey Link"
                >
                  <Eye
                    size={15}
                    className="text-indigo-600"
                    strokeWidth={2.5}
                  />
                </Button>
                <div className="flex flex-col items-start">
                  <Button
                    size="sm"
                    variant="default"
                    className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 text-white disabled:bg-blue-300 disabled:text-white"
                    title="Temporary References"
                    disabled={mappedCaseData?.currentStatus !== 26}
                    onClick={() => setTempReferenceDialogOpen(true)}
                  >
                    Create Temp Reference
                  </Button>
                  {mappedCaseData?.currentStatus !== 26 && (
                    <span className="mt-1 text-[10px] text-red-500">
                      *Close survey first
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  onClick={emailLink}
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-400 transition-colors"
                  title="Email link"
                >
                  <Mail size={15} className="text-blue-600" strokeWidth={2.5} />
                </Button>
                <Button
                  onClick={whatsappLink}
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 hover:bg-green-50 hover:border-green-400 transition-colors"
                  title="WhatsApp"
                >
                  <MessageCircle
                    size={15}
                    className="text-green-600"
                    strokeWidth={2.5}
                  />
                </Button>
                <Button
                  onClick={messageLink}
                  size="sm"
                  variant="outline"
                  className="h-8 w-8 p-0 hover:bg-purple-50 hover:border-purple-400 transition-colors"
                  title="Message"
                >
                  <Send
                    size={15}
                    className="text-purple-600"
                    strokeWidth={2.5}
                  />
                </Button>
              </div>
            </div>

            {/* Survey Done */}
            <div className="flex justify-between items-center mt-0.5">
              {/* TODO: Auto-populates when photos are uploaded via survey link
                  - Triggered by cloud storage webhook after successful photo upload
                  - Changes from NO (red) to YES (green) automatically */}
              <div style={{ fontWeight: "700", fontSize: "13px" }}>
                • Survey Done
              </div>
              <div className="flex items-center gap-1">
                <div
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full"
                  style={{
                    background: "linear-gradient(180deg, #f87171, #ef4444)",
                    color: "#fff",
                    fontWeight: "600",
                    fontSize: "10px",
                    minWidth: "36px",
                    justifyContent: "center",
                  }}
                >
                  NO
                </div>
                <input
                  type="text"
                  value={surveyDateTime}
                  readOnly
                  placeholder="DD/MM/YYYY HH:MM"
                  className="px-2 py-1 rounded border border-gray-400 bg-gray-50 text-center"
                  style={{
                    fontWeight: "600",
                    height: "22px",
                    fontSize: "10px",
                    width: "105px",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Mail Section */}
          <div
            className="p-2 rounded border shadow-sm"
            style={{
              background: "#e1f5fe",
              borderColor: "rgba(0,0,0,0.06)",
            }}
          >
            <div
              className="flex items-center gap-2 mb-1.5"
              style={{ fontWeight: "800", fontSize: "14px" }}
            >
              <div
                className="w-8 h-8 rounded flex items-center justify-center shadow-sm"
                style={{
                  background:
                    "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  color: "white",
                }}
              >
                <Mail size={16} strokeWidth={2.5} />
              </div>
              <div>Mail Section</div>
            </div>
            <div className="flex flex-col">
              {mailEntries.map(([key, label]) => (
                <div
                  key={key}
                  className="flex justify-between items-center py-1 gap-1 border-b border-black/5 last:border-b-0"
                >
                  <div
                    className="flex items-center gap-1.5"
                    style={{
                      fontSize: "13px",
                      flex: "1",
                      minWidth: "0",
                      fontWeight: "700",
                    }}
                  >
                    <div className="w-1 h-1 rounded-full bg-black flex-shrink-0" />
                    <div className="truncate">{label}</div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <div
                      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full`}
                      style={{
                        background: state.mails[key].sent
                          ? "linear-gradient(180deg, #34d399, #10b981)"
                          : "linear-gradient(180deg, #f87171, #ef4444)",
                        color: "#fff",
                        fontWeight: "600",
                        fontSize: "10px",
                        minWidth: "36px",
                        justifyContent: "center",
                      }}
                    >
                      {state.mails[key].sent ? "YES" : "NO"}
                    </div>
                    <input
                      type="text"
                      value={state.mails[key].datetime || ""}
                      readOnly
                      placeholder="DD/MM/YYYY HH:MM"
                      className="px-2 py-1 rounded border border-gray-400 bg-gray-50 text-center"
                      style={{
                        fontWeight: "600",
                        height: "22px",
                        fontSize: "10px",
                        width: "105px",
                      }}
                    />
                    <Button
                      onClick={() => openMailPage(key, label)}
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 hover:bg-blue-50 hover:border-blue-400 transition-colors"
                      title="Send Mail"
                    >
                      <Send
                        size={12}
                        className="text-blue-600"
                        strokeWidth={2.5}
                      />
                    </Button>
                    <Button
                      onClick={() => openMailHistory(key, label)}
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 hover:bg-amber-50 hover:border-amber-400 transition-colors"
                      title="View History"
                    >
                      <History
                        size={12}
                        className="text-amber-600"
                        strokeWidth={2.5}
                      />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Auto-save notice */}
      <div
        className={`fixed bottom-5 right-5 px-3 py-2 rounded-lg shadow-lg transition-opacity duration-300 ${
          showAutoSave ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: "#10b981",
          color: "white",
          fontSize: "12px",
          fontWeight: "600",
          pointerEvents: "none",
        }}
      >
        Changes saved automatically
      </div>

      {/* Mailing Page */}
      <EmailDialog
        isOpen={mailPageOpen}
        onClose={() => setMailPageOpen(false)}
        onEmailSent={() => {
          console.log("[ShareWizard] Email sent callback, refreshing history");
          fetchEmailHistory();
        }}
        mailType={currentMailKey}
        mailLabel={currentMailLabel}
        caseData={mappedCaseData}
        emailHistory={emailHistory}
      />

      {/* Mail History Dialog */}
      <MailHistoryDialog
        isOpen={mailHistoryOpen}
        onClose={() => setMailHistoryOpen(false)}
        mailType={currentMailKey}
        mailLabel={currentMailLabel}
      />

      {/* Camera Interface */}
      <CameraInterface
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
      />
      {/* Kishore start */}
      <TempReferenceDialog
        isOpen={tempReferenceDialogOpen}
        onClose={() => setTempReferenceDialogOpen(false)}
        cattleIntimationGenId={Number(
          mappedCaseData?.cattleIntimationGenId ??
            mappedCaseData?.insuranceClaimId ??
            0,
        )}
        referenceNo={mappedCaseData?.referenceNo || ""}
        productType={productType}
        currentUser={localStorage.getItem("userName") || ""}
        miscSurveyWizardService={miscSurveyWizardService}
        toast={{
          success: (msg) => toast.success(msg),
          error: (msg) => toast.error(msg),
        }}
      />
      {/* kishore  end */}
    </>
  );
}
