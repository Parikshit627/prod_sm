import React, {
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
  useEffect,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/store";
import { updateCoordinates, setMapSnapshot, selectIsPolicyActive } from "../../store";
import {
  aboutPolicyFieldData,
  type AboutPolicyFieldData,
} from "../../MISC_DUMMY_DATA/AboutPolicyPageDummyData";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";
import axios from "axios";
import { API_BASE_URL } from "../../api-constants/baseUrls";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
interface AboutPolicyPageProps {
  uuid: string;
  fieldData?: AboutPolicyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  referenceNo: string;
  refreshTrigger: number;
  cattleintimationgenid: number; // FIXED
  tagNo: string;
  readOnly?: boolean;
}

export interface AboutPolicyPageRef {
  generatePdfBase64: () => Promise<string>;
  getFormData: () => {
    reportId: string;
    reportType: string;
    pageSection: string;
    data: {
      headerSection: {
        policyNumber: string;
        activeStatus: string;
        closeProximity: string;
        vb64: string;
      };
      insurancePolicyParticulars: {
        insurerName: string;
        insurerAddress: string;
        insuredNamePolicy: string;
        insuredAddressPolicy: string;
        typeOfPolicy: string;
        locationInPolicy: string;
        typeOfPolicyG: string;
        anyOtherPolicy: string;
      };
      insurancePolicyParticularsCheckboxes: Record<string, string>;
      subjectMatterDetails: {
        assetInProposal: string;
        identification: string;
        additionalDescription: string;
        totalSumInsured: string;
        relevantSiAsset: string;
        underInsurance: string;
      };
      subjectMatterCheckboxes: Record<string, string>;
      coverageAndClauses: {
        policyCoverage: string;
        expressClause: string;
        excessClause: string;
      };
      coverageCheckboxes: Record<string, string>;
      locationOfProperty: {
        latitude: string;
        longitude: string;
        propertyAddress: string;
        northDescription: string;
        westDescription: string;
        eastDescription: string;
        southDescription: string;
        mapImageBase64: string;
      };
    };
    metadata: {
      savedAt: string;
      version: string;
      totalCheckboxes: number;
    };
  };
}

type CheckboxState = "tick" | "cross" | "blank";

const AboutPolicyPageNew = forwardRef<AboutPolicyPageRef, AboutPolicyPageProps>(
  (
    {
      uuid,
      fieldData = aboutPolicyFieldData,
      onFocus,
      onFieldChange,
      onFormatUpdate,
      referenceNo,
      cattleintimationgenid,
      refreshTrigger,
      tagNo,
      readOnly = false,
    },
    ref,
  ) => {
    const dispatch = useDispatch();
    //kishore start 21-12-2026
    const nonMotorType = useSelector(
      (state: RootState) => (state as any).miscIntimation?.nonMotorType,
    );
    const isFire = nonMotorType?.toLowerCase() === "fire";
    //kishore end 21-12-2026
    const mapSnapshotData = useSelector(
      (state: RootState) => state?.mapSnapshot?.snapshots?.[uuid],
    );
    const snapshot = mapSnapshotData?.snapshot || null;
    const cattleIntimationDetails = useSelector(
      (state: RootState) => state.miscIntimation.cattleIntimationDetails,
    );
    const incidentFormData = useSelector(
      (state: RootState) => state.incidentDetail.formData,
    );
    const isPolicyActive = useSelector(selectIsPolicyActive); // Use selector for policy active status
    const mergedFieldData: AboutPolicyFieldData = React.useMemo(() => {
      const merged = { ...aboutPolicyFieldData }; // Start with default data
      if (cattleIntimationDetails) {
        if (cattleIntimationDetails.policyNo) {
          merged["policy-number"] = cattleIntimationDetails.policyNo;
        }
        if (cattleIntimationDetails.insurerName) {
          merged["insurer-name"] = cattleIntimationDetails.insurerName;
        }
        if (cattleIntimationDetails.deputingAddress) {
          merged["insurer-address"] = cattleIntimationDetails.deputingAddress;
        }
        if (cattleIntimationDetails.insuredName) {
          merged["insured-name-policy"] = cattleIntimationDetails.insuredName;
        }
        if (cattleIntimationDetails.insuredAddress) {
          merged["insured-address-policy"] =
            cattleIntimationDetails.insuredAddress;
        }
        if (cattleIntimationDetails.assetDetail) {
          merged["asset-in-proposal"] = cattleIntimationDetails.assetDetail;
        }
      }
      if (incidentFormData) {
        if (incidentFormData.policyType) {
          merged["type-of-policy"] = incidentFormData.policyType;
        }
        if (incidentFormData.identificationTagNo) {
          merged["identification"] = incidentFormData.identificationTagNo;
        }
        if (incidentFormData.totalSumInsured) {
          merged["total-sum-insured"] = incidentFormData.totalSumInsured;
        }
        if (incidentFormData.relevantSumInsured) {
          merged["relevant-si-asset"] = incidentFormData.relevantSumInsured;
        }
      }
      if (isPolicyActive) {
        merged["active-status"] = isPolicyActive;
      }
      Object.keys(fieldData).forEach((key) => {
        const value = fieldData[key as keyof AboutPolicyFieldData];
        if (
          value &&
          value !== aboutPolicyFieldData[key as keyof AboutPolicyFieldData]
        ) {
          merged[key as keyof AboutPolicyFieldData] = value;
        }
      });
      return merged;
    }, [fieldData, cattleIntimationDetails, incidentFormData, isPolicyActive]);
   const autoFilledFieldKeys = React.useMemo(() => {
  const fields = new Set<string>();

  const addIfValue = (key: string, value: unknown) => {
    if (value !== null && value !== undefined && String(value).trim() !== "") {
      fields.add(key);
    }
  };

  // Intimation Details
  addIfValue("policy-number", cattleIntimationDetails?.policyNo);
  addIfValue("insurer-name", cattleIntimationDetails?.insurerName);
  addIfValue("insurer-address", cattleIntimationDetails?.deputingAddress);
  addIfValue("insured-name-policy", cattleIntimationDetails?.insuredName);
  addIfValue("insured-address-policy", cattleIntimationDetails?.insuredAddress);
  addIfValue("asset-in-proposal", cattleIntimationDetails?.assetDetail);

  // Incident Details
  addIfValue("type-of-policy", incidentFormData?.policyType);
  addIfValue("identification", incidentFormData?.identificationTagNo);
  addIfValue("total-sum-insured", incidentFormData?.totalSumInsured);
  addIfValue("relevant-si-asset", incidentFormData?.relevantSumInsured);

  return fields;
}, [cattleIntimationDetails, incidentFormData]);

const getFieldHighlightClass = (fieldKey: string) =>
  autoFilledFieldKeys.has(fieldKey) ? "bg-blue-100" : "bg-transparent";
   
    const [checkboxStates, setCheckboxStates] = useState<
      Record<string, CheckboxState>
    >({
      A: "tick",
      B: "tick",
      C: "tick",
      D: "tick",
      E: "tick",
      F: "tick",
      G: "tick",
      H: "tick",
      "2.1A": "tick",
      "2.1B": "tick",
      "2.1C": "tick",
      "2.1D": "tick",
      "2.1E": "tick",
      "2.1F": "tick",
      "2.2A": "tick",
      "2.2B": "tick",
      "2.2C": "tick",
    });
    const [restoredAddress, setRestoredAddress] = useState("");
    const [mapImage, setMapImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [captureStatus, setCaptureStatus] = useState<
      "idle" | "capturing" | "captured" | "error"
    >("idle");
    const [previousMapUuid, setPreviousMapUuid] = useState<string | null>(null);
    const [mapImageUuid, setMapImageUuid] = useState<string | null>(null);
   const saveCoordinates = async (
  lat?: string,
  lng?: string,
  address?: string
) => {
  try {
    const latitude = lat ?? fieldData["latitude"];
    const longitude = lng ?? fieldData["longitude"];
    const propertyAddress =
      address ?? fieldData["property-address"] ?? "";

    if (!latitude || !longitude) return;

    const payload = {
      cattleIntimationGenId: cattleintimationgenid,
      referenceNo,
      coordinates: [
        {
          latitude,
          longitude,
          address: propertyAddress,
        },
      ],
    };

    console.log("Saving latest coordinates:", payload);

    await axios.post(
      `${API_BASE_URL}/cattle/saveCattleCoordinates`,
      payload
    );

    console.log("Latest coordinates saved successfully");
  } catch (error) {
    console.error("Saving coordinates failed:", error);
  }
};

    const assetDetail = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.assetDetail,
    );
    console.log(assetDetail);
    const companyGenId = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId,
    );
    const effectiveCompanyGenId =
      companyGenId || localStorage.getItem("companyGenId") || "";
    const effectiveVehicleNumber = tagNo || assetDetail || "";
    const snapshotKey = String(uuid || cattleintimationgenid);

    const deletePreviousMapImage = async (uuid: string) => {
      try {
        await axios.post(
          `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
          null,
          {
            params: {
              uuid: uuid,
              referenceNo,
              uploadType: "images",
            },
          },
        );
      } catch (error) {
        console.error("Map delete failed:", error);
      }
    };
    const uploadMapSnapshotToServer = async (dataUrl: string) => {
      try {
        setCaptureStatus("capturing");

        const parsedLat = parseFloat(fieldData["latitude"] || "0");
        const parsedLng = parseFloat(fieldData["longitude"] || "0");
        localStorage.setItem(
          `surveymaster_map_snapshot_${cattleintimationgenid}`,
          dataUrl,
        );
        dispatch(
          setMapSnapshot({
            uuid: snapshotKey,
            snapshot: dataUrl,
            captureTime: new Date().toISOString(),
            captureDimensions: "",
            coordinates: { lat: parsedLat, lng: parsedLng, zoom: 17 },
          }),
        );

        const blob = await (await fetch(dataUrl)).blob();

        const file = new File([blob], `map_${Date.now()}.jpg`, {
          type: "image/jpeg",
        });

        const formData = new FormData();
        formData.append("file", file);
        formData.append("referenceNo", referenceNo);
        formData.append("uploadType", "images");

        const response = await axios.post(
          `${API_BASE_URL}/restore/uploadFile`,
          formData,
        );

        if (response.data?.uuid) {
          const uploadedUuid = response.data.uuid;

          // ✅ delete old image
          if (previousMapUuid) {
            await deletePreviousMapImage(previousMapUuid);
          }

          setPreviousMapUuid(uploadedUuid);

          await submitMapDocument(uploadedUuid, "jpg");
          await saveCoordinates();

          // ✅ only ONE fetch call
          await fetchLatestMapImage();

          setCaptureStatus("captured");
        }
      } catch (error) {
        console.error("Map upload failed:", error);
        setCaptureStatus("error");
      }
    };

    const submitMapDocument = async (uuid: string, fileType: string) => {
      try {
        const name = uuid.substring(0, uuid.lastIndexOf("."));
        const ext = uuid.substring(uuid.lastIndexOf("."));
        const payload = {
          vehicleNumber: effectiveVehicleNumber,
          insurenceGenId: Number(cattleintimationgenid),
          referenceNo: referenceNo,
          companyGenId: effectiveCompanyGenId,
          applicationType: "cattle",
          images: [
            {
              imgUuid: uuid,
              imgName: `${name}_map${ext}`,
              imgType: fileType,
              imgUploadTime: new Date().toISOString(),
              imgTime: new Date().toISOString(),
            },
          ],
          video: [],
          documents: [],
          action: "submit",
        };

        await axios.post(
          `${API_BASE_URL}/surveyWizad/finalDocumentSubmission`,
          payload,
        );
      } catch (error) {
        console.error("Map document submission failed:", error);
      }
    };
    const fetchLatestMapImage = async () => {
      try {
       if (snapshot) {
  setMapImage(snapshot);
  return;
}

        const localMap = localStorage.getItem(
          `surveymaster_map_snapshot_${cattleintimationgenid}`,
        );

        if (localMap) {
  console.log("Using map from localStorage");
  setMapImage(localMap);
  return;
}
        // STEP 1: Get all submitted documents
        const res = await axios.get(
          `${API_BASE_URL}/surveyWizad/finalDocumentView`,
          {
            params: {
              companyGenId: effectiveCompanyGenId,
              insurenceGenId: cattleintimationgenid,
              vehicleNumber: effectiveVehicleNumber,
              requestFor: "images",
            },
          },
        );

        const images = Array.isArray(res.data?.data)
          ? res.data.data
          : res.data?.data?.images || [];

        console.log(
  "ALL IMAGE NAMES:",
  images.map((img: any) => ({
    docName: img.docName,
    imgName: img.imgName,
    docUuid: img.docUuid,
  })),
);

        // STEP 2: Filter only _map images
        const mapImages = images.filter(
          (img: any) =>
            img.docName && img.docName.toLowerCase().includes("_map"),
        );

        console.log("MAP IMAGES:", mapImages);

        if (!mapImages.length) {
          console.log("[AboutPolicyPageNew] No map images found");
          return;
        }

        // STEP 3: Get latest map image only
        const latest = [...mapImages].sort(
          (a: any, b: any) =>
            new Date(b.docUploadTime).getTime() -
            new Date(a.docUploadTime).getTime(),
        )[0];

        if (!latest) return;

        console.log("Latest image:", latest);

        const uuid = latest.docUuid;

        console.log("✅ UUID FOUND:", uuid);

        // STEP 4: Get base64 using UUID
        const fileRes = await axios.get(
          `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
          {
            params: {
              uuid: uuid,
              referenceNo: referenceNo,
              uploadType: "images",
            },
          },
        );
        console.log("Calling getByReferenceNoAndUuid with UUID:", uuid);
        const base64 = fileRes.data?.data?.base64Data;

        if (!base64) return;

        const image = `data:image/jpeg;base64,${base64}`;

        // ✅ SET STATE
        setMapImage(image);
        console.log("Setting map image:", image.substring(0, 50));
        setPreviousMapUuid(uuid);
      } catch (error) {
        console.error("❌ New map fetch failed:", error);
      }
    };
    useEffect(() => {
      if (
        referenceNo &&
        effectiveCompanyGenId &&
        cattleintimationgenid &&
        effectiveVehicleNumber
      ) {
        fetchLatestMapImage();
      }
    }, [
      referenceNo,
      refreshTrigger,
      effectiveCompanyGenId,
      effectiveVehicleNumber,
      snapshot,
    ]);
    // useEffect(() => {
    //   fetchLatestMapImage();
    // }, [refreshTrigger]);

    const handleMapImageUpdate = (
      image: string,
      imageUuid?: string,
      lat?: number,
      lng?: number,
      address?: string,
    ) => {
      console.log("Updating map image:", image.substring(0, 50));
      console.log("ADDRESS RECEIVED:", address);
      setMapImage(image);
      if (image) {
        const parsedLat = parseFloat(fieldData["latitude"] || "0");
        const parsedLng = parseFloat(fieldData["longitude"] || "0");
        const snapshotLat =
          lat !== undefined && Number.isFinite(lat) ? lat : parsedLat;
        const snapshotLng =
          lng !== undefined && Number.isFinite(lng) ? lng : parsedLng;
        localStorage.setItem(
          `surveymaster_map_snapshot_${cattleintimationgenid}`,
          image,
        );
        dispatch(
          setMapSnapshot({
            uuid: snapshotKey,
            snapshot: image,
            captureTime: new Date().toISOString(),
            captureDimensions: "",
            coordinates: { lat: snapshotLat, lng: snapshotLng, zoom: 17 },
          }),
        );
      }
      if (lat !== undefined && lng !== undefined) {
        onFieldChange("latitude", lat.toFixed(6));
        onFieldChange("longitude", lng.toFixed(6));
        onFieldChange("property-address", address || "");
      }
    };
    const onFieldChangeRef = useRef(onFieldChange);
    onFieldChangeRef.current = onFieldChange;
    const handleLatitudeChange = (value: string) => {
      console.log("[AboutPolicyPageNew] Latitude changed:", value);
      onFieldChange("latitude", value);
      setMapImage(null);
      const lat = parseFloat(value);
      if (!isNaN(lat) && lat >= -90 && lat <= 90) {
        const currentLng = fieldData["longitude"];
        const lng = parseFloat(currentLng || "0");
        if (!isNaN(lng) && lng >= -180 && lng <= 180) {
          dispatch(
            updateCoordinates({
              uuid: snapshotKey,
              lat,
              lng,
            }),
          );
        } else {
          console.log(
            "[AboutPolicyPageNew] ⚠️ Longitude not valid yet, skipping Redux update",
          );
        }
      } else {
        console.log("[AboutPolicyPageNew] ⚠️ Invalid latitude value");
      }
    };
    const handleLongitudeChange = (value: string) => {
      onFieldChange("longitude", value);
       setMapImage(null);
      const lng = parseFloat(value);
      if (!isNaN(lng) && lng >= -180 && lng <= 180) {
        const currentLat = fieldData["latitude"];
        const lat = parseFloat(currentLat || "0");
        if (!isNaN(lat) && lat >= -90 && lat <= 90) {
          dispatch(
            updateCoordinates({
              uuid: snapshotKey,
              lat,
              lng,
            }),
          );
        } else {
          console.log(
            "[AboutPolicyPageNew] ⚠️ Latitude not valid yet, skipping Redux update",
          );
        }
      } else {
        console.log("[AboutPolicyPageNew] ⚠️ Invalid longitude value");
      }
    };


const fetchAddressFromCoordinates = async (
  lat: string,
  lng: string
): Promise<string> => {
  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/reverse",
      {
        params: {
          lat: Number(lat),
          lon: Number(lng),
          format: "jsonv2",
        },
      }
    );

    const address = response.data?.display_name || "";

    if (address) {
      onFieldChangeRef.current("property-address", address);
    }

    return address;
  } catch (error) {
    console.error("Address fetching failed:", error);
    return "";
  }
};

const handleCoordinatesBlur = async () => {
  const lat = fieldData["latitude"];
  const lng = fieldData["longitude"];

  if (!lat || !lng) return;

  const latitude = Number(lat);
  const longitude = Number(lng);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return;
  }

  const address = await fetchAddressFromCoordinates(lat, lng);

  await saveCoordinates(
    lat,
    lng,
    address || fieldData["property-address"] || ""
  );
};
    useImperativeHandle(ref, () => ({
      generatePdfBase64: async () => {
        console.log("[AboutPolicyPageNew] === PDF GENERATION START ===");
        console.log(
          "[AboutPolicyPageNew] Step 1: Temporarily replacing form elements with static text",
        );
        const container = document.querySelector('[data-tab="about-policy"]');
        if (!container) {
          throw new Error("About Policy container not found");
        }
        const replacements: Array<{
          parent: Node;
          element: HTMLElement;
          nextSibling: Node | null;
          placeholder: HTMLElement;
        }> = [];
        try {
          const inputs = container.querySelectorAll("input, select, textarea");

          inputs.forEach((input) => {
            const element = input as HTMLInputElement | HTMLSelectElement;
            const value = element.value || "";

            const parent = element.parentNode;
            const nextSibling = element.nextSibling;

            if (!parent) return;

            const isTextarea = element.tagName.toLowerCase() === "textarea";
            const span = document.createElement(isTextarea ? "div" : "span");
            span.textContent = value;

            const computedStyle = window.getComputedStyle(element);

            // Copy original text styling
            span.style.fontFamily = computedStyle.fontFamily;
            span.style.fontSize = computedStyle.fontSize;
            span.style.fontWeight = computedStyle.fontWeight;
            span.style.color = computedStyle.color;
            span.style.padding = computedStyle.padding;
            span.style.margin = computedStyle.margin;

            // Preserve original layout
            span.style.display =
              computedStyle.display === "inline"
                ? "inline-block"
                : computedStyle.display;

            span.style.width = computedStyle.width;
            span.style.height = "auto";
            span.style.minWidth = computedStyle.minWidth;
            span.style.minHeight = computedStyle.height;
            span.style.maxWidth = computedStyle.maxWidth;

            // Preserve the rounded box borders on Policy / Active? / Close Proximity? / 64 VB?
            span.style.border = computedStyle.border;
            span.style.borderRadius = computedStyle.borderRadius;
            span.style.backgroundColor = computedStyle.backgroundColor;
            span.style.textAlign = computedStyle.textAlign;

            span.style.boxSizing = computedStyle.boxSizing;

            span.style.flex = computedStyle.flex;
            span.style.flexGrow = computedStyle.flexGrow;
            span.style.flexShrink = computedStyle.flexShrink;
            span.style.flexBasis = computedStyle.flexBasis;

            span.style.verticalAlign = computedStyle.verticalAlign;
            span.style.lineHeight = computedStyle.lineHeight;

            span.style.whiteSpace = "pre-wrap";
            span.style.overflow = "hidden";
            span.style.wordBreak = "break-word";

            // Keep original classes
            span.className = element.className;
            if (isTextarea) {
              span.style.whiteSpace = "pre-wrap";
              span.style.wordBreak = "break-word";
              span.style.overflow = "visible";
              span.style.height = "auto";
              span.style.minHeight = "20mm";
              span.style.display = "block";
              span.style.border = "none";
            }
            parent.removeChild(element);
            parent.insertBefore(span, nextSibling);

            replacements.push({
              parent,
              element: element as HTMLElement,
              nextSibling,
              placeholder: span,
            });
          });
          //kishore start 21-12-2026
          const innerContainer = container.querySelector<HTMLElement>(":scope > div");
          const prevInnerStyle = innerContainer?.getAttribute("style") || "";

          if (isFire && innerContainer) {
  container.classList.add("fire-pdf-export"); // enable PDF-only styles
  try {
    innerContainer.style.width = "176mm";
    innerContainer.style.maxWidth = "176mm";
    innerContainer.style.margin = "0";
    innerContainer.style.padding = "0";
    innerContainer.style.height = "auto";
    innerContainer.style.overflow = "visible";
    innerContainer.style.boxSizing = "border-box";

    const canvas = await html2canvas(innerContainer, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    const pdf = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const targetWidth = 186;
    const topMargin = 10;

    let imgWidth = targetWidth;
    let imgHeight = (canvas.height * imgWidth) / canvas.width;

    const maxImgHeight = pageHeight - topMargin * 2;
    if (imgHeight > maxImgHeight) {
      imgHeight = maxImgHeight;
      imgWidth = (canvas.width * imgHeight) / canvas.height;
    }

    const xOffset = (pageWidth - imgWidth) / 2;
    pdf.addImage(imgData, "JPEG", xOffset, topMargin, imgWidth, imgHeight);

    innerContainer.setAttribute("style", prevInnerStyle);
    return pdf.output("datauristring");
  } finally {
    container.classList.remove("fire-pdf-export"); // restore UI immediately
  }
}

          const result = await generatePdfFromElement({
            element: '[data-tab="about-policy"]',
            scale: 2,
            quality: 0.95,
            margins: { top: 8, right: 8, bottom: 8, left: 8 },
            orientation: "p",
            format: "a4",
            enableLogging: true,
            logPrefix: "[AboutPolicyPageNew]",
          });

          return result.base64;
          //kishore end 21-12-2026
        } finally {
          replacements.forEach(
            ({ parent, element, nextSibling, placeholder }) => {
              parent.removeChild(placeholder);
              parent.insertBefore(element, nextSibling);
            },
          );
        }
      },
      getFormData: () => {
        const formData = {
          headerSection: {
            policyNumber: fieldData["policy-number"] || "",
            activeStatus: fieldData["active-status"] || "",
            closeProximity: fieldData["close-proximity"] || "",
            vb64: fieldData["vb-64"] || "",
          },
          insurancePolicyParticulars: {
            insurerName: fieldData["insurer-name"] || "",
            insurerAddress: fieldData["insurer-address"] || "",
            insuredNamePolicy: fieldData["insured-name-policy"] || "",
            insuredAddressPolicy: fieldData["insured-address-policy"] || "",
            typeOfPolicy: fieldData["type-of-policy"] || "",
            locationInPolicy: fieldData["location-in-policy"] || "",
            anyOtherPolicy: fieldData["any-other-policy"] || "",
          },
          insurancePolicyParticularsCheckboxes: {
            A_insurerName: checkboxStates["A"] || "blank",
            B_insurerAddress: checkboxStates["B"] || "blank",
            C_insuredName: checkboxStates["C"] || "blank",
            D_insuredAddress: checkboxStates["D"] || "blank",
            E_typeOfPolicy: checkboxStates["E"] || "blank",
            F_locationInPolicy: checkboxStates["F"] || "blank",
            G_anyOtherPolicy: checkboxStates["G"] || "blank",
          },
          subjectMatterDetails: {
            assetInProposal: fieldData["asset-in-proposal"] || "",
            identification: fieldData["identification"] || "",
            additionalDescription: fieldData["additional-description"] || "",
            totalSumInsured: fieldData["total-sum-insured"] || "",
            relevantSiAsset: fieldData["relevant-si-asset"] || "",
            underInsurance: fieldData["under-insurance"] || "",
          },
          subjectMatterCheckboxes: {
            "2_1A_assetInProposal": checkboxStates["2.1A"] || "blank",
            "2_1B_identification": checkboxStates["2.1B"] || "blank",
            "2_1C_additionalDescription": checkboxStates["2.1C"] || "blank",
            "2_1D_totalSumInsured": checkboxStates["2.1D"] || "blank",
            "2_1E_relevantSiAsset": checkboxStates["2.1E"] || "blank",
            "2_1F_underInsurance": checkboxStates["2.1F"] || "blank",
          },
          coverageAndClauses: {
            policyCoverage: fieldData["policy-coverage"] || "",
            expressClause: fieldData["express-clause"] || "",
            excessClause: fieldData["excess-clause"] || "",
          },
          coverageCheckboxes: {
            "2_2A_policyCoverage": checkboxStates["2.2A"] || "blank",
            "2_2B_expressClause": checkboxStates["2.2B"] || "blank",
            "2_2C_excessClause": checkboxStates["2.2C"] || "blank",
          },
          locationOfProperty: {
            latitude: fieldData["latitude"] || "",
            longitude: fieldData["longitude"] || "",
            propertyAddress: fieldData["property-address"] || "",
            northDescription: fieldData["north-description"] || "",
            westDescription: fieldData["west-description"] || "",
            eastDescription: fieldData["east-description"] || "",
            southDescription: fieldData["south-description"] || "",
            mapImageBase64: mapImage || "",
          },
        };
        const apiPayload = {
          referenceNo: referenceNo,
          reportId: "preliminary-stage-001",
          reportType: "preliminary-stage",
          pageSection: "about-policy",
          data: formData,
          metadata: {
            savedAt: new Date().toISOString(),
            version: "1.0",
            totalCheckboxes: Object.keys(checkboxStates).length,
          },
        };
        Object.entries(formData.insurancePolicyParticulars).forEach(
          ([key, value]) => {
            console.log(`  ${key}: ${value}`);
          },
        );
        Object.entries(formData.insurancePolicyParticularsCheckboxes).forEach(
          ([key, value]) => {
            const symbol =
              value === "tick" ? "✓" : value === "cross" ? "✗" : "○";
            console.log(`    [${symbol}] ${key}: ${value}`);
          },
        );
        Object.entries(formData.subjectMatterDetails).forEach(
          ([key, value]) => {
            console.log(`  ${key}: ${value}`);
          },
        );
        Object.entries(formData.subjectMatterCheckboxes).forEach(
          ([key, value]) => {
            const symbol =
              value === "tick" ? "✓" : value === "cross" ? "✗" : "○";
            console.log(`    [${symbol}] ${key}: ${value}`);
          },
        );
        Object.entries(formData.coverageAndClauses).forEach(([key, value]) => {
          console.log(`  ${key}: ${value}`);
        });
        Object.entries(formData.coverageCheckboxes).forEach(([key, value]) => {
          const symbol = value === "tick" ? "✓" : value === "cross" ? "✗" : "○";
          console.log(`    [${symbol}] ${key}: ${value}`);
        });
        return apiPayload;
      },
    }));

    const toggleCheckbox = (id: string) => {
      setCheckboxStates((prev) => {
        const current = prev[id];
        let next: CheckboxState;
        if (current === "tick") next = "cross";
        else if (current === "cross") next = "blank";
        else next = "tick";
        return { ...prev, [id]: next };
      });
    };
    const renderCheckbox = (id: string) => {
      const state = checkboxStates[id];
      return (
        <div
          className={`inline-block w-4 h-4 text-center leading-[14px] border border-[#888] bg-white transition-colors ${
            readOnly ? "cursor-default" : "cursor-pointer hover:bg-gray-50"
          }`}
          style={{ fontSize: "11px", fontWeight: "bold" }}
          onClick={() => {
            if (!readOnly) toggleCheckbox(id);
          }}
        >
          {state === "tick" && (
            <span style={{ color: "#006400", fontWeight: "900" }}>✓</span>
          )}
          {state === "cross" && (
            <span className="text-red-600" style={{ fontWeight: "900" }}>
              ✗
            </span>
          )}
          {state === "blank" && <span className="text-[#888]"></span>}
        </div>
      );
    };
    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      if (readOnly) return;
      setIsDragging(true);
    };
    const handleDragLeave = () => {
      setIsDragging(false);
    };
    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      if (readOnly) return;
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = async (event) => {
            const image = event.target?.result as string;
            setMapImage(image);
            await uploadMapSnapshotToServer(image);
          };
          reader.readAsDataURL(file);
        }
      }
    };
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (readOnly) return;
      const files = e.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = async (event) => {
            const image = event.target?.result as string;
            setMapImage(image);
            await uploadMapSnapshotToServer(image);
          };
          reader.readAsDataURL(file);
        }
      }
    };
    const handleMapClick = () => {
      if (readOnly) return;
      fileInputRef.current?.click();
    };
    return (
  <div
    className={`w-full h-full ${isFire ? "fire-about-policy" : ""}`}
    data-tab="about-policy"
    inert={readOnly}
    style={readOnly ? { pointerEvents: "none" } : undefined}
  >
        <div
          className="w-full h-full flex flex-col bg-white relative overflow-hidden"
          style={{
            width: "176mm",
            margin: "0 auto",
            fontFamily: "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
          }}
        >
          <style
            dangerouslySetInnerHTML={{
              __html: `
            /* Fix for html2canvas: ensure inputs render properly in PDF */
            [data-tab="about-policy"] input,
            [data-tab="about-policy"] select,
            [data-tab="about-policy"] textarea {
              -webkit-appearance: none;
              -moz-appearance: none;
              appearance: none;
              vertical-align: middle !important;
              line-height: 1 !important;
              display: inline-block !important;
            }
            
            /* Fix table cell alignment for PDF */
            [data-tab="about-policy"] table td {
              vertical-align: middle !important;
            }
            
            /* Ensure input text aligns properly */
            [data-tab="about-policy"] table input {
              margin: 0 !important;
              transform: translateY(0) !important;
              vertical-align: middle !important;
            }
            
            /* Fix select dropdown rendering */
            [data-tab="about-policy"] select {
              background-image: none !important;
              padding-right: 8px !important;
            }
            
            /* Fix checkbox container alignment */
            [data-tab="about-policy"] .inline-block {
              vertical-align: middle !important;
            }
            
            /* Ensure borders render properly */
            [data-tab="about-policy"] table,
            [data-tab="about-policy"] table td,
            [data-tab="about-policy"] table tr {
              border-collapse: collapse !important;
              border-style: solid !important;
            }

            /* Live UI stays 100% untouched; these ONLY run during PDF capture */
            .fire-pdf-export > div {
              width: 100% !important;
              max-width: 100% !important;
              margin: 0 !important;
              padding: 4mm 0 0 0 !important;
              height: auto !important;
              overflow: visible !important;
              box-sizing: border-box !important;
            }
            .fire-pdf-export table {
              border-collapse: separate !important;
              border-spacing: 0 !important;
              border-top: 1px solid #888 !important;
              border-left: 1px solid #888 !important;
            }
            .fire-pdf-export table td {
              border-right: 1px solid #888 !important;
              border-bottom: 1px solid #888 !important;
              height: auto !important;
              min-height: 18px !important;
              line-height: 1.25 !important;
              padding: 2px 6px !important;
              font-size: 12pt !important;
            }
            .fire-pdf-export table td span,
            .fire-pdf-export table td input {
              font-size: 12pt !important;
            }
            .fire-pdf-export .bg-green-600 {
              display: none !important;
            }
            .fire-pdf-export img[alt="Map Location"] {
              width: 100% !important;
              height: 100% !important;
              object-fit: cover !important;
              display: block !important;
            }
            .fire-pdf-export [data-map-box="true"] {
              padding-bottom: 58% !important;
            }
            .fire-pdf-export main > div:last-child > div:last-child {
              height: auto !important;
              min-height: 28mm !important;
              padding: 6px 8px !important;
              box-sizing: border-box !important;
              overflow: visible !important;
              font-size: 11pt !important;
              line-height: 1.38 !important;
            }
            .fire-pdf-export main > div:last-child > div:last-child div,
            .fire-pdf-export main > div:last-child > div:last-child textarea {
              font-size: 11pt !important;
              line-height: 1.38 !important;
              height: auto !important;
              overflow: visible !important;
            }
          `,
            }}
          />
          <header className="mb-2" style={{ width: "100%", padding: "4px 0" }}>
            <div
              className="flex items-center gap-2 flex-nowrap overflow-visible w-full"
              style={{ whiteSpace: "nowrap" }}
            >
              <div
                className="flex items-center gap-[6px]"
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#0b2740",
                }}
              >
                <label htmlFor="policyInput">Policy:</label>
                <input
                  id="policyInput"
                  type="text"
                  disabled={readOnly}
                  value={mergedFieldData["policy-number"] || ""}
                  onChange={(e) =>
                    onFieldChange("policy-number", e.target.value)
                  }
                 className={`border-0 ${getFieldHighlightClass("policy-number")} outline-none focus:outline-none min-w-[170px] rounded-[10px] hover:shadow-md transition-shadow`}
                  style={{
                    padding: "4px 10px",
                    border: "2px solid #12314f",
                    boxShadow: "0 1px 0 rgba(0,0,0,0.02) inset",
                    fontWeight: "800",
                    fontSize: "12px",
                    fontFamily:
                      "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                    letterSpacing: "0.2px",
                    color: "#0b54a0",
                  }}
                />
              </div>
              <div
                className="flex items-center gap-[6px]"
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#0b2740",
                }}
              >
                <label htmlFor="activeSelect">Active?</label>
                <select
                  id="activeSelect"
                  value={mergedFieldData["active-status"] || "yes"}
                  onChange={(e) =>
                    onFieldChange("active-status", e.target.value)
                  }
                  className="rounded-lg bg-white h-7 cursor-pointer text-center hover:bg-gray-50 transition-colors"
                  style={{
                    padding: "3px 8px",
                    border: "2px solid #12314f",
                    fontWeight: "700",
                    fontSize: "12px",
                    appearance: "none",
                    width: "80px",
                  }}
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="tocheck">To Check</option>
                </select>
              </div>
              <div
                className="flex items-center gap-[6px]"
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#0b2740",
                }}
              >
                <label htmlFor="proximitySelect">Close Proximity?</label>
                <select
                  id="proximitySelect"
                  value={fieldData["close-proximity"] || "no"}
                  onChange={(e) =>
                    onFieldChange("close-proximity", e.target.value)
                  }
                  className="rounded-lg bg-white h-7 cursor-pointer text-center hover:bg-gray-50 transition-colors"
                  style={{
                    padding: "3px 8px",
                    border: "2px solid #12314f",
                    fontWeight: "700",
                    fontSize: "12px",
                    appearance: "none",
                    width: "80px",
                  }}
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="tocheck">To Check</option>
                </select>
              </div>
              <div
                className="flex items-center gap-[6px]"
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#0b2740",
                }}
              >
                <label htmlFor="vbSelect">64 VB?</label>
                <select
                  id="vbSelect"
                  value={fieldData["vb-64"] || "tocheck"}
                  onChange={(e) => onFieldChange("vb-64", e.target.value)}
                  className="rounded-lg bg-white h-7 cursor-pointer text-center hover:bg-gray-50 transition-colors"
                  style={{
                    padding: "3px 8px",
                    border: "2px solid #12314f",
                    fontWeight: "700",
                    fontSize: "12px",
                    appearance: "none",
                    width: "80px",
                  }}
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="tocheck">To Check</option>
                </select>
              </div>
            </div>
          </header>
          <main className="mt-[5px] border-0" style={{ width: "100%" }}>
            {/* Section 2 */}
            <div
              style={{
                fontWeight: "bold",
                fontSize: "11pt",
                marginBottom: "5px",
              }}
            >
              2. INSURANCE POLICY PARTICULARS: (Checked)
            </div>
            <table
              className="w-full border-collapse mt-[5px] border border-[#888]"
              style={{ fontSize: "11pt" }}
            >
              <tbody>
                {/* Row A */}
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      width: "5%",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    A.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      width: "25%",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Name of Insurer
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      width: "65%",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["insurer-name"] || ""}
                      onChange={(e) =>
                        onFieldChange("insurer-name", e.target.value)
                      }
                     className={`w-full border-0 ${getFieldHighlightClass("insurer-name")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                        fontWeight: "bold",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      width: "5%",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("A")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    B.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Address
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["insurer-address"] || ""}
                      onChange={(e) =>
                        onFieldChange("insurer-address", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("insurer-address")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("B")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    C.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Name of insured
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["insured-name-policy"] || ""}
                      onChange={(e) =>
                        onFieldChange("insured-name-policy", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("insured-name-policy")} outline-none text-[#800000] focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                        fontWeight: "bold",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("C")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    D.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Address
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["insured-address-policy"] || ""}
                      onChange={(e) =>
                        onFieldChange("insured-address-policy", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("insured-address-policy")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("D")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    E.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Type of policy
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["type-of-policy"] || ""}
                      onChange={(e) =>
                        onFieldChange("type-of-policy", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("type-of-policy")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("E")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    F.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Location (in policy)
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["location-in-policy"] || ""}
                      onChange={(e) =>
                        onFieldChange("location-in-policy", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("location-in-policy")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("F")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    G.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Any Other Policy ?
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["any-other-policy"] || ""}
                      onChange={(e) =>
                        onFieldChange("any-other-policy", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("any-other-policy")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("G")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] bg-[#f0f0f0]"
                  style={{ height: "20px", fontWeight: "bold" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                      color: "#003d82",
                      fontWeight: "bold",
                    }}
                  >
                    2.1
                  </td>
                  <td
                    colSpan={3}
                    className="align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                      color: "#003d82",
                      fontWeight: "bold",
                    }}
                  >
                    Details of 'Subject-Matter' Insured:
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    A.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Asset (In Proposal)
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["asset-in-proposal"] || ""}
                      onChange={(e) =>
                        onFieldChange("asset-in-proposal", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("asset-in-proposal")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.1A")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    B.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Identification
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["identification"] || ""}
                      onChange={(e) =>
                        onFieldChange("identification", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("identification")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.1B")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    C.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Additional-Description
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["additional-description"] || ""}
                      onChange={(e) =>
                        onFieldChange("additional-description", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("additional-description")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.1C")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    D.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Total sum insured
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["total-sum-insured"] || ""}
                      onChange={(e) =>
                        onFieldChange("total-sum-insured", e.target.value)
                      }
className={`w-full border-0 ${getFieldHighlightClass("total-sum-insured")} outline-none focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.1D")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    E.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Relevant (SI) of Asset.
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={mergedFieldData["relevant-si-asset"] || ""}
                      onChange={(e) =>
                        onFieldChange("relevant-si-asset", e.target.value)
                      }
                      className={`w-full border-0 ${getFieldHighlightClass("relevant-si-asset")} outline-none text-[#800000] focus:bg-white`}
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                        fontWeight: "bold",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.1E")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    F.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Under insurance
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["under-insurance"] || ""}
                      onChange={(e) =>
                        onFieldChange("under-insurance", e.target.value)
                      }
                      className="w-full border-0 bg-transparent outline-none focus:bg-white"
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.1F")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] bg-[#f0f0f0]"
                  style={{ height: "20px", fontWeight: "bold" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                      color: "#003d82",
                      fontWeight: "bold",
                    }}
                  >
                    2.2
                  </td>
                  <td
                    colSpan={3}
                    className="align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                      color: "#003d82",
                      fontWeight: "bold",
                    }}
                  >
                    Coverage, Add On's & Clauses:
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    A.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Policy coverage:
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["policy-coverage"] || ""}
                      onChange={(e) =>
                        onFieldChange("policy-coverage", e.target.value)
                      }
                      className="w-full border-0 bg-transparent outline-none focus:bg-white"
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.2A")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    B.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Any express clause
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["express-clause"] || ""}
                      onChange={(e) =>
                        onFieldChange("express-clause", e.target.value)
                      }
                      className="w-full border-0 bg-transparent outline-none focus:bg-white"
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.2B")}
                  </td>
                </tr>
                <tr
                  className="border-b border-[#888] hover:bg-gray-50 transition-colors"
                  style={{ height: "20px" }}
                >
                  <td
                    className="border-r border-[#888] text-center align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    C.
                  </td>
                  <td
                    className="border-r border-[#888] align-top"
                    style={{
                      padding: "0 8px",
                      fontWeight: "bold",
                      whiteSpace: "nowrap",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    Excess clause:
                  </td>
                  <td
                    className="border-r border-[#888] align-top bg-[#f9f9f9]"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    <input
                      type="text"
                      value={fieldData["excess-clause"] || ""}
                      onChange={(e) =>
                        onFieldChange("excess-clause", e.target.value)
                      }
                      className="w-full border-0 bg-transparent outline-none text-[#800000] focus:bg-white"
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "11pt",
                        padding: "1px 3px",
                        fontWeight: "bold",
                      }}
                    />
                  </td>
                  <td
                    className="text-center align-top"
                    style={{
                      padding: "0 8px",
                      height: "20px",
                      lineHeight: "20px",
                    }}
                  >
                    {renderCheckbox("2.2C")}
                  </td>
                </tr>
                <tr className="bg-[#f9f9f9]" style={{ fontStyle: "italic" }}>
                  <td colSpan={4} style={{ padding: "0 8px" }}>
                    # Insurance policy document thoroughly checked by the
                    undersigned.
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="mt-[15px]">
              <div
                style={{
                  fontWeight: "bold",
                  fontSize: "12pt",
                  marginBottom: "5px",
                }}
              >
                3. LOCATION of PROPERTY: (Checked)
              </div>
              <table
                className="w-full border-collapse my-[5px] border border-[#888]"
                style={{ fontSize: "11pt" }}
              >
                <tbody>
                  <tr className="border-b border-[#888]">
                    <td
                      className="border-r border-[#888] text-center bg-[#f0f0f0]"
                      style={{
                        padding: "0",
                        width: "12%",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                        height: "24px",
                        lineHeight: "24px",
                      }}
                    >
                      Lat:
                    </td>
                    <td
                      className="border-r border-[#888]"
                      style={{
                        width: "18%",
                        height: "24px",
                        lineHeight: "24px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["latitude"] || ""}
                        onChange={(e) => handleLatitudeChange(e.target.value)}
                        onBlur={handleCoordinatesBlur}
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "15pt",
                          padding: "2px 4px",
                          color: "#006400",
                          fontWeight: "bold",
                        }}
                      />
                    </td>
                    <td
                      className="border-r border-[#888] text-center bg-[#f0f0f0]"
                      style={{
                        padding: "0",
                        width: "12%",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                        height: "24px",
                        lineHeight: "24px",
                      }}
                    >
                      Long:
                    </td>
                    <td
                      className="border-r border-[#888]"
                      style={{
                        width: "18%",
                        height: "24px",
                        lineHeight: "24px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["longitude"] || ""}
                        onChange={(e) => handleLongitudeChange(e.target.value)}
                        onBlur={handleCoordinatesBlur}
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "15pt",
                          padding: "2px 4px",
                          color: "#006400",
                          fontWeight: "bold",
                        }}
                      />
                    </td>
                    <td
                      className="border-r border-[#888] text-center bg-[#f0f0f0]"
                      style={{
                        padding: "0",
                        width: "12%",
                        fontWeight: "bold",
                        whiteSpace: "nowrap",
                        height: "24px",
                        lineHeight: "24px",
                      }}
                    >
                      Add:
                    </td>
                    <td
                      style={{
                        width: "40%",
                        height: "24px",
                        lineHeight: "24px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={fieldData["property-address"] || ""}
                        onChange={(e) =>
                          onFieldChange("property-address", e.target.value)
                        }
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "11pt",
                          padding: "2px 4px",
                        }}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
              <div
                className="w-full grid gap-[5px] mt-[5px]"
                style={{
                  gridTemplateColumns: "1fr 5fr 1fr",
                  gridTemplateRows: "35px 1fr 35px",
                }}
              >
                <div
                  className="bg-[#f9f9f9] border border-[#888] flex items-center justify-center text-center hover:bg-gray-100 transition-colors"
                  style={{
                    gridColumn: "1 / 4",
                    height: "35px",
                    fontSize: "11pt",
                    padding: "2px 8px",
                  }}
                >
                  <input
                    type="text"
                    value={fieldData["north-description"] || ""}
                    onChange={(e) =>
                      onFieldChange("north-description", e.target.value)
                    }
                    className="w-full text-center outline-none bg-transparent"
                    style={{
                      color: "#0b54a0",
                      fontWeight: "bold",
                      fontFamily:
                        "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                      fontSize: "11pt",
                    }}
                  />
                </div>
                <div
                  className="relative flex flex-col border border-[#888] bg-[#f9f9f9] hover:bg-gray-100 transition-colors"
                  style={{ padding: "8px 6px" }}
                >
                  <div className="flex-grow mb-2" style={{ minHeight: "0" }}>
                    <textarea
                      disabled={readOnly}
                      value={fieldData["west-description"] || ""}
                      onChange={(e) =>
                        onFieldChange("west-description", e.target.value)
                      }
                      className="w-full h-full bg-transparent border-0 outline-none resize-none"
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "9pt",
                        color: "#0b54a0",
                        fontWeight: "bold",
                        lineHeight: "1.3",
                        padding: "4px",
                        textAlign: "center",
                      }}
                    />
                  </div>
                  <div
                    className="flex justify-center items-center"
                    style={{
                      fontSize: "40px",
                      lineHeight: "1",
                      height: "45px",
                      flexShrink: 0,
                    }}
                  >
                    🧭
                  </div>
                </div>
                <div
                  data-map-box="true"
                  className={`border border-[#888] bg-[#f9f9f9] relative w-full cursor-pointer hover:bg-gray-100 transition-all ${isDragging ? "border-[#0b54a0] border-2 bg-blue-50" : ""}`}
                  style={{ paddingBottom: "60%" }}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={handleMapClick}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    disabled={readOnly}
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <div
                    className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-[#666]"
                    style={{ fontSize: "11pt" }}
                  >
                   
{mergedFieldData["latitude"] &&
 mergedFieldData["longitude"] &&
 Number.isFinite(Number(mergedFieldData["latitude"])) &&
 Number.isFinite(Number(mergedFieldData["longitude"])) &&
 Number(mergedFieldData["latitude"]) >= -90 &&
 Number(mergedFieldData["latitude"]) <= 90 &&
 Number(mergedFieldData["longitude"]) >= -180 &&
 Number(mergedFieldData["longitude"]) <= 180 ? (
  <iframe
    key={`${mergedFieldData["latitude"]}-${mergedFieldData["longitude"]}`}
    title="Property Location Map"
    src={`https://maps.google.com/maps?q=${Number(
      mergedFieldData["latitude"]
    )},${Number(mergedFieldData["longitude"])}&z=16&output=embed`}
    width="100%"
    height="100%"
    style={{
      border: 0,
      position: "absolute",
      top: 0,
      left: 0,
    }}
    loading="lazy"
    allowFullScreen
  />
) : mapImage ? (
  <img
    src={mapImage}
    alt="Map Location"
    style={{
      width: "100%",
      height: "100%",
      objectFit: "cover",
    }}
  />
) : (
  <div className="text-center p-5">
    <div>📍 Map of Location Will Be Imported Here</div>
    <br />
    <small>
      {mergedFieldData["property-address"] || "Address will appear here"}
    </small>
  </div>
)}

                  </div>
                </div>
                <div
                  className="relative flex flex-col border border-[#888] bg-[#f9f9f9] hover:bg-gray-100 transition-colors"
                  style={{ padding: "8px 6px" }}
                >
                  <div className="flex-grow mb-2" style={{ minHeight: "0" }}>
                    <textarea
                      disabled={readOnly}
                      value={fieldData["east-description"] || ""}
                      onChange={(e) =>
                        onFieldChange("east-description", e.target.value)
                      }
                      className="w-full h-full bg-transparent border-0 outline-none resize-none"
                      style={{
                        fontFamily:
                          "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                        fontSize: "9pt",
                        color: "#0b54a0",
                        fontWeight: "bold",
                        lineHeight: "1.3",
                        padding: "4px",
                        textAlign: "center",
                      }}
                    />
                  </div>
                  <div
                    className="flex justify-center items-center"
                    style={{
                      fontSize: "40px",
                      lineHeight: "1",
                      height: "45px",
                      flexShrink: 0,
                    }}
                  >
                    🧭
                  </div>
                </div>
                <div
                  className="bg-[#f9f9f9] border border-[#888] flex items-center justify-center text-center hover:bg-gray-100 transition-colors"
                  style={{
                    gridColumn: "1 / 4",
                    height: "35px",
                    fontSize: "11pt",
                    padding: "2px 8px",
                  }}
                >
                  <input
                    type="text"
                    value={fieldData["south-description"] || ""}
                    onChange={(e) =>
                      onFieldChange("south-description", e.target.value)
                    }
                    className="w-full text-center outline-none bg-transparent"
                    style={{
                      color: "#0b54a0",
                      fontWeight: "bold",
                      fontFamily:
                        "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                      fontSize: "11pt",
                    }}
                  />
                </div>
              </div>
              <div
                className="w-full border border-[#888] bg-[#f9f9f9] mt-[5px] hover:bg-gray-100 transition-colors"
                style={{
                  height: isFire ? "28mm" : "32mm",
                  padding: "6px 10px",
                  fontSize: "10.5pt",
                  overflow: "visible",
                  boxSizing: "border-box",
                }}
              >
                <textarea
                  disabled={readOnly}
                  value={
                    fieldData["security-arrangement-statement"] ??
                    `1. Security Arrangement: Satisfactory; round-the-clock security personnel deployed at the premises.
2. CCTV Surveillance: Cameras installed at critical locations and found operational during inspection.
3. Access Control: Entry system in place with access restricted to authorized personnel only.
4. General Site Condition: Housekeeping found satisfactory for the operation of machinery/equipment.`
                  }
                  onChange={(e) =>
                    onFieldChange(
                      "security-arrangement-statement",
                      e.target.value,
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                    }
                  }}
                  maxLength={600}
                  className="w-full h-full bg-transparent border-0 outline-none resize-none overflow-hidden"
                  style={{
                    padding: "0",
                    margin: "0",
                    fontFamily:
                      "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                    fontSize: "10pt",
                    fontWeight: "400",
                    lineHeight: "1.28",
                    letterSpacing: "0.1px",
                    color: "#222",
                    whiteSpace: "pre-wrap",
                    overflow: "hidden",
                    textAlign: "left",
                  }}
                />
              </div>{" "}
            </div>
          </main>
          <div className="absolute bottom-1 left-0"></div>
        </div>
      </div>
    );
  },
);

AboutPolicyPageNew.displayName = "AboutPolicyPage";

export default AboutPolicyPageNew;
