import { useState, useEffect, useMemo, useRef } from "react";
import {
  FileText,
  Info,
  RotateCcw,
  Save,
  Copy,
  Package,
  DollarSign,
  Truck,
  Anchor,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { toast } from "sonner";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import axios from "axios";
import {
  saveIncidentDetail,
  updateProgress,
} from "../../store/slices/incidentDetailSlice";
import { incrementStatusRefreshTrigger } from "../../store/slices/miscIntimationSlice";
import { RootState } from "../../store";
import { MarineReportMetadataSidebar } from "./MarineReportMetadataSidebar";

// ==================== INTERFACES ====================

export interface MarineFormData {
  // 1. CONSIGNMENT DETAILS
  consignor: string;
  consignorAddress: string;
  consignee: string;
  consigneeAddress: string;
  origin: string;
  destination: string;

  // 5. TRANSPORT & GOODS
  transportedBy: string;
  transporterAddressContact: string;
  typeOfGoods: string;
  dispatchDate: string;
  transportMode: "Road" | "Multimodal" | "Sea" | "Rail" | "Air" | "Post";
  multimodalRoute:
    | "Road > Sea > Road"
    | "Road > Air > Road"
    | "Road > Rail > Road"
    | "Post / Courier"
    | "";

  // Sub-form values
  awbNo: string;
  airDate: string;
  flightNo: string;
  airRoute: string;
  airOtherDetails: string;
  bookingReference: string;
  railwayReceiptNo: string;
  railDate: string;
  wagonNo: string;
  railRoute: string;
  railOtherDetails: string;
  courierName: string;
  trackingNumber: string;
  courierBookingDate: string;
  courierOtherDetails: string;

  // 6. SEA SHIPMENT DETAILS
  bolNo: string;
  seaShipmentDate: string;
  vesselNo: string;
  seaRoute: string;
  seaOtherDetails: string;

  // 7. LOSS & SURVEY DETAILS
  dateOfLoss: string;
  spotConducted: string;
  spotConductedBy: string;
  reachedInTown: string;
  arrivalAtDestination: string;
  deliveryExamination: string;
  placeOfLoss: string;
  totalItemsQuantity: string;
  entireCargoReached: string;
  missingCargo: string;
  perilOfLoss: string;
  natureOfLoss: string;
  placeOfFinalSurvey: string;
  firAny: string;
  witnesses: string;
  causeOfLossDetailed: string;
  claimantRepresentative: string;
  claimantContact: string;
  transhipmentMode: "No Tranship." | "Transhipment";
  secondaryVehicleDetail: string;
  secondaryVehicleNumber: string;
  secondaryRegisteredOn: string;
  secondaryPermitDetails: string;
  secondaryFitnessDetails: string;
  secondaryGvwKg: string;
  secondaryUnladenWeightKg: string;
  secondaryPayloadCapacity: string;
  secondaryCarrierOtherDetails: string;

  // 8. CARRIER DETAILS (Primary)
  vehicleDetail: string;
  vehicleNumber: string;
  registeredOn: string;
  permitDetails: string;
  fitnessDetails: string;
  gvwKg: string;
  unladenWeightKg: string;
  payloadCapacity: string;
  carrierOtherDetails: string;

  // 9. COVERAGE / WARRANTIES / CONDITION NOTE
  commentOnTransitClause: string;
  carrierRoadworthiness: string;
  cargoRoadworthiness: string;
  exclusionBreachOfWarranty: string;
  finalNote: string;
}

export interface InvoiceItem {
  id: string;
  srNo: string;
  invoiceNo: string;
  date: string;
  amount: string;
  ewayBillNo: string;
}

export interface EWayBillItem {
  id: string;
  ewayBillNo: string;
  validity: string;
  value: string;
  type: string;
}

export interface GrLrItem {
  id: string;
  grLrNo: string;
  date: string;
  endorsed: string;
}

export interface IncidentDetailMarineProps {
  cattleIntimationGenId?: number;
  readOnly?: boolean;
}
// ==================== UNBIASED EMPTY INITIAL STRUCTURE ====================

const emptyMarineFormData: MarineFormData = {
  consignor: "",
  consignorAddress: "",
  consignee: "",
  consigneeAddress: "",
  origin: "",
  destination: "",
  transportedBy: "",
  transporterAddressContact: "",
  typeOfGoods: "",
  dispatchDate: "",
  transportMode: "Road",
  multimodalRoute: "",
  awbNo: "",
  airDate: "",
  flightNo: "",
  airRoute: "",
  airOtherDetails: "",
  bookingReference: "",
  railwayReceiptNo: "",
  railDate: "",
  wagonNo: "",
  railRoute: "",
  railOtherDetails: "",
  courierName: "",
  trackingNumber: "",
  courierBookingDate: "",
  courierOtherDetails: "",
  bolNo: "",
  seaShipmentDate: "",
  vesselNo: "",
  seaRoute: "",
  seaOtherDetails: "",
  dateOfLoss: "",
  spotConducted: "",
  spotConductedBy: "",
  reachedInTown: "",
  arrivalAtDestination: "",
  deliveryExamination: "",
  placeOfLoss: "",
  totalItemsQuantity: "",
  entireCargoReached: "",
  missingCargo: "",
  perilOfLoss: "",
  natureOfLoss: "",
  placeOfFinalSurvey: "",
  firAny: "",
  witnesses: "",
  causeOfLossDetailed: "",
  claimantRepresentative: "",
  claimantContact: "",
  transhipmentMode: "No Tranship.",
  secondaryVehicleDetail: "",
  secondaryVehicleNumber: "",
  secondaryRegisteredOn: "",
  secondaryPermitDetails: "",
  secondaryFitnessDetails: "",
  secondaryGvwKg: "",
  secondaryUnladenWeightKg: "",
  secondaryPayloadCapacity: "",
  secondaryCarrierOtherDetails: "",
  vehicleDetail: "",
  vehicleNumber: "",
  registeredOn: "",
  permitDetails: "",
  fitnessDetails: "",
  gvwKg: "",
  unladenWeightKg: "",
  payloadCapacity: "",
  carrierOtherDetails: "",
  commentOnTransitClause: "",
  carrierRoadworthiness: "",
  cargoRoadworthiness: "",
  exclusionBreachOfWarranty: "",
  finalNote: "",
};

export function IncidentDetailMarine({
  cattleIntimationGenId,
  readOnly = false,
}: IncidentDetailMarineProps) {
  const dispatch = useAppDispatch();
  const currentIntimationData = useAppSelector(
    (state: RootState) => state.miscIntimation?.cattleIntimationDetails,
  );
  const [formData, setFormData] = useState<MarineFormData>(emptyMarineFormData);
  const [isAutoMapped, setIsAutoMapped] = useState(false);
  const [originalFormData, setOriginalFormData] =
    useState<MarineFormData>(emptyMarineFormData);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shortcutsVisible, setShortcutsVisible] = useState(false);
  const [secondaryCarrierExpanded, setSecondaryCarrierExpanded] =
    useState(true);

  // Layout Section States
  const [seaExpanded, setSeaExpanded] = useState(true);
  const [airExpanded, setAirExpanded] = useState(true);
  const [railExpanded, setRailExpanded] = useState(true);
  const [postExpanded, setPostExpanded] = useState(true);
  const [isReportSidebarOpen, setIsReportSidebarOpen] = useState(false);

  const [sections, setSections] = useState({
    consignment: false,
    invoice: false,
    ewayBill: false,
    grLr: false,
    transport: false,
    lossSurvey: false,
    carrier: false,
    coverage: false,
  });

  const [multiInvoice, setMultiInvoice] = useState(true);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([
    {
      id: "1",
      srNo: "7.1",
      invoiceNo: "",
      date: "",
      amount: "",
      ewayBillNo: "",
    },
  ]);
  const [ewayBills, setEWayBills] = useState<EWayBillItem[]>([
    { id: "1", ewayBillNo: "", validity: "", value: "", type: "Standard" },
  ]);
  const [multiGrLr, setMultiGrLr] = useState(true);
  const [grLrItems, setGrLrItems] = useState<GrLrItem[]>([
    { id: "1", grLrNo: "", date: "", endorsed: "Yes" },
  ]);

  const coverageStartNumber =
    formData.transhipmentMode === "Transhipment" ? 56 : 47;
  const [overallProgress, setOverallProgress] = useState(0);
  // ================= COMMON SECTION PROGRESS =================
  const calculateProgress = (fields: any[]) => {
    const filled = fields.filter(
      (field) => String(field ?? "").trim() !== "",
    ).length;
    return {
      filled,
      total: fields.length,
      progress:
        fields.length === 0 ? 0 : Math.round((filled / fields.length) * 100),
    };
  };
  const consignmentProgress = calculateProgress([
    formData.consignor,
    formData.consignorAddress,
    formData.consignee,
    formData.consigneeAddress,
    formData.origin,
    formData.destination,
  ]);
  const transportProgress = calculateProgress([
    formData.transportedBy,
    formData.transporterAddressContact,
    formData.typeOfGoods,
    formData.dispatchDate,
  ]);
  const lossSurveyProgress = calculateProgress([
    formData.dateOfLoss,
    formData.spotConducted,
    formData.spotConductedBy,
    formData.reachedInTown,
    formData.arrivalAtDestination,
    formData.deliveryExamination,
    formData.placeOfLoss,
    formData.totalItemsQuantity,
    formData.entireCargoReached,
    formData.missingCargo,
    formData.perilOfLoss,
    formData.natureOfLoss,
    formData.placeOfFinalSurvey,
    formData.firAny,
    formData.witnesses,
    formData.causeOfLossDetailed,
    formData.claimantRepresentative,
    formData.claimantContact,
  ]);
  const carrierProgress = calculateProgress([
    formData.vehicleDetail,
    formData.vehicleNumber,
    formData.registeredOn,
    formData.permitDetails,
    formData.fitnessDetails,
    formData.gvwKg,
    formData.unladenWeightKg,
    formData.payloadCapacity,
    formData.carrierOtherDetails,
  ]);
  const coverageProgress = calculateProgress([
    formData.commentOnTransitClause,
    formData.carrierRoadworthiness,
    formData.cargoRoadworthiness,
    formData.exclusionBreachOfWarranty,
    formData.finalNote,
  ]);
  const invoiceProgress = calculateProgress([
    ...invoices.flatMap((item) => [item.invoiceNo, item.date, item.amount]),
  ]);
  const ewayProgress = calculateProgress([
    ...ewayBills.flatMap((item) => [
      item.ewayBillNo,
      item.validity,
      item.value,
    ]),
  ]);
  const grlrProgress = calculateProgress([
    ...grLrItems.flatMap((item) => [item.grLrNo, item.date, item.endorsed]),
  ]);

  // ==================== FETCH API INTEGRATION ====================
  const fetchIncidentDetails = async () => {
    if (!cattleIntimationGenId) {
      console.log(
        "[IncidentDetailMarine] ⚠️ No cattleIntimationGenId loaded yet - skipping initialization query.",
      );
      return;
    }

    try {
      console.log(
        "[IncidentDetailMarine] Querying details using token ID:",
        cattleIntimationGenId,
      );
      const response = await miscSurveyWizardService.getMarineIncidentDetails(
        cattleIntimationGenId,
      );

      if (
        (response.httpStatus === "OK" || response.status === 200) &&
        response.data
      ) {
        const backendData = response.data;

        setFormData(backendData);
        setOriginalFormData(backendData);
        setIsAutoMapped(true);

        // Bind child dynamic arrays
        if (backendData.invoices && backendData.invoices.length > 0)
          setInvoices(backendData.invoices);
        if (backendData.ewayBills && backendData.ewayBills.length > 0)
          setEWayBills(backendData.ewayBills);
        // if (backendData.grLrItems && backendData.grLrItems.length > 0) setGrLrItems(backendData.grLrItems);
        if (backendData.grLrItems && backendData.grLrItems.length > 0) {
          setGrLrItems(backendData.grLrItems);
        } else {
          setGrLrItems([
            {
              id: "1",
              grLrNo: "",
              date: "",
              endorsed: "Yes",
            },
          ]);
        }
      }
    } catch (error) {
      console.warn(
        "[IncidentDetailMarine] No current profile found, building standard dynamic row placeholders.",
      );
      setInvoices([
        {
          id: "1",
          srNo: "7.1",
          invoiceNo: "",
          date: "",
          amount: "",
          ewayBillNo: "",
        },
      ]);
      setEWayBills([
        { id: "1", ewayBillNo: "", validity: "", value: "", type: "Standard" },
      ]);
      setGrLrItems([{ id: "1", grLrNo: "", date: "", endorsed: "Yes" }]);
    }
  };

  // ==================== DYNAMIC OVERALL PROGRESS TOTALS ====================
  const dynamicOverallMetrics = useMemo(() => {
    let filled = 0;
    let total = 0;

    const trackFields = (fieldsArray: any[]) => {
      total += fieldsArray.length;
      filled += fieldsArray.filter(f => String(f ?? "").trim() !== "").length;
    };

    trackFields([formData.consignor, formData.consignorAddress, formData.consignee, formData.consigneeAddress, formData.origin, formData.destination]);

    const activeInvoices = multiInvoice ? invoices : invoices.slice(0, 1);
    activeInvoices.forEach(inv => trackFields([inv.invoiceNo, inv.date, inv.amount]));

    ewayBills.forEach(bill => trackFields([bill.ewayBillNo, bill.validity, bill.value]));

    const activeGrLrs = multiGrLr ? grLrItems : grLrItems.slice(0, 1);
    activeGrLrs.forEach(gl => trackFields([gl.grLrNo, gl.date, gl.endorsed]));
    trackFields([formData.transportedBy, formData.transporterAddressContact, formData.typeOfGoods, formData.dispatchDate]);
    if (formData.transportMode === "Multimodal") {
      trackFields([formData.multimodalRoute]);

      if (formData.multimodalRoute === "Road > Sea > Road") {
        trackFields([formData.bolNo, formData.seaShipmentDate, formData.vesselNo, formData.seaRoute, formData.seaOtherDetails]);
      } else if (formData.multimodalRoute === "Road > Air > Road") {
        trackFields([formData.awbNo, formData.airDate, formData.flightNo, formData.airRoute, formData.airOtherDetails]);
      } else if (formData.multimodalRoute === "Road > Rail > Road") {
        trackFields([formData.bookingReference, formData.railwayReceiptNo, formData.railDate, formData.wagonNo, formData.railOtherDetails]);
      } else if (formData.multimodalRoute === "Post / Courier") {
        trackFields([formData.courierName, formData.trackingNumber, formData.courierBookingDate, formData.courierOtherDetails]);
      }
    }
    trackFields([formData.dateOfLoss, formData.spotConducted, formData.spotConductedBy, formData.reachedInTown, formData.arrivalAtDestination, formData.deliveryExamination, formData.placeOfLoss, formData.totalItemsQuantity, formData.entireCargoReached, formData.missingCargo, formData.perilOfLoss, formData.natureOfLoss, formData.placeOfFinalSurvey, formData.firAny, formData.witnesses, formData.causeOfLossDetailed, formData.claimantRepresentative, formData.claimantContact]);
    trackFields([formData.vehicleDetail, formData.vehicleNumber, formData.registeredOn, formData.permitDetails, formData.fitnessDetails, formData.gvwKg, formData.unladenWeightKg, formData.payloadCapacity, formData.carrierOtherDetails]);

    if (formData.transhipmentMode === "Transhipment") {
      trackFields([formData.secondaryVehicleDetail, formData.secondaryVehicleNumber, formData.secondaryRegisteredOn, formData.secondaryPermitDetails, formData.secondaryFitnessDetails, formData.secondaryGvwKg, formData.secondaryUnladenWeightKg, formData.secondaryPayloadCapacity, formData.secondaryCarrierOtherDetails]);
    }
    trackFields([formData.commentOnTransitClause, formData.carrierRoadworthiness, formData.cargoRoadworthiness, formData.exclusionBreachOfWarranty, formData.finalNote]);

    return {
      percentage: total === 0 ? 0 : Math.round((filled / total) * 100)
    };
  }, [formData, invoices, ewayBills, grLrItems, multiInvoice, multiGrLr]);


  useEffect(() => {
    if (cattleIntimationGenId) {
      fetchIncidentDetails();
    }
  }, [cattleIntimationGenId]);

  useEffect(() => {
    // Updates the top progress bar dynamically based on selected workflow modes
    setOverallProgress(dynamicOverallMetrics.percentage);
  }, [dynamicOverallMetrics]);

  useEffect(() => {
    if (!currentIntimationData || isAutoMapped) return;

    const parseDateToUI = (date?: any) => {
      if (!date) return "";

      const d = new Date(date);

      if (isNaN(d.getTime())) return "";

      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");

      return `${day}/${month}/${d.getFullYear()}`;
    };

    setFormData((prev) => ({
      ...prev,

      consignor: prev.consignor || currentIntimationData.insuredName || "",

      consignorAddress:
        prev.consignorAddress || currentIntimationData.insuredAddress || "",

      typeOfGoods: prev.typeOfGoods || currentIntimationData.assetDetail || "",

      placeOfLoss: prev.placeOfLoss || currentIntimationData.placeLoss || "",

      dateOfLoss:
        prev.dateOfLoss || parseDateToUI(currentIntimationData.dateLoss),

      vehicleDetail: prev.vehicleDetail || currentIntimationData.policyNo || "",
    }));

    setIsAutoMapped(true);
  }, [currentIntimationData, isAutoMapped]);

  // ==================== DYNAMIC HANDLERS SECTION ====================
  const handleInvoiceChange = (
    id: string,
    field: keyof InvoiceItem,
    value: string,
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, [field]: value } : inv)),
    );
  };

  const addInvoiceRow = () => {
    const nextId = (invoices.length + 1).toString();
    setInvoices((prev) => [
      ...prev,
      {
        id: nextId,
        srNo: `7.${nextId}`,
        invoiceNo: "",
        date: "",
        amount: "",
        ewayBillNo: "",
      },
    ]);
  };

  const removeInvoiceRow = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  };

  const calculateTotalAmount = () => {
    const scope = multiInvoice ? invoices : invoices.slice(0, 1);
    const total = scope.reduce((sum, item) => {
      const num = parseFloat(item.amount.replace(/[^0-9.-]+/g, "")) || 0;
      return sum + num;
    }, 0);
    return total.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleEWayBillChange = (
    id: string,
    field: keyof EWayBillItem,
    value: string,
  ) => {
    setEWayBills((prev) =>
      prev.map((bill) => (bill.id === id ? { ...bill, [field]: value } : bill)),
    );
  };

  const calculateEWayBillTotal = () => {
    const total = ewayBills.reduce((sum, item) => {
      const num = parseFloat(item.value.replace(/[^0-9.-]+/g, "")) || 0;
      return sum + num;
    }, 0);
    return total.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const toggleSection = (key: keyof typeof sections) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleInputChange = (field: keyof MarineFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGrLrChange = (
    id: string,
    field: keyof GrLrItem,
    value: string,
  ) => {
    setGrLrItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const addGrLrRow = () => {
    const nextId = (grLrItems.length + 1).toString();
    setGrLrItems((prev) => [
      ...prev,
      { id: nextId, grLrNo: "", date: "", endorsed: "Yes" },
    ]);
  };

  const removeGrLrRow = (id: string) => {
    setGrLrItems((prev) => prev.filter((item) => item.id !== id));
  };

 /*  useEffect(() => {
    const totalFields = Object.keys(formData).length;
    const filledFields = Object.values(formData).filter(
      (val) => val && String(val).trim() !== "",
    ).length;
    setOverallProgress(Math.round((filledFields / totalFields) * 100));
  }, [formData]); */

  // ==================== SAVE API INTEGRATION ====================
  const handleSave = async () => {
    setIsSubmitting(true);
    console.log(
      "[IncidentDetailMarine] ========== STARTING DYNAMIC SAVE TRANSACTION ==========",
    );

    if (!cattleIntimationGenId) {
      toast.error("Save Aborted!", {
        description:
          "No valid cattleIntimationGenId session reference found. Please try again.",
      });
      setIsSubmitting(false);
      return;
    }

    const currentActor = localStorage.getItem("userName") || "";

    // 1. Inline regex date validation check
    const isDateValid = (dateStr: string) =>
      /^\d{2}\/\d{2}\/\d{4}$/.test(dateStr);
    if (formData.dateOfLoss && !isDateValid(formData.dateOfLoss)) {
      console.error(
        "[IncidentDetailMarine] ❌ Validation failure: dateOfLoss format is invalid:",
        formData.dateOfLoss,
      );
      toast.error("Invalid Date Format", {
        description:
          'Please specify the "Date of Loss" parameter using standard DD/MM/YYYY indicators.',
      });
      setIsSubmitting(false);
      return;
    }

    const isComplete = overallProgress === 100;

    // 2. Assemble Unified Microservice Schema Payload mapping strictly to cattleIntimationGenId
    const saveMarineRequest = {
      metadata: {
        cattleIntimationGenId: Number(cattleIntimationGenId),
        createdBy: currentActor,
      },
      ...formData,
      invoices: invoices,
      ewayBills: ewayBills,
      grLrItems: grLrItems,
    };

    try {
      console.log(
        "[IncidentDetailMarine] Shipping structured payload onto the misc service gateway...",
      );
      const response =
        await miscSurveyWizardService.saveMarineIncidentDetails(
          saveMarineRequest,
        );

      if (response.httpStatus === "OK" || response.status === 200) {
        console.log(
          "[IncidentDetailMarine] ✅ Remote microservice confirmed data commit successfully.",
        );
        toast.success("Incident details processed successfully!");

        // Update Redux App Cache Layer Progress tracking metrics
        dispatch(
          saveIncidentDetail({
            intimationData: currentIntimationData,
            formData: formData,
            progress: { overall: overallProgress },
            isComplete,
          }),
        );

        dispatch(
          updateProgress({
            overall: overallProgress,
            additional: 0, // Keeps structural sizing definitions intact for Cattle shared slices
            livestock: 0,
          }),
        );

        // Fire status refresh trigger up to parent TabBar to handle tab lock state recalculation
        dispatch(incrementStatusRefreshTrigger());

        // Re-execute fetching sequence to display clean database audit data records
        await fetchIncidentDetails();
      } else {
        console.error(
          "[IncidentDetailMarine] ❌ Server rejected save request operation context:",
          response.message,
        );
        toast.error(
          response.message || "Data transaction rejected by database service.",
        );
      }
    } catch (error: any) {
      console.error(
        "[IncidentDetailMarine] ❌ API Server Network Anomaly Caught:",
        error,
      );
      toast.error("Network Error!", {
        description:
          error.message ||
          "Communication broken with remote system backend database server instances.",
      });
    } finally {
      setIsSubmitting(false);
      console.log(
        "[IncidentDetailMarine] ========== DYNAMIC TRANSACTIONS CONCLUDED ==========",
      );
    }
  };

  const allCollapsed =
    !sections.consignment &&
    !sections.invoice &&
    !sections.ewayBill &&
    !sections.grLr &&
    !sections.transport &&
    !sections.lossSurvey &&
    !sections.carrier &&
    !sections.coverage;

  return (
    <div className="h-full overflow-auto bg-[#f5f7fa] px-4 py-1 relative">
      <fieldset disabled={readOnly}>
      {isSubmitting && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <div className="animate-spin h-16 w-16 text-blue-600 border-4 border-t-transparent rounded-full" />
            <div className="text-center">
              <span className="text-xl font-bold text-gray-800 block mb-2">
                Saving Incident Details
              </span>
              <span className="text-sm text-gray-600 block mb-4">
                Please wait...
              </span>
            </div>
          </div>
        </div>
      )}

      <div
        className="mx-auto bg-white rounded-lg shadow-[0_3px_15px_rgba(0,0,0,0.1)] overflow-hidden"
        style={{ maxWidth: "900px" }}
      >
        {/* Top Progress Block Row */}
        <div className="p-3 bg-[#f8f9fa] border-b border-[#e0e0e0]">
          <div className="flex justify-between mb-2">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-[#495057]">
                Form Completion Progress
              </span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className={`text-sm ${overallProgress === 100 ? "text-[#27ae60]" : "text-[#e74c3c]"}`}
              >
                {overallProgress}%
              </span>
            </div>
          </div>
          <div className="relative h-3 bg-[#e9ecef] rounded-md overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]">
            <div
              className={`h-full bg-gradient-to-r ${overallProgress === 100 ? "from-[#2ecc71] to-[#27ae60]" : "from-[#e74c3c] to-[#c0392b]"} rounded-md transition-all duration-500 ease-in-out relative overflow-hidden`}
              style={{ width: `${overallProgress}%` }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9px] text-[#2c3e50] font-bold">
              {overallProgress}%
            </div>
          </div>
        </div>

        {/* Master Layout Column Headers */}
        <div className="flex items-center bg-[#2c3e50] text-white p-2 border-b border-[#1a2530]">
          <div className="w-[0.5in] text-center flex-shrink-0 text-[13px] font-bold">
            Sr.
          </div>
          <div
            className="text-center flex-shrink-0 text-[13px]"
            style={{ width: shortcutsVisible ? "2in" : "2.5in" }}
          >
            Description
          </div>
          <div
            className="text-center flex-shrink-0 text-[13px] flex-grow"
            style={{ width: shortcutsVisible ? "2.75in" : "2.5in" }}
          >
            Information
          </div>
          {shortcutsVisible && (
            <div className="w-[1.5in] text-center flex-shrink-0 text-[13px]">
              Shortcut
            </div>
          )}
          <div className="w-[40px] flex justify-center flex-shrink-0">
            <button
              className="bg-[#2ecc71] hover:bg-[#27ae60] w-7 h-7 rounded flex items-center justify-center transition-colors font-bold"
              onClick={() => setShortcutsVisible(!shortcutsVisible)}
            >
              S
            </button>
          </div>
        </div>

        {/* ==================== FORM SECTIONS ==================== */}

        {/* 1. CONSIGNMENT DETAILS */}
        <FormSection
          title="CONSIGNMENT DETAILS"
          icon={Package}
          expanded={sections.consignment}
          onToggle={() => toggleSection("consignment")}
          progress={consignmentProgress.progress}
          progressText={`${consignmentProgress.filled}/${consignmentProgress.total}`}
        >
          <div className="p-4 bg-white space-y-2">
            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                <Package className="w-3 h-3" /> Consignor — Sender
              </div>
              <div className="flex flex-col w-full">
                <div className="relative">
                  <EditableFieldRow
                    number={1}
                    name="CONSIGNOR *"
                    type="text"
                    value={formData.consignor}
                    onChange={(v) => handleInputChange("consignor", v)}
                    showShortcut={shortcutsVisible}
                  />
                  <div className="absolute right-2 top-0 flex items-center gap-1 bg-white px-1">
                    <input
                      type="checkbox"
                      id="consignorPolicy"
                      className="w-3 h-3 accent-slate-800 rounded"
                    />
                    <label
                      htmlFor="consignorPolicy"
                      className="text-[10px] text-slate-500 font-medium"
                    >
                      Is policyholder?
                    </label>
                  </div>
                </div>
                <EditableFieldRow
                  number={2}
                  name="CONSIGNOR ADDRESS"
                  type="text"
                  value={formData.consignorAddress}
                  onChange={(v) => handleInputChange("consignorAddress", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                <Package className="w-3 h-3" /> Consignee — Receiver
              </div>
              <div className="flex flex-col w-full">
                <div className="relative">
                  <EditableFieldRow
                    number={3}
                    name="CONSIGNEE *"
                    type="text"
                    value={formData.consignee}
                    onChange={(v) => handleInputChange("consignee", v)}
                    showShortcut={shortcutsVisible}
                  />
                  <div className="absolute right-2 top-0 flex items-center gap-1 bg-white px-1">
                    <input
                      type="checkbox"
                      id="consigneePolicy"
                      className="w-3 h-3 accent-slate-800 rounded"
                    />
                    <label
                      htmlFor="consigneePolicy"
                      className="text-[10px] text-slate-500 font-medium"
                    >
                      Is policyholder?
                    </label>
                  </div>
                </div>
                <EditableFieldRow
                  number={4}
                  name="CONSIGNEE ADDRESS"
                  type="text"
                  value={formData.consigneeAddress}
                  onChange={(v) => handleInputChange("consigneeAddress", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                <Truck className="w-3 h-3" /> Transit Route
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={5}
                  name="ORIGIN"
                  type="text"
                  value={formData.origin}
                  onChange={(v) => handleInputChange("origin", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={6}
                  name="DESTINATION"
                  type="text"
                  value={formData.destination}
                  onChange={(v) => handleInputChange("destination", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>
          </div>
        </FormSection>

        {/* 2. INVOICE DETAILS */}
        <FormSection
          title="INVOICE DETAILS"
          icon={DollarSign}
          expanded={sections.invoice}
          onToggle={() => toggleSection("invoice")}
          progress={invoiceProgress.progress}
          progressText={`${invoiceProgress.filled}/${invoiceProgress.total}`}
        >
          <div className="p-3 bg-white space-y-2">
            <div className="flex items-center gap-2 pb-1 mb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700">Multi</span>
              <button
                type="button"
                onClick={() => setMultiInvoice(!multiInvoice)}
                className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${multiInvoice ? "bg-cyan-600" : "bg-slate-200"}`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${multiInvoice ? "translate-x-4" : "translate-x-0"}`}
                />
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2 px-3 w-12 text-center text-blue-600">
                      7.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      Invoice No.
                    </th>
                    <th className="py-2 px-3 w-12 text-center text-blue-600 border-l border-slate-200">
                      8.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      Date
                    </th>
                    <th className="py-2 px-3 w-12 text-center text-blue-600 border-l border-slate-200">
                      9.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      Amount (₹)
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      E-Way Bill No.
                    </th>
                    <th className="py-2 px-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {(multiInvoice ? invoices : invoices.slice(0, 1)).map(
                    (invoice, index) => (
                      <tr
                        key={invoice.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="py-1 px-1 text-center font-bold text-blue-500 bg-slate-50/30">
                          {multiInvoice ? `7.${index + 1}` : "7."}
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <input
                            type="text"
                            value={invoice.invoiceNo}
                            onChange={(e) =>
                              handleInvoiceChange(
                                invoice.id,
                                "invoiceNo",
                                e.target.value,
                              )
                            }
                            className="w-full h-6 px-2 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                          />
                        </td>
                        <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30 border-l border-slate-200">
                          {multiInvoice ? `8.${index + 1}` : "8."}
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <input
                            type="text"
                            value={invoice.date}
                            onChange={(e) =>
                              handleInvoiceChange(
                                invoice.id,
                                "date",
                                e.target.value,
                              )
                            }
                            className="w-full h-6 px-2 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                          />
                        </td>
                        <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30 border-l border-slate-200">
                          {multiInvoice ? `9.${index + 1}` : "9."}
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <input
                            type="text"
                            value={invoice.amount}
                            onChange={(e) =>
                              handleInvoiceChange(
                                invoice.id,
                                "amount",
                                e.target.value,
                              )
                            }
                            className="w-full h-6 px-2 font-semibold text-slate-800 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                          />
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <input
                            type="text"
                            value={invoice.ewayBillNo}
                            onChange={(e) =>
                              handleInvoiceChange(
                                invoice.id,
                                "ewayBillNo",
                                e.target.value,
                              )
                            }
                            className="w-full h-6 px-2 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none text-slate-500"
                          />
                        </td>
                        <td className="p-1 text-center">
                          {invoices.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeInvoiceRow(invoice.id)}
                              className="p-1 rounded-full text-white bg-red-500 hover:bg-red-600 transition-colors shadow-sm"
                            >
                              <svg
                                className="w-3 h-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                  <tr className="bg-slate-50/70 font-bold border-t border-slate-200 text-slate-800">
                    <td className="py-2.5 bg-slate-100/50"></td>
                    <td className="py-2.5 px-3 border-l border-slate-200"></td>
                    <td className="py-2.5 bg-slate-100/50 border-l border-slate-200"></td>
                    <td className="py-2.5 px-3 border-l border-slate-200"></td>
                    <td className="py-2.5 bg-slate-100/50 border-l border-slate-200"></td>
                    <td className="py-2.5 px-3 border-l border-slate-200 text-xs font-bold text-slate-900">
                      {calculateTotalAmount()}
                    </td>
                    <td className="py-2.5 px-3 border-l border-slate-200"></td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
            {multiInvoice && (
              <button
                type="button"
                onClick={addInvoiceRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition-all"
              >
                <span className="text-base font-normal leading-none text-slate-400">
                  +
                </span>{" "}
                Add Invoice
              </button>
            )}
          </div>
        </FormSection>

        {/* 3. E-WAY BILL DETAILS */}
        <FormSection
          title="E-WAY BILL DETAILS"
          icon={FileText}
          expanded={sections.ewayBill}
          onToggle={() => toggleSection("ewayBill")}
          progress={ewayProgress.progress}
          progressText={`${ewayProgress.filled}/${ewayProgress.total}`}
        >
          <div className="p-3 bg-white space-y-2">
            <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2 px-3 w-12 text-center text-blue-600">
                      10.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      E-Way Bill No.
                    </th>
                    <th className="py-2 px-3 w-12 text-center text-blue-600 border-l border-slate-200">
                      11.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      Validity
                    </th>
                    <th className="py-2 px-3 w-12 text-center text-blue-600 border-l border-slate-200">
                      12.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      Value (₹)
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200 w-44">
                      Type
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {ewayBills.map((bill, index) => (
                    <tr
                      key={bill.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30">
                        10.{index + 1}
                      </td>
                      <td className="p-1 border-l border-slate-200">
                        <input
                          type="text"
                          value={bill.ewayBillNo}
                          placeholder="Enter E-Way Bill Number"
                          onChange={(e) =>
                            handleEWayBillChange(
                              bill.id,
                              "ewayBillNo",
                              e.target.value,
                            )
                          }
                          className="w-full h-6 px-2 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                        />
                      </td>
                      <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30 border-l border-slate-200">
                        11.{index + 1}
                      </td>
                      <td className="p-1 border-l border-slate-200">
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            className="h-6 text-xs border rounded px-1 flex-1"
                            value={bill.validity.split(" TO ")[0] || ""}
                            onChange={(e) => {
                              const to = bill.validity.split(" TO ")[1] || "";
                              handleEWayBillChange(
                                bill.id,
                                "validity",
                                `${e.target.value} TO ${to}`,
                              );
                            }}
                          />

                          <span className="text-xs font-semibold">TO</span>

                          <input
                            type="date"
                            className="h-6 text-xs border rounded px-1 flex-1"
                            value={bill.validity.split(" TO ")[1] || ""}
                            onChange={(e) => {
                              const from = bill.validity.split(" TO ")[0] || "";
                              handleEWayBillChange(
                                bill.id,
                                "validity",
                                `${from} TO ${e.target.value}`,
                              );
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30 border-l border-slate-200">
                        12.{index + 1}
                      </td>
                      <td className="p-1 border-l border-slate-200">
                        <input
                          type="text"
                          value={bill.value}
                          onChange={(e) =>
                            handleEWayBillChange(
                              bill.id,
                              "value",
                              e.target.value,
                            )
                          }
                          className="w-full h-6 px-2 font-semibold text-slate-800 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                        />
                      </td>
                      <td className="p-1 border-l border-slate-200">
                        <Select
                          value={bill.type}
                          onValueChange={(val) =>
                            handleEWayBillChange(bill.id, "type", val)
                          }
                        >
                          <SelectTrigger className="h-6 text-xs border-transparent bg-transparent hover:border-slate-200 focus:ring-1 focus:ring-slate-400 rounded">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Standard" className="text-xs">
                              Standard
                            </SelectItem>
                            <SelectItem value="Overweight" className="text-xs">
                              Multimodel
                            </SelectItem>
                            <SelectItem value="Exempted" className="text-xs">
                              ODC
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50/70 font-bold border-t border-slate-200 text-slate-800">
                    <td className="py-2.5 bg-slate-100/50"></td>
                    <td className="py-2.5 px-3 border-l border-slate-200"></td>
                    <td className="py-2.5 bg-slate-100/50 border-l border-slate-200"></td>
                    <td className="py-2.5 px-3 border-l border-slate-200"></td>
                    <td className="py-2.5 bg-slate-100/50 border-l border-slate-200"></td>
                    <td className="py-2.5 px-3 border-l border-slate-200 text-xs font-bold text-slate-900">
                      {calculateEWayBillTotal()}
                    </td>
                    <td className="py-2.5 border-l border-slate-200"></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </FormSection>

        {/* 4. GR/LR / BILL OF LADING */}
        <FormSection
          title="GR/LR / BILL OF LADING"
          icon={FileText}
          expanded={sections.grLr}
          onToggle={() => toggleSection("grLr")}
          progress={grlrProgress.progress}
          progressText={`${grlrProgress.filled}/${grlrProgress.total}`}
        >
          <div className="p-3 bg-white space-y-2">
            <div className="flex items-center gap-2 pb-1 mb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700">Multi</span>
              <button
                type="button"
                onClick={() => setMultiGrLr(!multiGrLr)}
                className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${multiGrLr ? "bg-cyan-600" : "bg-slate-200"}`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${multiGrLr ? "translate-x-4" : "translate-x-0"}`}
                />
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2 px-3 w-12 text-center text-blue-600">
                      13.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      GR/LR No.
                    </th>
                    <th className="py-2 px-3 w-12 text-center text-blue-600 border-l border-slate-200">
                      14.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200">
                      Date
                    </th>
                    <th className="py-2 px-3 w-12 text-center text-blue-600 border-l border-slate-200">
                      15.
                    </th>
                    <th className="py-2 px-3 border-l border-slate-200 w-44">
                      Endorsed?
                    </th>
                    <th className="py-2 px-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {(multiGrLr ? grLrItems : grLrItems.slice(0, 1)).map(
                    (item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30">
                          {multiGrLr ? `13. ${index + 1}` : "13."}
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <input
                            type="text"
                            value={item.grLrNo}
                            onChange={(e) =>
                              handleGrLrChange(
                                item.id,
                                "grLrNo",
                                e.target.value,
                              )
                            }
                            className="w-full h-6 px-2 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                          />
                        </td>
                        <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30 border-l border-slate-200">
                          {multiGrLr ? `14. ${index + 1}` : "14."}
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <input
                            type="text"
                            value={item.date}
                            onChange={(e) =>
                              handleGrLrChange(item.id, "date", e.target.value)
                            }
                            className="w-full h-6 px-2 border border-transparent hover:border-slate-200 focus:border-slate-400 focus:bg-white rounded bg-transparent transition-all outline-none"
                          />
                        </td>
                        <td className="py-2 px-1 text-center font-bold text-blue-500 bg-slate-50/30 border-l border-slate-200">
                          {multiGrLr ? `15. ${index + 1}` : "15."}
                        </td>
                        <td className="p-1 border-l border-slate-200">
                          <Select
                            value={item.endorsed}
                            onValueChange={(val) =>
                              handleGrLrChange(item.id, "endorsed", val)
                            }
                          >
                            <SelectTrigger className="h-6 text-xs border-transparent bg-transparent hover:border-slate-200 focus:ring-1 focus:ring-slate-400 rounded">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Yes" className="text-xs">
                                Yes
                              </SelectItem>
                              <SelectItem value="No" className="text-xs">
                                No
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="p-1 text-center">
                          {grLrItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeGrLrRow(item.id)}
                              className="p-1 rounded-full text-white bg-red-500 hover:bg-red-600 transition-colors shadow-sm"
                            >
                              <svg
                                className="w-3 h-3"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          )}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
            {multiGrLr && (
              <button
                type="button"
                onClick={addGrLrRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition-all"
              >
                <span className="text-base font-normal leading-none text-slate-400">
                  +
                </span>{" "}
                Add GR/LR
              </button>
            )}
          </div>
        </FormSection>

        {/* 5. TRANSPORT & GOODS */}
        <FormSection
          title="TRANSPORT & GOODS"
          icon={Truck}
          expanded={sections.transport}
          onToggle={() => toggleSection("transport")}
          progress={transportProgress.progress}
          progressText={`${transportProgress.filled}/${transportProgress.total}`}
        >
          <div className="p-4 bg-white space-y-2">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Transit Mode Routing Parameters
              </div>
              <div className="w-40">
                <Select
                  value={formData.transportMode || "Road"}
                  onValueChange={(val) => {
                    handleInputChange("transportMode", val);
                    if (val !== "Multimodal") {
                      handleInputChange("multimodalRoute", "");
                    } else {
                      handleInputChange("multimodalRoute", "Road > Sea > Road");
                    }
                  }}
                >
                  <SelectTrigger className="h-9 text-xs border-slate-200 font-semibold bg-white rounded-lg focus:ring-2 focus:ring-slate-800">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Road">Road</SelectItem>
                    <SelectItem value="Multimodal">Multimodal</SelectItem>
                    <SelectItem value="Sea">Sea</SelectItem>
                    <SelectItem value="Rail">Rail</SelectItem>
                    <SelectItem value="Air">Air</SelectItem>
                    <SelectItem value="Post">Post</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col w-full">
              <EditableFieldRow
                number={16}
                name="TRANSPORTED BY"
                type="text"
                value={formData.transportedBy}
                onChange={(v) => handleInputChange("transportedBy", v)}
                showShortcut={shortcutsVisible}
              />
              <EditableFieldRow
                number={17}
                name="TRANSPORTER ADDRESS / CONTACT"
                type="text"
                value={formData.transporterAddressContact}
                onChange={(v) =>
                  handleInputChange("transporterAddressContact", v)
                }
                showShortcut={shortcutsVisible}
              />
              <EditableFieldRow
                number={18}
                name="TYPE OF GOODS"
                type="text"
                value={formData.typeOfGoods}
                onChange={(v) => handleInputChange("typeOfGoods", v)}
                showShortcut={shortcutsVisible}
              />
              <EditableFieldRow
                number={19}
                placeholder="DD/MM/YYYY"
                name="DISPATCH DATE"
                type="text"
                value={formData.dispatchDate}
                onChange={(v) => handleInputChange("dispatchDate", v)}
                showShortcut={shortcutsVisible}
              />
            </div>

            {formData.transportMode === "Multimodal" && (
              <div className="pt-2 space-y-2">
                <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase block">
                  Multimodal Route
                </span>
                <div className="flex flex-wrap gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-700">
                  {[
                    {
                      id: "m1",
                      label: "Road > Sea > Road",
                      value: "Road > Sea > Road",
                    },
                    {
                      id: "m2",
                      label: "Road > Air > Road",
                      value: "Road > Air > Road",
                    },
                    {
                      id: "m3",
                      label: "Road > Rail > Road",
                      value: "Road > Rail > Road",
                    },
                    {
                      id: "m4",
                      label: "Post / Courier",
                      value: "Post / Courier",
                    },
                  ].map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center gap-2 cursor-pointer font-medium hover:text-slate-900"
                    >
                      <input
                        type="radio"
                        name="multimodalChain"
                        value={item.value}
                        checked={formData.multimodalRoute === item.value}
                        onChange={(e) =>
                          handleInputChange(
                            "multimodalRoute",
                            e.target.value as any,
                          )
                        }
                        className="w-3.5 h-3.5 accent-blue-600 border-slate-300 focus:ring-blue-500"
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </FormSection>

        {/* DYNAMIC SHADOW CHILD FORM INJECTION HOOKS — ONLY INJECTED ON MULTIMODAL MODE */}
        {formData.transportMode === "Multimodal" && (
          <div className="space-y-4 mt-4">
            {formData.multimodalRoute === "Road > Sea > Road" && (
              <div className="border border-slate-200 bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200">
                <div
                  className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200 cursor-pointer select-none"
                  onClick={() => setSeaExpanded(!seaExpanded)}
                >
                  <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                    ⚓ Sea Shipment Details
                  </span>
                  <button
                    type="button"
                    className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded font-bold text-sm"
                  >
                    {seaExpanded ? "-" : "+"}
                  </button>
                </div>
                {seaExpanded && (
                  <div className="p-4 bg-white space-y-4 text-xs animate-in fade-in duration-150">
                    <div className="flex flex-col w-full">
                      <EditableFieldRow
                        number={0}
                        name="BOL NO."
                        type="text"
                        value={formData.bolNo}
                        onChange={(v) => handleInputChange("bolNo", v)}
                        placeholder="Bill of Lading number"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="DATE"
                        type="text"
                        value={formData.seaShipmentDate}
                        onChange={(v) =>
                          handleInputChange("seaShipmentDate", v)
                        }
                        placeholder="DD/MM/YYYY"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="VESSEL NO."
                        type="text"
                        value={formData.vesselNo}
                        onChange={(v) => handleInputChange("vesselNo", v)}
                        placeholder="Vessel number"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="ROUTE"
                        type="text"
                        value={formData.seaRoute}
                        onChange={(v) => handleInputChange("seaRoute", v)}
                        placeholder="Port of loading - Port of discharge"
                        showShortcut={false}
                      />
                    </div>
                    <div className="grid grid-cols-1">
                      <EditableFieldRow
                        number={0}
                        name="OTHER DETAILS"
                        type="text"
                        value={formData.seaOtherDetails}
                        onChange={(v) =>
                          handleInputChange("seaOtherDetails", v)
                        }
                        placeholder="Additional sea shipment details"
                        showShortcut={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {formData.multimodalRoute === "Road > Air > Road" && (
              <div className="border border-slate-200 bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200">
                <div
                  className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200 cursor-pointer select-none"
                  onClick={() => setAirExpanded(!airExpanded)}
                >
                  <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                    ✈️ Air Shipment Details
                  </span>
                  <button
                    type="button"
                    className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded font-bold text-sm"
                  >
                    {airExpanded ? "-" : "+"}
                  </button>
                </div>
                {airExpanded && (
                  <div className="p-4 space-y-4 text-xs animate-in fade-in duration-150">
                    <div className="flex flex-col w-full">
                      <EditableFieldRow
                        number={0}
                        name="AWB"
                        type="text"
                        value={formData.awbNo}
                        onChange={(v) => handleInputChange("awbNo", v)}
                        placeholder="Air Waybill number"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="DATE"
                        type="text"
                        value={formData.airDate}
                        onChange={(v) => handleInputChange("airDate", v)}
                        placeholder="DD/MM/YYYY"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="FLIGHT"
                        type="text"
                        value={formData.flightNo}
                        onChange={(v) => handleInputChange("flightNo", v)}
                        placeholder="Flight number"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="ROUTE / FLIGHT DETAILS"
                        type="text"
                        value={formData.airRoute}
                        onChange={(v) => handleInputChange("airRoute", v)}
                        placeholder="Airport of departure - Airport of arrival"
                        showShortcut={false}
                      />
                    </div>
                    <div className="grid grid-cols-1">
                      <EditableFieldRow
                        number={0}
                        name="OTHER DETAILS"
                        type="text"
                        value={formData.airOtherDetails}
                        onChange={(v) =>
                          handleInputChange("airOtherDetails", v)
                        }
                        placeholder="Additional air shipment details"
                        showShortcut={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {formData.multimodalRoute === "Road > Rail > Road" && (
              <div className="border border-slate-200 bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200">
                <div
                  className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200 cursor-pointer select-none"
                  onClick={() => setRailExpanded(!railExpanded)}
                >
                  <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                    🚂 Rail Shipment Details
                  </span>
                  <button
                    type="button"
                    className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded font-bold text-sm"
                  >
                    {railExpanded ? "-" : "+"}
                  </button>
                </div>
                {railExpanded && (
                  <div className="p-4 space-y-4 text-xs animate-in fade-in duration-150">
                    <div className="flex flex-col w-full">
                      <EditableFieldRow
                        number={0}
                        name="BOOKING"
                        type="text"
                        value={formData.bookingReference}
                        onChange={(v) =>
                          handleInputChange("bookingReference", v)
                        }
                        placeholder="Booking reference"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="RAILWAY RECEIPT (RR)"
                        type="text"
                        value={formData.railwayReceiptNo}
                        onChange={(v) =>
                          handleInputChange("railwayReceiptNo", v)
                        }
                        placeholder="RR number"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="DATE"
                        type="text"
                        value={formData.railDate}
                        onChange={(v) => handleInputChange("railDate", v)}
                        placeholder="DD/MM/YYYY"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="WAGON NO."
                        type="text"
                        value={formData.wagonNo}
                        onChange={(v) => handleInputChange("wagonNo", v)}
                        placeholder="Wagon number"
                        showShortcut={false}
                      />
                    </div>
                    <div className="flex flex-col w-full">
                      <EditableFieldRow
                        number={0}
                        name="ROUTE"
                        type="text"
                        value={formData.railRoute}
                        onChange={(v) => handleInputChange("railRoute", v)}
                        placeholder="From station - To station"
                        showShortcut={false}
                      />
                    </div>
                    <div className="grid grid-cols-1">
                      <EditableFieldRow
                        number={0}
                        name="OTHER DETAILS"
                        type="text"
                        value={formData.railOtherDetails}
                        onChange={(v) =>
                          handleInputChange("railOtherDetails", v)
                        }
                        placeholder="Additional rail shipment details"
                        showShortcut={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {formData.multimodalRoute === "Post / Courier" && (
              <div className="border border-slate-200 bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200">
                <div
                  className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200 cursor-pointer select-none"
                  onClick={() => setPostExpanded(!postExpanded)}
                >
                  <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                    📦 Post / Courier Details
                  </span>
                  <button
                    type="button"
                    className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded font-bold text-sm"
                  >
                    {postExpanded ? "-" : "+"}
                  </button>
                </div>
                {postExpanded && (
                  <div className="p-4 space-y-4 text-xs animate-in fade-in duration-150">
                    <div className="flex flex-col w-full">
                      <EditableFieldRow
                        number={0}
                        name="BOOKING WITH"
                        type="text"
                        value={formData.courierName}
                        onChange={(v) => handleInputChange("courierName", v)}
                        placeholder="Courier name"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="BOOKING NUMBER"
                        type="text"
                        value={formData.trackingNumber}
                        onChange={(v) => handleInputChange("trackingNumber", v)}
                        placeholder="Tracking / docket number"
                        showShortcut={false}
                      />
                      <EditableFieldRow
                        number={0}
                        name="BOOKING DATE"
                        type="text"
                        value={formData.courierBookingDate}
                        onChange={(v) =>
                          handleInputChange("courierBookingDate", v)
                        }
                        placeholder="DD/MM/YYYY"
                        showShortcut={false}
                      />
                    </div>
                    <div className="grid grid-cols-1">
                      <EditableFieldRow
                        number={0}
                        name="OTHER DETAILS"
                        type="text"
                        value={formData.courierOtherDetails}
                        onChange={(v) =>
                          handleInputChange("courierOtherDetails", v)
                        }
                        placeholder="Additional post/courier details"
                        showShortcut={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 7. LOSS & SURVEY DETAILS */}
        <FormSection
          title="LOSS & SURVEY DETAILS"
          icon={AlertTriangle}
          expanded={sections.lossSurvey}
          onToggle={() => toggleSection("lossSurvey")}
          progress={lossSurveyProgress.progress}
          progressText={`${lossSurveyProgress.filled}/${lossSurveyProgress.total}`}
        >
          <div className="p-4 bg-white space-y-2 text-xs">
            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                📅 Date & Spot Survey Timeline
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={20}
                  placeholder="DD/MM/YYYY"
                  name="DATE OF LOSS *"
                  type="text"
                  value={formData.dateOfLoss}
                  onChange={(v) => handleInputChange("dateOfLoss", v)}
                  showShortcut={false}
                />
                <EditableFieldRow
                  number={22}
                  placeholder="DD/MM/YYYY"
                  name="SPOT CONDUCTED?"
                  type="text"
                  value={formData.spotConducted}
                  onChange={(v) => handleInputChange("spotConducted", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={23}
                  name="SPOT CONDUCTED BY"
                  type="text"
                  value={formData.spotConductedBy}
                  onChange={(v) => handleInputChange("spotConductedBy", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={24}
                  placeholder="DD/MM/YYYY"
                  name="REACHED IN TOWN"
                  type="text"
                  value={formData.reachedInTown}
                  onChange={(v) => handleInputChange("reachedInTown", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={25}
                  placeholder="DD/MM/YYYY"
                  name="ARRIVAL AT DESTINATION"
                  type="text"
                  value={formData.arrivalAtDestination}
                  onChange={(v) => handleInputChange("arrivalAtDestination", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={26}
                  placeholder="DD/MM/YYYY"
                  name="DELIVERY / EXAMINATION"
                  type="text"
                  value={formData.deliveryExamination}
                  onChange={(v) => handleInputChange("deliveryExamination", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                📦 Cargo & Loss Assessment
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={21}
                  name="PLACE OF LOSS"
                  type="text"
                  value={formData.placeOfLoss}
                  onChange={(v) => handleInputChange("placeOfLoss", v)}
                  showShortcut={false}
                />
                <EditableFieldRow
                  number={27}
                  name="TOTAL ITEMS / QUANTITY"
                  type="text"
                  value={formData.totalItemsQuantity}
                  onChange={(v) => handleInputChange("totalItemsQuantity", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={28}
                  name="ENTIRE CARGO REACHED?"
                  type="select"
                  value={formData.entireCargoReached}
                  onChange={(v) => handleInputChange("entireCargoReached", v)}
                  options={[
                    {
                      value: "Yes – Whole Consignment Received",
                      label: "Yes – Whole Consignment Received",
                    },
                    { value: "No", label: "No" },
                  ]}
                  showShortcut={false}
                />
                <EditableFieldRow
                  number={29}
                  name="MISSING CARGO?"
                  type="text"
                  value={formData.missingCargo}
                  onChange={(v) => handleInputChange("missingCargo", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={30}
                  name="PERIL OF LOSS"
                  type="text"
                  value={formData.perilOfLoss}
                  onChange={(v) => handleInputChange("perilOfLoss", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={31}
                  name="NATURE OF LOSS"
                  type="text"
                  value={formData.natureOfLoss}
                  onChange={(v) => handleInputChange("natureOfLoss", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                📁 Survey & Investigation Details
              </div>
              <div className="flex flex-col w-full">
                <div className="md:col-span-2">
                  <EditableFieldRow
                    number={32}
                    name="PLACE OF FINAL SURVEY"
                    type="text"
                    value={formData.placeOfFinalSurvey}
                    onChange={(v) => handleInputChange("placeOfFinalSurvey", v)}
                    showShortcut={shortcutsVisible}
                  />
                </div>
                <EditableFieldRow
                  number={33}
                  name="FIR (IF ANY)"
                  type="text"
                  value={formData.firAny}
                  onChange={(v) => handleInputChange("firAny", v)}
                  placeholder="FIR No."
                  showShortcut={false}
                />
                <EditableFieldRow
                  number={34}
                  name="WITNESS(ES)"
                  type="text"
                  value={formData.witnesses}
                  onChange={(v) => handleInputChange("witnesses", v)}
                  placeholder="Name / contact of witness"
                  showShortcut={false}
                />
                <div className="md:col-span-2">
                  <EditableFieldRow
                    number={35}
                    name="CAUSE OF LOSS (DETAILED)"
                    type="text"
                    value={formData.causeOfLossDetailed}
                    onChange={(v) =>
                      handleInputChange("causeOfLossDetailed", v)
                    }
                    showShortcut={false}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                👤 Claimant / Carrier Representative
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={36}
                  name="CLAIMANT/CARRIER REPRESENTATIVE"
                  type="text"
                  value={formData.claimantRepresentative}
                  onChange={(v) =>
                    handleInputChange("claimantRepresentative", v)
                  }
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={37}
                  name="CONTACT"
                  type="text"
                  value={formData.claimantContact}
                  onChange={(v) => handleInputChange("claimantContact", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>
          </div>
        </FormSection>

        {/* 8. CARRIER DETAILS (Primary) */}
        <FormSection
          title="CARRIER DETAILS (Primary)"
          icon={Truck}
          expanded={sections.carrier}
          onToggle={() => toggleSection("carrier")}
          progress={carrierProgress.progress}
          progressText={`${carrierProgress.filled}/${carrierProgress.total}`}
        >
          <div className="p-4 bg-white space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Primary Vehicle Logging Layout
              </div>
              <div className="w-40">
                <Select
                  value={formData.transhipmentMode || "No Tranship."}
                  onValueChange={(val) =>
                    handleInputChange("transhipmentMode", val as any)
                  }
                >
                  <SelectTrigger className="h-9 text-xs border-slate-200 font-semibold bg-white rounded-lg focus:ring-2 focus:ring-slate-800">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="No Tranship.">No Tranship.</SelectItem>
                    <SelectItem value="Transhipment">Transhipment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                🚚 Vehicle Identification
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={38}
                  name="VEHICLE DETAIL"
                  type="text"
                  value={formData.vehicleDetail}
                  onChange={(v) => handleInputChange("vehicleDetail", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={39}
                  name="VEHICLE NUMBER"
                  type="text"
                  value={formData.vehicleNumber}
                  onChange={(v) => handleInputChange("vehicleNumber", v)}
                  showShortcut={false}
                />
                <EditableFieldRow
                  number={40}
                  name="REGISTERED ON"
                  type="text"
                  placeholder="DD/MM/YYYY"
                  value={formData.registeredOn}
                  onChange={(v) => handleInputChange("registeredOn", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                📋 Permits, Fitness & Capacity
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={41}
                  name="PERMIT DETAILS"
                  type="text"
                  value={formData.permitDetails}
                  onChange={(v) => handleInputChange("permitDetails", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={42}
                  name="FITNESS DETAILS"
                  type="text"
                  value={formData.fitnessDetails}
                  onChange={(v) => handleInputChange("fitnessDetails", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={43}
                  name="GVW (KG)"
                  type="text"
                  value={formData.gvwKg}
                  onChange={(v) => handleInputChange("gvwKg", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={44}
                  name="UNLADEN WEIGHT (KG)"
                  type="text"
                  value={formData.unladenWeightKg}
                  onChange={(v) => handleInputChange("unladenWeightKg", v)}
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={45}
                  name="PAYLOAD CAPACITY"
                  type="text"
                  value={formData.payloadCapacity}
                  onChange={(v) => handleInputChange("payloadCapacity", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                📝 Additional Notes
              </div>
              <div className="flex flex-col w-full">
                <div className="md:col-span-2">
                  <EditableFieldRow
                    number={46}
                    name="OTHER DETAILS"
                    type="text"
                    value={formData.carrierOtherDetails}
                    onChange={(v) =>
                      handleInputChange("carrierOtherDetails", v)
                    }
                    showShortcut={shortcutsVisible}
                  />
                </div>
              </div>
            </div>
          </div>
        </FormSection>

        {/* DYNAMIC SECONDARY CARRIER NESTED CARD — SHOWS IF TRANSHIPMENT SPECIFIED */}
        {formData.transhipmentMode === "Transhipment" && (
          <div className="mt-4 border border-slate-200 bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-200">
            <div
              className="flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-200 cursor-pointer select-none"
              onClick={() =>
                setSecondaryCarrierExpanded(!secondaryCarrierExpanded)
              }
            >
              <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1.5">
                🔄 TRANSHIPMENT (Secondary Carrier)
              </span>
              <button
                type="button"
                className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded font-bold text-sm"
              >
                {secondaryCarrierExpanded ? "-" : "+"}
              </button>
            </div>

            {secondaryCarrierExpanded && (
              <div className="p-4 space-y-2 text-xs animate-in fade-in duration-150">
                <div className="space-y-0">
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    🚚 Vehicle Identification
                  </div>
                  <div className="flex flex-col w-full">
                    <EditableFieldRow
                      number={47}
                      name="VEHICLE DETAIL (TRANS)"
                      type="text"
                      value={formData.secondaryVehicleDetail}
                      onChange={(v) =>
                        handleInputChange("secondaryVehicleDetail", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                    <EditableFieldRow
                      number={48}
                      name="VEHICLE NUMBER (TRANS)"
                      type="text"
                      value={formData.secondaryVehicleNumber}
                      onChange={(v) =>
                        handleInputChange("secondaryVehicleNumber", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                    <EditableFieldRow
                      number={49}
                      name="REGISTERED ON (TRANS)"
                      type="text"
                      value={formData.secondaryRegisteredOn}
                      onChange={(v) =>
                        handleInputChange("secondaryRegisteredOn", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                  </div>
                </div>

                <div className="space-y-0">
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    📋 Permits, Fitness & Capacity
                  </div>
                  <div className="flex flex-col w-full">
                    <EditableFieldRow
                      number={50}
                      name="PERMIT DETAILS (TRANS)"
                      type="text"
                      value={formData.secondaryPermitDetails}
                      onChange={(v) =>
                        handleInputChange("secondaryPermitDetails", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                    <EditableFieldRow
                      number={51}
                      name="FITNESS DETAILS (TRANS)"
                      type="text"
                      value={formData.secondaryFitnessDetails}
                      onChange={(v) =>
                        handleInputChange("secondaryFitnessDetails", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                    <EditableFieldRow
                      number={52}
                      name="GVW (TRANS) (KG)"
                      type="text"
                      value={formData.secondaryGvwKg}
                      onChange={(v) => handleInputChange("secondaryGvwKg", v)}
                      showShortcut={shortcutsVisible}
                    />
                    <EditableFieldRow
                      number={53}
                      name="UNLADEN WEIGHT (TRANS) (KG)"
                      type="text"
                      value={formData.secondaryUnladenWeightKg}
                      onChange={(v) =>
                        handleInputChange("secondaryUnladenWeightKg", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                    <EditableFieldRow
                      number={54}
                      name="PAYLOAD CAPACITY (TRANS)"
                      type="text"
                      value={formData.secondaryPayloadCapacity}
                      onChange={(v) =>
                        handleInputChange("secondaryPayloadCapacity", v)
                      }
                      showShortcut={shortcutsVisible}
                    />
                  </div>
                </div>

                <div className="space-y-0">
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    📝 Additional Notes
                  </div>
                  <div className="flex flex-col w-full">
                    <div className="md:col-span-2">
                      <EditableFieldRow
                        number={55}
                        name="OTHER DETAILS (TRANS)"
                        type="text"
                        value={formData.secondaryCarrierOtherDetails}
                        onChange={(v) =>
                          handleInputChange("secondaryCarrierOtherDetails", v)
                        }
                        showShortcut={shortcutsVisible}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 9. COVERAGE / WARRANTIES / CONDITION NOTE */}
        <FormSection
          title="COVERAGE / WARRANTIES / CONDITION NOTE"
          icon={ShieldCheck}
          expanded={sections.coverage}
          onToggle={() => toggleSection("coverage")}
          progress={coverageProgress.progress}
          progressText={`${coverageProgress.filled}/${coverageProgress.total}`}
        >
          <div className="p-4 bg-white space-y-2 text-xs">
            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                🛣️ Transit Clause Assessment
              </div>
              <div className="grid grid-cols-1">
                <EditableFieldRow
                  number={coverageStartNumber}
                  name="COMMENT ON TRANSIT CLAUSE"
                  type="text"
                  value={formData.commentOnTransitClause}
                  onChange={(v) =>
                    handleInputChange("commentOnTransitClause", v)
                  }
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                🛡️ Roadworthiness
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={coverageStartNumber + 1}
                  name="CARRIER ROADWORTHINESS?"
                  type="text"
                  value={formData.carrierRoadworthiness}
                  onChange={(v) =>
                    handleInputChange("carrierRoadworthiness", v)
                  }
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={coverageStartNumber + 2}
                  name="CARGO ROADWORTHINESS?"
                  type="text"
                  value={formData.cargoRoadworthiness}
                  onChange={(v) => handleInputChange("cargoRoadworthiness", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>

            <div className="space-y-0">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1">
                📌 Exclusions & Final Conclusion
              </div>
              <div className="flex flex-col w-full">
                <EditableFieldRow
                  number={coverageStartNumber + 3}
                  name="EXCLUSION & BREACH OF WARRANTY?"
                  type="text"
                  value={formData.exclusionBreachOfWarranty}
                  onChange={(v) =>
                    handleInputChange("exclusionBreachOfWarranty", v)
                  }
                  showShortcut={shortcutsVisible}
                />
                <EditableFieldRow
                  number={coverageStartNumber + 4}
                  name="FINAL NOTE"
                  type="text"
                  value={formData.finalNote}
                  onChange={(v) => handleInputChange("finalNote", v)}
                  showShortcut={shortcutsVisible}
                />
              </div>
            </div>
          </div>
        </FormSection>

        {allCollapsed && (
          <div className="text-center py-8 px-4 text-[#7f8c8d] italic bg-[#f8f9fa] rounded-b-lg">
            <Info className="w-8 h-6 mx-auto mb-2.5 text-[#bdc3c7]" />
            <p className="text-sm mb-2">All sections are currently collapsed</p>
            <p className="text-xs text-[#95a5a6]">
              Click on any section header to expand it
            </p>
          </div>
        )}

        {/* Actions Footer */}
        <div className="flex justify-between items-center p-4 border-t border-[#e0e0e0] bg-[#f8f9fa] gap-4">
          <Button
            className="bg-gradient-to-r from-[#95a5a6] to-[#7f8c8d] text-white shadow-sm"
            onClick={() => setShowResetDialog(true)}
          >
            <RotateCcw className="w-4 h-4 mr-1.5" /> Reset Form
          </Button>
          <Button
            className="bg-gradient-to-r from-[#3498db] to-[#2980b9] text-white shadow-sm"
            onClick={handleSave}
          >
            <Save className="w-4 h-4 mr-1.5" /> Save/Edit
          </Button>
        </div>
      </div>
      {/* ═════════════════════════════════════════════════════════════ */}
      {/* sidebar

      {/* 🔘 Floating Trigger Button in Bottom Right Corner */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => setIsReportSidebarOpen(true)}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold p-3 rounded-full shadow-lg transition-all transform hover:scale-105 flex items-center gap-2 text-xs uppercase tracking-wider outline-none border-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Report Incident
        </button>
      </div>
      <MarineReportMetadataSidebar 
        isOpen={isReportSidebarOpen} 
        onClose={() => setIsReportSidebarOpen(false)} 
        cattleIntimationGenId={Number(cattleIntimationGenId)}
        parentFormData={formData}      
        parentInvoices={invoices}      
        parentEwayBills={ewayBills}   
        parentGrLrItems={grLrItems}   
        referenceNo={currentIntimationData?.metaData?.referenceNo || ""}
      />
      {/* ═════════════════════════════════════════════════════════════ */}

      {/* Reset Confirmation */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-600">
              <RotateCcw className="w-5 h-5" /> Reset Form Confirmation
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Are you sure you want to reset the form? All unsaved changes will
              be lost and restored to original server database entries.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowResetDialog(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setFormData(originalFormData);
                setShowResetDialog(false);
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              Reset Form
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    
    </fieldset>
    </div>
  );
}

// ==================== INTERNAL HELPER RENDERING COMPONENTS ====================

interface FormSectionProps {
  title: string;
  icon: React.ElementType;
  expanded: boolean;
  onToggle: () => void;
  progress: number;
  progressText: string;
  children: React.ReactNode;
}

function FormSection({
  title,
  icon: Icon,
  expanded,
  onToggle,
  progress,
  progressText,
  children,
}: FormSectionProps) {
  const progressColor =
    progress === 100
      ? "from-[#2ecc71] to-[#27ae60]"
      : "from-[#e74c3c] to-[#c0392b]";
  const textColor = progress === 100 ? "text-[#27ae60]" : "text-[#e74c3c]";
  const bgColor =
    progress === 100
      ? "bg-[rgba(46,204,113,0.15)] border-[rgba(46,204,113,0.3)]"
      : "bg-[rgba(231,76,60,0.15)] border-[rgba(231,76,60,0.3)]";

  return (
    <div>
      <div
        className={`flex justify-between items-center text-sm px-3 py-2.5 cursor-pointer transition-all duration-300 relative ${expanded ? "bg-gradient-to-r from-[#e8f4fd] to-[#f0f8ff] border-b border-[#d0e6f7]" : "bg-[#f8f9fa] border-b border-[#e0e0e0]"}`}
        onClick={onToggle}
      >
        <div className="flex items-center flex-grow">
          <Icon className="w-3.5 h-3.5 mr-2 text-[#3498db]" />
          <span className="text-[#2c3e50] font-bold">{title}</span>
          <span
            className={`ml-2.5 text-xs font-bold ${textColor} ${bgColor} px-1.5 py-0.5 rounded-lg border`}
          >
            {progressText}
          </span>
        </div>
        <div className="w-[40px] flex justify-center flex-shrink-0">
          <button className="bg-[#3498db] text-white w-7 h-7 flex items-center justify-center rounded font-bold">
            {expanded ? "-" : "+"}
          </button>
        </div>
        <div
          className={`absolute bottom-0 left-0 h-[3px] bg-gradient-to-r ${progressColor} transition-all duration-500`}
          style={{ width: `${progress}%` }}
        />
      </div>
      {expanded && <div>{children}</div>}
    </div>
  );
}

interface EditableFieldRowProps {
  number: number;
  name: string;
  showShortcut: boolean;
  type: "text" | "select";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options?: { value: string; label: string }[];
  important?: boolean;
}

function EditableFieldRow({
  number,
  name,
  showShortcut,
  type,
  value,
  onChange,
  placeholder,
  options,
  important = false,
}: EditableFieldRowProps) {
  return (
    <div className="flex items-center border-b border-[#f0f0f0] min-h-[28px] hover:bg-[#f8f9fa] transition-colors w-full">
      {/* 1. Index Serial Indicator Prefix Column */}
      <div className="w-[0.5in] text-center flex-shrink-0 px-1 text-xs text-[#7f8c8d] font-bold">
        {number > 0 ? number : ""}
      </div>

      {/* 2. Left Label Area Section Header */}
      <div
        className={`text-left flex-shrink-0 px-1 text-xs transition-all duration-300 ${important ? "font-bold text-[#800020]" : "font-semibold text-[#2c3e50]"}`}
        style={{ width: showShortcut ? "2in" : "2.5in" }}
      >
        {name.replace(" *", "")}{" "}
        {important && <span className="text-red-500">*</span>}
      </div>

      {/* 3. Input Element Field Wrapper */}
      <div
        className="flex-shrink-0 px-1 transition-all duration-300 flex-grow"
        style={{ width: showShortcut ? "2.75in" : "3.5in", maxWidth: "450px" }} // Restricts field width to match Cattle
      >
        {type === "select" ? (
          <Select value={value} onValueChange={onChange}>
            <SelectTrigger className="h-[26px] text-xs border-[#ddd] focus:border-[#3498db] focus:ring-1 focus:ring-[#3498db] placeholder:text-[#adb5bd] placeholder:opacity-60 bg-white rounded-none">
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {options?.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="text-xs"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="h-[26px] text-xs px-1.5 border-[#ddd] focus:border-[#3498db] focus:ring-1 focus:ring-[#3498db] placeholder:text-[#adb5bd] placeholder:opacity-60 bg-white rounded-none w-full"
          />
        )}
      </div>

      {/* 4. Optional Right Margin Column Spacer */}
      <div className="w-[40px] flex-shrink-0" />
    </div>
  );
}
