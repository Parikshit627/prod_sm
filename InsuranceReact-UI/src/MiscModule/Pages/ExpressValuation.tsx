import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import {
  Download,
  FileText,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "../../api-constants/baseUrls";

/**
 * Express Automobile valuation report UI.
 * This component is intentionally independent from the existing InspectionValuation flow.
 * It provides an editable report and downloads a multi-page A4 PDF matching the supplied
 * Express Automobile valuation report. Backend persistence can be connected via onSave.
 */

export interface ExpressValuationProps {
  surveyId?: string;
  referenceNo?: string;
  inspectionGenId?: string | number;
  onSave?: (data: ExpressValuationData) => Promise<void> | void;
}

interface PhotoEntry {
  id: string;
  label: string;
  dataUrl: string;
  fileName: string;
}

export interface ExpressValuationData {
  reportNumber: string;
  registrationNumber: string;
  vehicleModel: string;
  reportRequestedBy: string;
  conditionRating: string;
  odometer: string;
  transmission: string;
  valuationPrice: string;
  appointmentDate: string;
  appointingAuthority: string;
  inspectionDateTime: string;
  inspectionPlace: string;
  ownerName: string;
  permanentAddress: string;
  hpaBank: string;
  registrationDate: string;
  registrationRto: string;
  rcStatus: string;
  ownerSerialNo: string;
  manufacturingDate: string;
  make: string;
  model: string;
  color: string;
  fuel: string;
  chassisNumber: string;
  fuelNorms: string;
  engineNumber: string;
  engineCc: string;
  vehicleCategory: string;
  permitNumber: string;
  vehicleClass: string;
  permitIssueDate: string;
  bodyType: string;
  permitValidFrom: string;
  rcFitnessValidity: string;
  permitValidTo: string;
  rcTaxValidity: string;
  permitType: string;
  insurancePolicyNumber: string;
  rcStatusAsOn: string;
  insuranceValidity: string;
  blacklistStatus: string;
  vehicleLife: string;
  inspectionStatement: string;
  declarationOne: string;
  declarationTwo: string;
  declarationThree: string;
  conclusion: string;
  engineerName: string;
  engineerTitle: string;
}

const INITIAL_DATA: ExpressValuationData = {
  reportNumber: "",
  registrationNumber: "",
  vehicleModel: "",
  reportRequestedBy: "",
  conditionRating: "",
  odometer: "",
  transmission: "",
  valuationPrice: "",
  appointmentDate: "",
  appointingAuthority: "",
  inspectionDateTime: "",
  inspectionPlace: "",
  ownerName: "",
  permanentAddress: "",
  hpaBank: "",
  registrationDate: "",
  registrationRto: "",
  rcStatus: "",
  ownerSerialNo: "",
  manufacturingDate: "",
  make: "",
  model: "",
  color: "",
  fuel: "",
  chassisNumber: "",
  fuelNorms: "",
  engineNumber: "",
  engineCc: "",
  vehicleCategory: "",
  permitNumber: "",
  vehicleClass: "",
  permitIssueDate: "",
  bodyType: "",
  permitValidFrom: "",
  rcFitnessValidity: "",
  permitValidTo: "",
  rcTaxValidity: "",
  permitType: "",
  insurancePolicyNumber: "",
  rcStatusAsOn: "",
  insuranceValidity: "",
  blacklistStatus: "",
  vehicleLife: "",
  inspectionStatement:
    "Physical Life, Profit Life, considering down time, considering safety, consider efficiency, the application of life and with above said critical factors economic life cycle of uses life: - (05) year to (05) month’s years were verified. ",
  declarationOne:
    "The said vehicle was inspected & monitors the condition and observed the parameters to satisfy the present condition. It was found that there were no damages in the vehicle and other operation technical parameters were within the limit of acceptance of Engineering standard & road worthy condition as on date. ",
  declarationTwo:
    "I hereby confirm and declare that above mentioned identification details of the vehicle as well as that of damages o the vehicle noted by the inspecting official are correct. Nothing has been hidden/undisclosed. ",
  declarationThree:
    "I further confirm & declare that the motor Vehicle proposed or insurance after a break in cover has not met with any accident giving rise to any claim by a Third Party for injury or death caused to any Person/property/insured vehicle during the period following the expiry of a previous insurance, till the moment it is proposed for insurance. I also agree that damages mentioned above shall be excluded in the event of any claim being lodged. ",
  conclusion:
    "The undersigned feels that the above Price is reasonable & this inspection/valuation report is issued without prejudice & verification of physical performance & outside observation and verification of same age vehicle in the all over India at any District. ",
  engineerName: "AMIT KUMAR GUPTA",
  engineerTitle: "AUTOMOBILE ENGINEER",
};

const CHECKLIST_DEFAULTS = [
  "Fr. Wind Shield Glass",
  "Rr. Wind Shield Glass",
  "Fr. Fender RH",
  "Fr. Fender LH",
  "Fr. Door RH",
  "Fr. Door LH",
  "Rr. Door RH",
  "Rr. Door LH",
  "Fr. Bumper",
  "Rr. Bumper",
  "Rr. Qtr. Panel RH",
  "Rr. Qtr. Panel LH",
  "Bonnet",
  "Chassis Number",
  "Running Board RH",
  "Running Board LH",
  "Head Light RH & LH",
  "Tail Lamp RH & LH",
  "Roof & Roof Glass",
  "Fr. Body Panel",
  "Rr. Door Glass RH & LH",
  "TW. Fr. Indicator Lamp RH & LH",
  "TW. Rr. Indicator Lamp RH & LH",
  "Engine Grill",
  "Load Body",
  "Fr./Rr. Alloy/Spoke Rim",
  "Fr. & Rr. Disc/Drum Brake",
  "Engine Condition",
  "RPM Meter",
  "Axle Configuration",
  "Radiator/Condenser",
  "Transmission",
  "Suspension",
  "Ignition System",
  "Steering Linkage",
  "Brake",
  "Wiring Harness & Sensor",
  "Clutch",
  "Diesel/Petrol Pump",
  "Dash Board & Cowl",
  "Brake Pedal/Clutch/Accelerator",
  "Battery",
  "Starter Motor",
  "Alternator",
  "Differential",
  "Load Body Type/Build",
  "No of Tyres",
  "Tyres Life",
  "Turbo System",
  "Cabin",
  "Driver Seat",
  "Fuel Tank",
  "Visor",
  "Handle",
  "Side View Mirror RH",
  "Side View Mirror LH",
];

const inputClass = "ev-input";
const textOrDash = (value?: string) => value?.trim() || "—";

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="ev-field">
      <span>{label}</span>
      <input
        className={inputClass}
        type={type}
        value={value}
        placeholder={placeholder || label}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function UploadArea({
  title,
  multiple = true,
  onFiles,
}: {
  title: string;
  multiple?: boolean;
  onFiles: (files: FileList | null) => void;
}) {
  return (
    <label className="ev-upload">
      <Upload size={18} />
      <strong>{title}</strong>
      <small>
        Click to upload {multiple ? "one or more images" : "an image"}
      </small>
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export default function ExpressValuation({
  surveyId,
  referenceNo,
  inspectionGenId,
  onSave,
}: ExpressValuationProps) {
  const [data, setData] = useState<ExpressValuationData>(() => ({
    ...INITIAL_DATA,
    reportNumber: referenceNo || surveyId || "",
    registrationNumber: "",
  }));
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [inspectionCards, setInspectionCards] = useState<
    Array<{
      cardName: string;
      fields: Array<{
        fieldName: string;
        fieldValue: string;
        isActive?: boolean;
      }>;
    }>
  >([]);
  const [isLoadingInspection, setIsLoadingInspection] = useState(false);
  const [inspectionError, setInspectionError] = useState("");
  const [isLoadingSavedPhotos, setIsLoadingSavedPhotos] = useState(false);
  const [savedPhotoError, setSavedPhotoError] = useState<string>("");
  const [logo, setLogo] = useState("");
  const [signature, setSignature] = useState("");
  const [stamp, setStamp] = useState("");
  const [chassisImage, setChassisImage] = useState("");
  const [rcImages, setRcImages] = useState<PhotoEntry[]>([]);
  const [checklist, setChecklist] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      CHECKLIST_DEFAULTS.map((item) => [item, "GOOD CONDITION"]),
    ),
  );
  const [busy, setBusy] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Load inspection master details and the saved inspection sheet for this report.
  useEffect(() => {
    const id = String(inspectionGenId || "").trim();
    const ref = String(referenceNo || surveyId || "").trim();
    if (!id || !ref) {
      setInspectionError("InspectionGenId or reference number is missing.");
      return;
    }
    const controller = new AbortController();
    let cancelled = false;
    const loadInspection = async () => {
      setIsLoadingInspection(true);
      setInspectionError("");
      try {
        const [detailsResponse, sheetResponse] = await Promise.all([
          axios.get(
            `${API_BASE_URL}/inspection/getInspectionDetails`,
            {
              params: { InspectionGenId: id, referenceNo: ref },
              signal: controller.signal,
            },
          ),
          axios.get(
            `${API_BASE_URL}/inspection/getInspectionSheet`,
            {
              params: { inspectionGenId: id, cardType: "PRIVATE" },
              signal: controller.signal,
            },
          ),
        ]);
        if (cancelled) return;
        const v = detailsResponse.data?.data || {};
        const mapped: Partial<ExpressValuationData> = {
          reportNumber: v.metaData?.referenceNo || ref,
          registrationNumber: v.registrationNumber || v.tempRegNumber || "",
          vehicleModel: [v.make, v.model, v.variant].filter(Boolean).join(" "),
          reportRequestedBy: v.assigningBankName || v.assigningBank || "",
          odometer: String(v.odometer ?? ""),
          appointmentDate: v.assignmentDate
            ? String(v.assignmentDate).slice(0, 10)
            : "",
          appointingAuthority: v.assigningBankName || v.assigningBank || "",
          inspectionDateTime: v.assignmentDate
            ? new Date(v.assignmentDate).toLocaleString()
            : "",
          inspectionPlace: v.branch || v.assigningBankAddress || "",
          ownerName: v.ownerName || "",
          permanentAddress: v.ownerAddress || "",
          hpaBank: v.hypothecation ? v.hypothecatingBank || "Yes" : "No",
          registrationDate: v.registrationDate
            ? String(v.registrationDate).slice(0, 10)
            : "",
          registrationRto: v.branch || "",
          rcStatus: v.tempRegNumber ? "Temporary registration available" : "",
          make: v.make || "",
          model: v.model || "",
          color: v.color || "",
          fuel: v.fuelType || "",
          chassisNumber: v.chassisNumber || "",
          engineNumber: v.engineNumber || "",
          vehicleCategory: v.vehicleCategory || "",
          bodyType: v.bodyType || "",
          engineerName: v.surveyor || INITIAL_DATA.engineerName,
          engineerTitle: "AUTOMOBILE ENGINEER",
        };
        setData((old) => ({ ...old, ...mapped }));
        const sheet = sheetResponse.data?.data;
        setInspectionCards(Array.isArray(sheet?.cards) ? sheet.cards : []);
        const nextChecklist: Record<string, string> = {};
        (Array.isArray(sheet?.cards) ? sheet.cards : []).forEach(
          (card: any) => {
            (card.fields || []).forEach((field: any) => {
              if (field.isActive !== false)
                nextChecklist[field.fieldName] = field.fieldValue || "";
            });
          },
        );
        if (Object.keys(nextChecklist).length)
          setChecklist((old) => ({ ...old, ...nextChecklist }));
      } catch (error: any) {
        if (
          cancelled ||
          error?.name === "CanceledError" ||
          error?.code === "ERR_CANCELED"
        )
          return;
        console.error("Failed to load inspection details/sheet", error);
        setInspectionError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to load inspection details.",
        );
      } finally {
        if (!cancelled) setIsLoadingInspection(false);
      }
    };
    void loadInspection();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [inspectionGenId, referenceNo, surveyId]);

  // Automatically load already-saved inspection photos for this report reference.
  // The API returns Base64 image data, which we convert into browser image URLs.
  useEffect(() => {
    const documentReference = (referenceNo || surveyId || "").trim();
    if (!documentReference) {
      setSavedPhotoError(
        "Reference number is missing; saved photos cannot be loaded.",
      );
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const fetchSavedPhotos = async () => {
      setIsLoadingSavedPhotos(true);
      setSavedPhotoError("");
      try {
        const response = await axios.get(
          `${API_BASE_URL}/restore/fetchFileFromFileSystem`,
          {
            params: {
              referenceNo: documentReference,
              type: "images",
              page: 0,
              size: 10000,
            },
            signal: controller.signal,
          },
        );

        if (cancelled) return;
        const records = Array.isArray(response.data?.data)
          ? response.data.data
          : Array.isArray(response.data?.result)
            ? response.data.result
            : [];

        const savedPhotos: PhotoEntry[] = records
          .filter((item: any) =>
            Boolean(item?.base64Data || item?.url || item?.dataUrl),
          )
          .map((item: any, index: number) => {
            const docType = String(item?.docType || "png")
              .toLowerCase()
              .replace(/^image\//, "");
            const mimeType = docType === "jpg" ? "jpeg" : docType;
            const base64 = String(item?.base64Data || "").replace(
              /^data:image\/[^;]+;base64,/i,
              "",
            );
            const dataUrl =
              item?.dataUrl ||
              item?.url ||
              (base64 ? `data:image/${mimeType};base64,${base64}` : "");
            const fileName = String(
              item?.docName ||
                item?.fileName ||
                `inspection-photo-${index + 1}.${docType}`,
            );
            return {
              id: String(
                item?.id || item?.docName || `saved-inspection-photo-${index}`,
              ),
              label: String(
                item?.uploadType ||
                  item?.caption ||
                  fileName.replace(/\.[^.]+$/, ""),
              ),
              dataUrl,
              fileName,
            };
          })
          .filter((photo) => Boolean(photo.dataUrl));

        setPhotos(savedPhotos);
        if (savedPhotos.length === 0) {
          setSavedPhotoError(
            "No saved inspection photos were found for this reference number.",
          );
        }
      } catch (error: any) {
        if (
          cancelled ||
          error?.name === "CanceledError" ||
          error?.code === "ERR_CANCELED"
        )
          return;
        console.error("Failed to fetch saved Express valuation photos:", error);
        setSavedPhotoError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to fetch saved inspection photos.",
        );
      } finally {
        if (!cancelled) setIsLoadingSavedPhotos(false);
      }
    };

    void fetchSavedPhotos();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [referenceNo, surveyId]);

  const update = (key: keyof ExpressValuationData, value: string) =>
    setData((old) => ({ ...old, [key]: value }));
  const addImages = (files: FileList | null, kind: "photos" | "rc") => {
    if (!files?.length) return;
    const chosen = Array.from(files);
    if (chosen.some((file) => file.size > 8 * 1024 * 1024)) {
      toast.error("Each image must be 8 MB or smaller.");
      return;
    }
    Promise.all(
      chosen.map(
        (file) =>
          new Promise<PhotoEntry>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                label: file.name.replace(/\.[^.]+$/, ""),
                dataUrl: String(reader.result || ""),
                fileName: file.name,
              });
            reader.onerror = () =>
              reject(new Error(`Unable to read ${file.name}`));
            reader.readAsDataURL(file);
          }),
      ),
    )
      .then((entries) =>
        kind === "photos"
          ? setPhotos((old) => [...old, ...entries])
          : setRcImages((old) => [...old, ...entries]),
      )
      .catch(() => toast.error("Unable to load one or more images."));
  };

  const photoSections = useMemo(() => {
    const groups: PhotoEntry[][] = [];
    for (let i = 0; i < photos.length; i += 8)
      groups.push(photos.slice(i, i + 8));
    return groups;
  }, [photos]);

  const handleSave = async () => {
    if (!reportRef.current || busy) return;

    setBusy(true);

    try {
      await onSave?.(data);

      const element = reportRef.current;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 5;
      const printableW = pageW - margin * 2;
      const printableH = pageH - margin * 2;

      // Wait for all report images to finish loading.
      await Promise.all(
        Array.from(element.querySelectorAll("img")).map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.onload = () => resolve();
                img.onerror = () => resolve();
              }),
        ),
      );

      // Each .ev-paper becomes one A4 PDF page.
      const pages = Array.from(
        element.querySelectorAll<HTMLElement>(".ev-paper"),
      );

      if (pages.length === 0) {
        throw new Error(
          'No report pages found. Check that the report uses className="ev-paper".',
        );
      }

      for (let index = 0; index < pages.length; index++) {
        const pageElement = pages[index];

        const canvas = await html2canvas(pageElement, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: "#ffffff",
          scrollX: 0,
          scrollY: 0,
          onclone: (doc) => {
            const clonedPage =
              doc.querySelectorAll<HTMLElement>(".ev-paper")[index];

            if (!clonedPage) return;

            clonedPage.style.width = "194mm";
            clonedPage.style.maxWidth = "none";
            clonedPage.style.margin = "0";
            clonedPage.style.padding = "8mm";
            clonedPage.style.boxSizing = "border-box";
            clonedPage.style.boxShadow = "none";
            clonedPage.style.background = "#ffffff";
            clonedPage.style.breakBefore = "auto";
            clonedPage.style.pageBreakBefore = "auto";

            clonedPage.querySelectorAll<HTMLElement>("*").forEach((el) => {
              const styles = doc.defaultView?.getComputedStyle(el);
              if (!styles) return;

              (
                [
                  "color",
                  "backgroundColor",
                  "borderTopColor",
                  "borderRightColor",
                  "borderBottomColor",
                  "borderLeftColor",
                ] as const
              ).forEach((prop) => {
                const value = styles[prop];

                if (value?.includes("oklch")) {
                  const cssProp = prop.replace(
                    /[A-Z]/g,
                    (m) => `-${m.toLowerCase()}`,
                  );

                  el.style.setProperty(
                    cssProp,
                    prop === "color" ? "#111827" : "#ffffff",
                    "important",
                  );
                }
              });
            });
          },
        });

        const fitScale = Math.min(
          printableW / canvas.width,
          printableH / canvas.height,
        );

        const imageW = canvas.width * fitScale;
        const imageH = canvas.height * fitScale;

        const x = (pageW - imageW) / 2;
        const y = margin;

        if (index > 0) {
          pdf.addPage("a4", "portrait");
        }

        pdf.addImage(
          canvas.toDataURL("image/jpeg", 0.95),
          "JPEG",
          x,
          y,
          imageW,
          imageH,
          undefined,
          "FAST",
        );
      }

      const filename = `Express_Valuation_${(
        data.registrationNumber ||
        inspectionGenId ||
        "report"
      ).replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;

      pdf.save(filename);

      toast.success(
        `Express valuation PDF downloaded with ${pages.length} A4 pages.`,
      );
    } catch (err) {
      console.error("Express valuation PDF generation failed", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to generate the valuation PDF.",
      );
    } finally {
      setBusy(false);
    }
  };

  const setSingleImage = (
    fileList: FileList | null,
    setter: (value: string) => void,
  ) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Image must be 8 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result || ""));
    reader.onerror = () => toast.error("Unable to read the selected image.");
    reader.readAsDataURL(file);
  };

  const vehicleDetailRows: [
    string,
    keyof ExpressValuationData,
    string,
    keyof ExpressValuationData,
  ][] = [
    ["Reg.No", "registrationNumber", "Reg. Date", "registrationDate"],
    ["Reg. RTO", "registrationRto", "RC Status", "rcStatus"],
    ["Owner SL. No.", "ownerSerialNo", "Mfg. Date", "manufacturingDate"],
    ["Vehicle Make", "make", "Vehicle Model", "model"],
    ["Color", "color", "Fuel", "fuel"],
    ["Chassis No.", "chassisNumber", "Fuel Norms", "fuelNorms"],
    ["Engine No.", "engineNumber", "Engine C.C.", "engineCc"],
    ["Vehicle Category", "vehicleCategory", "Permit No.", "permitNumber"],
    [
      "Vehicle Class Description",
      "vehicleClass",
      "Permit Issue Date",
      "permitIssueDate",
    ],
    ["Body Type", "bodyType", "Permit Valid from Date", "permitValidFrom"],
    [
      "RC Fitness Validity",
      "rcFitnessValidity",
      "Permit Valid up to Date",
      "permitValidTo",
    ],
    ["RC Tax Validity", "rcTaxValidity", "Permit Type", "permitType"],
    [
      "Insurance Policy Number",
      "insurancePolicyNumber",
      "RC Status as on",
      "rcStatusAsOn",
    ],
    [
      "Insurance Validity",
      "insuranceValidity",
      "Blacklist Status",
      "blacklistStatus",
    ],
  ];

  return (
    <div className="ev-shell">
      <style>{`
        .ev-shell{font-family:Arial,Helvetica,sans-serif;color:#172033;background:#f3f5f9;padding:20px;min-height:100%;}
        .ev-photo-status{max-width:194mm;margin:0 auto 12px;padding:10px 14px;background:#fff;border:1px solid #dce2eb;border-radius:8px;font-size:13px;color:#334155}.ev-photo-error{color:#b91c1c}.ev-editable{outline:none;min-width:20px;display:inline-block;border-bottom:1px dashed transparent}.ev-editable:focus{border-bottom-color:#2563eb;background:#eff6ff}.ev-photo-status{max-width:194mm;margin:0 auto 12px;padding:10px 14px;background:#fff;border:1px solid #dce2eb;border-radius:8px;font-size:13px;color:#334155}.ev-photo-error{color:#b91c1c}.ev-editable{outline:none;min-width:20px;display:inline-block;border-bottom:1px dashed transparent}.ev-editable:focus{border-bottom-color:#2563eb;background:#eff6ff}.ev-toolbar{max-width:1100px;margin:0 auto 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:#fff;border:1px solid #dce2eb;border-radius:12px;padding:14px 18px;}
        .ev-toolbar h2{margin:0;font-size:18px;color:#12336b}.ev-toolbar p{margin:4px 0 0;font-size:12px;color:#64748b}
        .ev-button{border:1px solid #cbd5e1;background:white;color:#172033;border-radius:7px;padding:9px 13px;display:inline-flex;align-items:center;gap:7px;cursor:pointer;font-weight:700;font-size:13px}.ev-button.primary{background:#153b76;border-color:#153b76;color:#fff}.ev-button:disabled{opacity:.6;cursor:wait}
        .ev-editor{max-width:1100px;margin:0 auto 18px;background:white;border:1px solid #dce2eb;border-radius:12px;padding:18px;}
        .ev-editor h3{font-size:15px;color:#163b75;margin:0 0 14px;border-bottom:1px solid #e2e8f0;padding-bottom:8px}.ev-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.ev-field{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:#475569}.ev-input,.ev-textarea,.ev-select{box-sizing:border-box;width:100%;border:1px solid #cbd5e1;border-radius:6px;padding:9px;font:400 13px Arial;color:#111827;background:#fff;min-width:0}.ev-textarea{min-height:76px;resize:vertical}.ev-wide{grid-column:1/-1}.ev-upload{border:1px dashed #94a3b8;background:#f8fafc;border-radius:9px;padding:15px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#334155;cursor:pointer;text-align:center}.ev-upload small{color:#64748b}.ev-upload input{display:none}.ev-image-preview{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}.ev-image-thumb{width:115px;position:relative;border:1px solid #dbe2ea;padding:5px;border-radius:6px;font-size:10px;overflow-wrap:anywhere}.ev-image-thumb img{width:100%;height:76px;object-fit:cover}.ev-remove{position:absolute;right:4px;top:4px;border:0;border-radius:4px;background:#fff;color:#b91c1c;padding:4px;cursor:pointer}
        .ev-paper{background:white;width:194mm;max-width:100%;margin:0 auto 22px;padding:8mm;box-sizing:border-box;box-shadow:0 3px 16px #0f172a12;color:#111;font-size:10pt;line-height:1.3}.ev-company-header{border:1px solid #222;display:grid;grid-template-columns:25% 50% 25%;align-items:center;min-height:25mm;padding:5px;gap:6px}.ev-logo-box{height:22mm;display:flex;align-items:center;justify-content:center;overflow:hidden}.ev-logo-box img{max-width:100%;max-height:100%;object-fit:contain}.ev-logo-fallback{font-weight:900;color:#a34b12;text-align:center;font-size:15px}.ev-company-center{text-align:center}.ev-company-center h1{font-size:16px;line-height:1.15;color:#12356d;margin:0 0 6px}.ev-company-center p{margin:2px 0;font-size:9px;font-weight:700}.ev-engineer{text-align:center;font-size:9px}.ev-engineer strong,.ev-engineer span{display:block}.ev-report-title{font-weight:900;text-align:center;font-size:15px;background:#fff200;display:table;margin:5px auto 9px;padding:3px 8px}.ev-report-meta{border:1px solid #222;padding:5px;font-size:10px;font-weight:700;display:flex;justify-content:space-between;gap:10px}.ev-report-meta .ev-model{display:block;margin-top:3px}.ev-overview{border:1px solid #222;border-top:0;display:grid;grid-template-columns:50% 50%;min-height:70mm}.ev-main-photo{border-right:1px solid #222;display:flex;flex-direction:column;min-width:0}.ev-main-photo img{width:100%;height:68mm;object-fit:contain}.ev-photo-empty{height:68mm;display:grid;place-items:center;color:#64748b}.ev-summary{display:grid;grid-template-rows:repeat(4,1fr)}.ev-summary-row{border-bottom:1px solid #222;padding:7px 8px;font-size:10px;min-height:12mm;box-sizing:border-box}.ev-summary-row:last-child{border-bottom:0}.ev-summary-row strong,.ev-summary-row span{display:block}.ev-summary-row strong{text-decoration:underline;margin-bottom:3px}.ev-price{border:1px solid #222;border-top:0;text-align:center;color:#d21d16;font-size:16px;font-weight:900;padding:5px}.ev-section-title{border:1px solid #222;background:#fff;text-align:center;color:#12356d;font-size:15px;font-weight:900;padding:4px;margin:10px 0 0}.ev-table{width:100%;border-collapse:collapse;font-size:9px;table-layout:fixed}.ev-table th,.ev-table td{border:1px solid #222;padding:4px 5px;text-align:left;vertical-align:top;overflow-wrap:anywhere}.ev-table th{font-weight:800}.ev-owner-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  margin-bottom: 10px;
}

.ev-owner-table th,
.ev-owner-table td {
  border: 1px solid #222;
  padding: 4px 6px;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.ev-owner-table th {
  width: 22%;
  background: #fff200;
  font-weight: 800;
}

.ev-owner-table td {
  width: 100%;
}.ev-detail-table {
  width: 100% !important;
  min-width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 8px;
  line-height: 1.2;
}

.ev-detail-table th,
.ev-detail-table td {
  border: 1px solid #222;
  padding: 3px 5px;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
  box-sizing: border-box;
}

.ev-detail-table th:nth-child(1),
.ev-detail-table th:nth-child(3) {
  width: 17%;
}

.ev-detail-table td:nth-child(2),
.ev-detail-table td:nth-child(4) {
  width: 33%;
}

.ev-detail-table th,
.ev-detail-table td {
  border: 1px solid #222;
  padding: 3px 5px;
  text-align: left;
  vertical-align: top;
  overflow-wrap: anywhere;
}

.ev-detail-table th {
  width: 17%;
  font-weight: 800;
  background: #fff;
}
  .ev-paper {
  width: 194mm;
  max-width: 100%;
  box-sizing: border-box;
}

.ev-owner-table,
.ev-detail-table {
  width: 100%;
}
.ev-checklist .ev-editable {
  cursor: text;
  min-width: 45px;
  display: inline-block;
  padding: 2px 4px;
}

.ev-checklist .ev-editable:focus {
  outline: 1px solid #2563eb;
  background: #eff6ff;
}
  .ev-observation-value {
  display: inline-block;
  cursor: default;
  user-select: text;
}
/* Keep each report page within the A4 layout */
.ev-paper {
  width: 194mm;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 275mm;
}

/* Keep the footer at the bottom of each report page */
.ev-footer {
  margin-top: auto;
  flex-shrink: 0;
}
.ev-detail-table td {
  width: 33%;
  font-weight: 400;
}.ev-paragraph{font-size:13px;line-height:1.5;margin:14px 2px}.ev-paragraph strong{font-weight:900}.ev-highlight{background:#fff200;font-weight:800}.ev-checklist td{padding:3px 5px;font-size:8.5px}.ev-checklist td strong{font-weight:800}.ev-checklist .status{font-weight:700}.ev-conclusion{font-size:13px;line-height:1.5;margin:12px 2px}.ev-chassis{width:100%;max-height:38mm;object-fit:contain;border:1px solid #222}.ev-signature-row{display:flex;justify-content:flex-end;gap:15px;align-items:flex-end;margin-top:12px;min-height:25mm}.ev-signature-row img{max-width:36mm;max-height:23mm;object-fit:contain}.ev-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 5px;
  border-top: 1px solid #ddd;
  font-size: 9px;
  color: #333;
  flex-shrink: 0;
}.ev-photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;border:1px solid #222;padding:3px}.ev-gallery-item{border:1px solid #222;min-width:0;break-inside:avoid}.ev-gallery-item img{width:100%;height:61mm;object-fit:contain;display:block}.ev-gallery-caption{font-size:9px;text-align:center;padding:3px;font-weight:700;overflow-wrap:anywhere}.ev-page-heading{border:1px solid #222;display:grid;grid-template-columns:25% 50% 25%;align-items:center;padding:4px;margin-bottom:10px}.ev-page-heading img{max-width:95%;max-height:16mm;object-fit:contain}.ev-page-heading h2{font-size:13px;color:#12356d;text-align:center;margin:0}.ev-page-heading span{text-align:right;font-size:10px;font-weight:800}.ev-rc-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px}.ev-rc-grid img{width:100%;max-height:65mm;object-fit:contain;border:1px solid #222}.ev-page-break{break-before:page;page-break-before:always;margin-top:20px}.ev-paper *{box-sizing:border-box}
        @media(max-width:760px){.ev-shell{padding:8px}.ev-grid{grid-template-columns:1fr 1fr}.ev-paper{width:100%;padding:12px;font-size:9px}.ev-company-header{grid-template-columns:22% 52% 26%}.ev-company-center h1{font-size:12px}.ev-company-center p,.ev-engineer{font-size:7px}.ev-report-title{font-size:12px}.ev-overview{min-height:50mm}.ev-main-photo img,.ev-photo-empty{height:48mm}.ev-summary-row{font-size:8px;padding:4px;min-height:10mm}.ev-table{font-size:7px}.ev-table th,.ev-table td{padding:3px}.ev-checklist td{font-size:6.5px}.ev-gallery-item img{height:38mm}}
        @media print{@page{size:A4 portrait;margin:8mm}body{background:#fff!important}.ev-shell{padding:0;background:#fff}.ev-toolbar,.ev-editor{display:none!important}.ev-paper{width:auto;max-width:none;margin:0;padding:0;box-shadow:none;break-after:page;page-break-after:always}.ev-paper:last-child{break-after:auto;page-break-after:auto}.ev-page-break{margin-top:0}.ev-no-print{display:none!important}}
      `}</style>

      <div className="ev-toolbar">
        <div>
          <h2>Express Automobile — Valuation Report</h2>
          <p>
            Reference: {referenceNo || surveyId || "—"} · Inspection ID:{" "}
            {inspectionGenId || "—"}
          </p>
        </div>
        <button
          className="ev-button primary"
          onClick={handleSave}
          disabled={busy}
        >
          <Download size={16} />
          {busy ? "Generating PDF…" : "Download A4 PDF"}
        </button>
      </div>

      <div className="ev-editor">
        <h3>Company Logo and Signature</h3>

        <div className="ev-grid">
          <UploadArea
            title="Upload Company Logo"
            multiple={false}
            onFiles={(files) => setSingleImage(files, setLogo)}
          />

          <UploadArea
            title="Upload Engineer Signature"
            multiple={false}
            onFiles={(files) => setSingleImage(files, setSignature)}
          />

          <UploadArea
            title="Upload Company Stamp"
            multiple={false}
            onFiles={(files) => setSingleImage(files, setStamp)}
          />
        </div>
      </div>

      {isLoadingInspection && (
        <div className="ev-photo-status">
          Loading inspection details and condition observations…
        </div>
      )}
      {!isLoadingInspection && inspectionError && (
        <div className="ev-photo-status ev-photo-error">{inspectionError}</div>
      )}
      {isLoadingSavedPhotos && (
        <div className="ev-photo-status">Loading saved inspection photos…</div>
      )}
      {!isLoadingSavedPhotos && savedPhotoError && (
        <div className="ev-photo-status ev-photo-error">{savedPhotoError}</div>
      )}

      <div id="express-valuation-report" ref={reportRef}>
        <article className="ev-paper">
          <header className="ev-company-header">
            <div className="ev-logo-box">
              {logo ? (
                <img src={logo} alt="Express Automobile logo" />
              ) : (
                <div className="ev-logo-fallback">
                  EXPRESS
                  <br />
                  <small>AUTOMOBILE DIVISION</small>
                </div>
              )}
            </div>
            <div className="ev-company-center">
              <h1>EXPRESS AUTOMOBILE DIVISION</h1>
              <p>121/5, B.T. ROAD, KOLKATA - 700056</p>
              <p>PHONE: 7003532707 / 7003440914</p>
            </div>
            <div className="ev-engineer">
              <strong>{textOrDash(data.engineerName)}</strong>
              <span>({textOrDash(data.engineerTitle)})</span>
            </div>
          </header>
          <div className="ev-report-title">
            VALUATION REPORT: - {textOrDash(data.registrationNumber)}
          </div>
          <div className="ev-report-meta">
            <div>
              REGISTRATION NO:-{" "}
              <span
                contentEditable
                suppressContentEditableWarning
                className="ev-editable"
                onBlur={(e) =>
                  update(
                    "registrationNumber",
                    e.currentTarget.textContent || "",
                  )
                }
              >
                {textOrDash(data.registrationNumber)}
              </span>
              <span className="ev-model">
                MODEL:-{" "}
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update("vehicleModel", e.currentTarget.textContent || "")
                  }
                >
                  {textOrDash(data.vehicleModel || data.model)}
                </span>
              </span>
            </div>
            <div>REPORT ID:- {textOrDash(data.reportNumber)}</div>
          </div>
          <div className="ev-overview">
            <div className="ev-main-photo">
              {photos[0] ? (
                <img src={photos[0].dataUrl} alt="Main vehicle" />
              ) : (
                <div className="ev-photo-empty">
                  Vehicle photograph not uploaded
                </div>
              )}
            </div>
            <div className="ev-summary">
              <div className="ev-summary-row">
                <strong>REPORT REQUESTED BY :-</strong>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update(
                      "reportRequestedBy",
                      e.currentTarget.textContent || "",
                    )
                  }
                >
                  {textOrDash(data.reportRequestedBy)}
                </span>
              </div>
              <div className="ev-summary-row">
                <strong>VEHICLE CONDITION WITH RATING OUT OF (1)–(10)</strong>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update("conditionRating", e.currentTarget.textContent || "")
                  }
                >
                  {textOrDash(data.conditionRating)}
                </span>
              </div>
              <div className="ev-summary-row">
                <strong>ODOMETER READING:-</strong>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update(
                      "odometer",
                      (e.currentTarget.textContent || "").replace(/ K\.M$/, ""),
                    )
                  }
                >
                  {textOrDash(data.odometer)} K.M
                </span>
              </div>
              <div className="ev-summary-row">
                <strong>TRANSMISSION:-</strong>
                <span
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update("transmission", e.currentTarget.textContent || "")
                  }
                >
                  {textOrDash(data.transmission)}
                </span>
              </div>
            </div>
          </div>
          <div className="ev-price">
            VEHICLE VALUATION PRICE WITH VALID PAPER: -{" "}
            <span
              contentEditable
              suppressContentEditableWarning
              className="ev-editable"
              onBlur={(e) =>
                update("valuationPrice", e.currentTarget.textContent || "")
              }
            >
              {textOrDash(data.valuationPrice)}
            </span>
          </div>
          <p className="ev-paragraph">
            <strong>ABSTRACT: - </strong>Valuation means finding out correct
            valuation of the vehicles/assets on a particular date& time. It is
            an act of determining the valuation of vehicle/assets and critical
            examination of these values on the basis of normally accepted
            accounting standard. valuation is to be made by the authorized
            officer and the duty of authorized officer is to see the proper
            valuation. For ensuring the proper inspection/valuation, authorize
            officer should obtain the certificates of professionals, approved
            values and other component persons. valuation is the primary duty of
            company officials.
          </p>
          <strong>Date and Execution of Valuations: -</strong>
          <table className="ev-table" style={{ marginTop: 6 }}>
            <tbody>
              <tr>
                <th style={{ width: "32%" }}>Date of Appointment</th>
                <td>{textOrDash(data.appointmentDate)}</td>
              </tr>
              <tr>
                <th>Appointing Authority</th>
                <td>{textOrDash(data.appointingAuthority)}</td>
              </tr>
              <tr>
                <th>Date of Inspection of Vehicles</th>
                <td>{textOrDash(data.inspectionDateTime)}</td>
              </tr>
              <tr>
                <th>Place of Inspection</th>
                <td>{textOrDash(data.inspectionPlace)}</td>
              </tr>
            </tbody>
          </table>
          <div className="ev-signature-row">
            {stamp && <img src={stamp} alt="Company stamp" />}
            {signature && <img src={signature} alt="Engineer signature" />}
          </div>
          <div className="ev-footer">
            <span>EXPRESS AUTOMOBILE DIVISION</span>
            <span>Page 1</span>
          </div>
        </article>

        <article className="ev-paper ev-page-break">
          <div className="ev-page-heading">
            {logo ? (
              <img src={logo} alt="Logo" />
            ) : (
              <strong className="ev-logo-fallback">EXPRESS</strong>
            )}
            <h2>VEHICLE DETAILS</h2>
            <span>REG.NO: {textOrDash(data.registrationNumber)}</span>
          </div>
          <table className="ev-table ev-owner-table">
            <tbody>
              <tr>
                <th className="ev-highlight">OWNER NAME</th>
                <td
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update("ownerName", e.currentTarget.textContent || "")
                  }
                >
                  {textOrDash(data.ownerName)}
                </td>
              </tr>

              <tr>
                <th className="ev-highlight">PERMANENT ADDRESS</th>
                <td
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update(
                      "permanentAddress",
                      e.currentTarget.textContent || "",
                    )
                  }
                >
                  {textOrDash(data.permanentAddress)}
                </td>
              </tr>

              <tr>
                <th className="ev-highlight">HPA STATUS/HPA BANK</th>
                <td
                  contentEditable
                  suppressContentEditableWarning
                  className="ev-editable"
                  onBlur={(e) =>
                    update("hpaBank", e.currentTarget.textContent || "")
                  }
                >
                  {textOrDash(data.hpaBank)}
                </td>
              </tr>
            </tbody>
          </table>
          <table className="ev-table ev-detail-table">
            <tbody>
              {vehicleDetailRows.map(([l1, k1, l2, k2]) => (
                <tr key={k1}>
                  <th>{l1}</th>
                  <td>{textOrDash(data[k1])}</td>
                  <th>{l2}</th>
                  <td>{textOrDash(data[k2])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.vehicleLife && (
            <p className="ev-paragraph">
              <strong>Physical Life / Profit Life: </strong>
              {data.vehicleLife}
            </p>
          )}
          <p className="ev-paragraph">{data.inspectionStatement}</p>
          <p className="ev-paragraph">{data.declarationOne}</p>
          <p className="ev-paragraph">{data.declarationTwo}</p>
          <p className="ev-paragraph">{data.declarationThree}</p>
          <div className="ev-signature-row">
            {stamp && <img src={stamp} alt="Company stamp" />}
            {signature && <img src={signature} alt="Engineer signature" />}
          </div>
          <div className="ev-footer">
            <span>EXPRESS AUTOMOBILE DIVISION</span>
            <span>Page 2</span>
          </div>
        </article>

        <article className="ev-paper ev-page-break">
          <div className="ev-page-heading">
            {logo ? (
              <img src={logo} alt="Logo" />
            ) : (
              <strong className="ev-logo-fallback">EXPRESS</strong>
            )}
            <h2>CONDITION/OBSERVATION OF THE VEHICLE</h2>
            <span>REG. NO: {textOrDash(data.registrationNumber)}</span>
          </div>
          {inspectionCards.length > 0 ? (
            inspectionCards.map((card, cardIndex) => {
              const activeFields = (card.fields || []).filter(
                (field) => field.isActive !== false,
              );
              return (
                <section
                  key={`${card.cardName}-${cardIndex}`}
                  style={{ marginBottom: 8 }}
                >
                  <h3
                    style={{
                      margin: "6px 0 3px",
                      fontSize: 10,
                      textAlign: "center",
                      border: "1px solid #222",
                      padding: 4,
                      background: "#f1f5f9",
                    }}
                  >
                    {card.cardName}
                  </h3>
                  <table className="ev-table ev-checklist">
                    <tbody>
                      {Array.from(
                        { length: Math.ceil(activeFields.length / 3) },
                        (_, row) => (
                          <tr key={row}>
                            {[0, 1, 2].map((col) => {
                              const field = activeFields[row * 3 + col];
                              return (
                                <td key={col}>
                                  {field ? (
                                    <>
                                      <strong>{field.fieldName}: </strong>
                                      <span
                                        className="ev-observation-value"
                                        style={{
                                          display: "inline-block",
                                          minWidth: "45px",
                                          cursor: "text",
                                          padding: "2px 4px",
                                        }}
                                        onBlur={(e) => {
                                          const fieldName = field.fieldName;
                                          const value =
                                            e.currentTarget.textContent || "";

                                          setChecklist((old) => ({
                                            ...old,
                                            [fieldName]: value,
                                          }));
                                        }}
                                      >
                                        {checklist[field.fieldName] ??
                                          field.fieldValue ??
                                          "—"}
                                      </span>
                                    </>
                                  ) : null}
                                </td>
                              );
                            })}
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </section>
              );
            })
          ) : (
            <p>
              {isLoadingInspection
                ? "Loading inspection observations…"
                : "No inspection-sheet observations were returned."}
            </p>
          )}
          <p className="ev-conclusion">
            <strong>Conclusions:- </strong>
            {textOrDash(data.conclusion)}
          </p>
          {chassisImage && (
            <img
              className="ev-chassis"
              src={chassisImage}
              alt="Chassis number identification"
            />
          )}
          <div className="ev-signature-row">
            {stamp && <img src={stamp} alt="Company stamp" />}
            {signature && <img src={signature} alt="Engineer signature" />}
          </div>
          <div className="ev-footer">
            <span>EXPRESS AUTOMOBILE DIVISION</span>
            <span>Page 3</span>
          </div>
        </article>

        {photoSections.map((group, groupIndex) => (
          <article
            className="ev-paper ev-page-break"
            key={`photo-page-${groupIndex}`}
          >
            <div className="ev-page-heading">
              {logo ? (
                <img src={logo} alt="Logo" />
              ) : (
                <strong className="ev-logo-fallback">EXPRESS</strong>
              )}
              <h2>VEHICLE PHOTOGRAPHS</h2>
              <span>REG. NO: {textOrDash(data.registrationNumber)}</span>
            </div>
            <div className="ev-photo-grid">
              {group.map((photo) => (
                <div className="ev-gallery-item" key={photo.id}>
                  <img src={photo.dataUrl} alt={photo.label} />
                  <div className="ev-gallery-caption">{photo.label}</div>
                </div>
              ))}
            </div>
            <div className="ev-signature-row">
              {stamp && <img src={stamp} alt="Company stamp" />}
              {signature && <img src={signature} alt="Engineer signature" />}
            </div>
            <div className="ev-footer">
              <span>EXPRESS AUTOMOBILE DIVISION</span>
              <span>Page {4 + groupIndex}</span>
            </div>
          </article>
        ))}

        {rcImages.length > 0 && (
          <article className="ev-paper ev-page-break">
            <div className="ev-page-heading">
              {logo ? (
                <img src={logo} alt="Logo" />
              ) : (
                <strong className="ev-logo-fallback">EXPRESS</strong>
              )}
              <h2>REGISTRATION CERTIFICATE</h2>
              <span>REG. NO: {textOrDash(data.registrationNumber)}</span>
            </div>
            <div className="ev-rc-grid">
              {rcImages.map((photo) => (
                <img key={photo.id} src={photo.dataUrl} alt={photo.label} />
              ))}
            </div>
            <div className="ev-signature-row">
              {stamp && <img src={stamp} alt="Company stamp" />}
              {signature && <img src={signature} alt="Engineer signature" />}
            </div>
            <div className="ev-footer">
              <span>EXPRESS AUTOMOBILE DIVISION</span>
              <span>Appendix</span>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
