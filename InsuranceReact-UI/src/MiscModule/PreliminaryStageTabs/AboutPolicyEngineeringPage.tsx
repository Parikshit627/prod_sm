import React, {
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
  useEffect,
} from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/store";
import { updateCoordinates } from "../../store/slices/mapSnapshotSlice";
import { selectIsPolicyActive } from "../../store/selectors/miscIntimationSelectors";
import {
  aboutPolicyFieldData,
  type AboutPolicyFieldData,
} from "../../MISC_DUMMY_DATA/AboutPolicyPageDummyData";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";
import axios from "axios";
import { API_BASE_URL } from "../../api-constants/baseUrls";
import { miscPhotoWizardService } from "../services/misc-photo-wizard-service";

interface AboutPolicyEngineeringPageProps {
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

export interface AboutPolicyEngineeringPageRef {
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
      policyCheckedStatement: string;
      securityArrangementStatement: string;
    };
    metadata: {
      savedAt: string;
      version: string;
      totalCheckboxes: number;
      cattleIntimationGenId: number;
    };
  };
}

type CheckboxState = "tick" | "cross" | "blank";

const AboutPolicyEngineeringPage = forwardRef<
  AboutPolicyEngineeringPageRef,
  AboutPolicyEngineeringPageProps
>(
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
    const rootRef = React.useRef<HTMLDivElement>(null);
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
        const formatDate = (date: string) => {
          if (!date) return "";

          const d = new Date(date);
          const day = String(d.getDate()).padStart(2, "0");
          const month = String(d.getMonth() + 1).padStart(2, "0");
          const year = d.getFullYear();

          return `${day}/${month}/${year}`;
        };

        if (
          cattleIntimationDetails.policyStart &&
          cattleIntimationDetails.policyEnd
        ) {
          merged["policy-period-from"] =
            `${formatDate(cattleIntimationDetails.policyStart)} To ${formatDate(cattleIntimationDetails.policyEnd)}`;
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
          merged["marine-policy-type"] = incidentFormData.policyType;
        }

        if (incidentFormData.proposalAssetSrNo) {
          merged["plate-serial"] = incidentFormData.proposalAssetSrNo;
        }

        if (incidentFormData.identificationTagNo) {
          merged["identification-mark"] = incidentFormData.identificationTagNo;
        }

        if (incidentFormData.totalSumInsured) {
          merged["total-sum-insured"] = incidentFormData.totalSumInsured;
        }

        if (incidentFormData.relevantSumInsured) {
          merged["relevant-si"] = incidentFormData.relevantSumInsured;
        }
      }
      if (isPolicyActive) {
        merged["active-status"] = isPolicyActive;
      }
      if (fieldData) {
        Object.keys(fieldData).forEach((key) => {
          const value = fieldData[key as keyof AboutPolicyFieldData];
          if (
            value &&
            value !== aboutPolicyFieldData[key as keyof AboutPolicyFieldData]
          ) {
            merged[key as keyof AboutPolicyFieldData] = value;
          }
        });
      }
      return merged;
    }, [fieldData, cattleIntimationDetails, incidentFormData, isPolicyActive]);
    const [checkboxStates, setCheckboxStates] = useState<
      Record<string, CheckboxState>
    >({
      A: "tick",
      B: "tick",
      C: "tick",
      D: "tick",
      E: "tick",
      "2.1A": "tick",
      "2.1B": "tick",
      "2.1C": "tick",
      "2.1D": "tick",
      "2.1E": "tick",
      "2.2A": "tick",
      "2.2B": "tick",
      "2.2C": "tick",
      "2.2D": "tick",
    });
    const [mapImage, setMapImage] = useState<string | null>(null);
    const [restoredAddress, setRestoredAddress] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [captureStatus, setCaptureStatus] = useState<
      "idle" | "capturing" | "captured" | "error"
    >("idle");
    const [previousMapUuid, setPreviousMapUuid] = useState<string | null>(null);
    const [mapImageUuid, setMapImageUuid] = useState<string | null>(null);
    const saveCoordinates = async () => {
      try {
        const lat = fieldData?.["latitude"];
        const lng = fieldData?.["longitude"];
        if (!lat || !lng) {
          console.warn("Coordinates missing, skipping saveCoordinates");
          return;
        }
        const payload = {
          cattleIntimationGenId: cattleintimationgenid,
          referenceNo: referenceNo,
          coordinates: [
            {
              latitude: lat,
              longitude: lng,
            },
          ],
        };
        await axios.post(
          `${API_BASE_URL}/cattle/saveCattleCoordinates`,
          payload,
        );
      } catch (error) {
        console.error("Saving coordinates failed", error);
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

        const activeVehicleIdentifier =
          assetDetail || tagNo || "ASSET-DETAIL-001";
        console.log("assetDetail =-==============", assetDetail);
        console.log("tagNo ==================", tagNo);
        console.log(
          "vehicleNumber ===================",
          activeVehicleIdentifier,
        );

        const payload = {
          vehicleNumber: activeVehicleIdentifier, // ✅ FIXED: Uploads under "oic39475"
          insurenceGenId: Number(cattleintimationgenid),
          referenceNo: referenceNo,
          companyGenId: companyGenId,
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
        const localMap = localStorage.getItem(
          `surveymaster_map_snapshot_${cattleintimationgenid}`,
        );

        if (localMap) {
          console.log(
            "[AboutPolicyEngineeringPage] ✅ Using map from localStorage",
          );

          setMapImage(localMap);

          const coords = JSON.parse(
            localStorage.getItem(
              `surveymaster_map_coords_${cattleintimationgenid}`,
            ) || "{}",
          );

          if (coords.address) {
            onFieldChange?.("property-address", coords.address);
          }

          if (coords.lat !== undefined && coords.lng !== undefined) {
            onFieldChange?.("latitude", Number(coords.lat).toFixed(6));
            onFieldChange?.("longitude", Number(coords.lng).toFixed(6));
          }

          return;
        }
        // Determine the true active asset string (Checks Redux first, then prop fallback)
        const activeVehicleIdentifier = assetDetail || tagNo;

        console.log(
          "[AboutPolicyEngineeringPage] Querying map snapshot records using identifier:",
          activeVehicleIdentifier,
        );

        // STEP 1: Get all submitted documents
        const res = await axios.get(
          `${API_BASE_URL}/surveyWizad/finalDocumentView`,
          {
            params: {
              companyGenId: companyGenId,
              insurenceGenId: cattleintimationgenid,
              vehicleNumber: activeVehicleIdentifier,
              requestFor: "images",
            },
          },
        );

        const images = res.data?.data || [];

        // STEP 2: Filter only _map images
        const mapImages = images.filter(
          (img: any) => img.docName && img.docName.includes("_map"),
        );

        if (!mapImages.length) {
          console.log("❌ No map images found", images);
          return;
        }

        const latest = mapImages.sort(
          (a: any, b: any) =>
            new Date(b.docUploadTime).getTime() -
            new Date(a.docUploadTime).getTime(),
        )[0];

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
        onFieldChange?.("mapImageBase64", image);
        setPreviousMapUuid(uuid);
        if (res.data?.data?.policyCheckedStatement) {
          console.log(
            "[Hydration] Found policy checked notes matrix:",
            res.data.data.policyCheckedStatement,
          );
          // If editable statement hooks exist in parent props layout, map them:
          // onFieldChange?.("policyCheckedStatement", res.data.data.policyCheckedStatement);
        }
        if (res.data?.data?.securityArrangementStatement) {
          console.log(
            "[Hydration] Found security arrangement notes matrix:",
            res.data.data.securityArrangementStatement,
          );
          // If editable statement hooks exist in parent props layout, map them:
          // onFieldChange?.("securityArrangementStatement", res.data.data.securityArrangementStatement);
        }
        const coordinate = await miscPhotoWizardService.getCattleCoordinates({
          cattleIntimationGenId: cattleintimationgenid.toString(),
        });

        if (coordinate) {
          onFieldChange?.("latitude", Number(coordinate.latitude).toFixed(6));
          onFieldChange?.("longitude", Number(coordinate.longitude).toFixed(6));

          if (coordinate.address) {
            onFieldChange?.("property-address", coordinate.address);
          }
        }
      } catch (error) {
        console.error("❌ New map fetch failed:", error);
      }
    };
    useEffect(() => {
      if (referenceNo && companyGenId && cattleintimationgenid) {
        fetchLatestMapImage();
      }
    }, [
      referenceNo,
      refreshTrigger,
      companyGenId,
      cattleintimationgenid,
      assetDetail,
      tagNo,
    ]);
    useEffect(() => {
      if (fieldData && fieldData["property-address"]) {
        console.log(
          "[AboutPolicyEngineeringPage] Received updated address:",
          fieldData["property-address"],
        );
      }

      // Extract checkbox states passed from parent context
      if (fieldData) {
        setCheckboxStates((prev) => {
          const updated = { ...prev };
          let changed = false;
          const keys = [
            "A",
            "B",
            "C",
            "D",
            "E",
            "2.1A",
            "2.1B",
            "2.1C",
            "2.1D",
            "2.1E",
            "2.2A",
            "2.2B",
            "2.2C",
            "2.2D",
          ];
          keys.forEach((k) => {
            const val = fieldData[k as keyof AboutPolicyFieldData];
            if (val !== undefined && val !== prev[k]) {
              updated[k] = val as CheckboxState;
              changed = true;
            }
          });
          return changed ? updated : prev;
        });
      }

      // Extract map image string passed from parent context parameters
      const incomingMap =
        fieldData?.["mapImageBase64"] || fieldData?.mapImageBase64;

      // ✅ FIX: Only overwrite local state if an actual string value exists in fieldData!
      if (incomingMap && incomingMap.trim() !== "") {
        console.log(
          "[AboutPolicyEngineeringPage] ✅ Map base64 string synchronized into local state.",
        );
        if (incomingMap.startsWith("data:")) {
          setMapImage(incomingMap);
        } else {
          setMapImage(`data:image/jpeg;base64,${incomingMap}`);
        }
      }
    }, [fieldData]);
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
      setMapImage(image);

      if (lat !== undefined && lng !== undefined) {
        onFieldChange?.("latitude", lat.toFixed(6));
        onFieldChange?.("longitude", lng.toFixed(6));
      }

      if (address !== undefined) {
        onFieldChange?.("property-address", address);
      }
    };
    const onFieldChangeRef = useRef(onFieldChange);
    onFieldChangeRef.current = onFieldChange;
    const handleLatitudeChange = (value: string) => {
      console.log("[AboutPolicyPageNew] Latitude changed:", value);
      onFieldChange?.("latitude", value);
      const lat = parseFloat(value);
      if (!isNaN(lat) && lat >= -90 && lat <= 90) {
        const currentLng = fieldData?.["longitude"];
        const lng = parseFloat(currentLng || "0");
        if (!isNaN(lng) && lng >= -180 && lng <= 180) {
          dispatch(updateCoordinates({ lat, lng }));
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
      onFieldChange?.("longitude", value);
      const lng = parseFloat(value);
      if (!isNaN(lng) && lng >= -180 && lng <= 180) {
        const currentLat = fieldData?.["latitude"];
        const lat = parseFloat(currentLat || "0");
        if (!isNaN(lat) && lat >= -90 && lat <= 90) {
          dispatch(updateCoordinates({ lat, lng }));
        } else {
          console.log(
            "[AboutPolicyPageNew] ⚠️ Latitude not valid yet, skipping Redux update",
          );
        }
      } else {
        console.log("[AboutPolicyPageNew] ⚠️ Invalid longitude value");
      }
    };

    useImperativeHandle(ref, () => ({
      generatePdfBase64: async () => {
        console.log(
          "[AboutPolicyEngineeringPage] === PDF GENERATION START (Clean Spans) ===",
        );
        const container = rootRef.current;
        if (!container) {
          throw new Error("About Policy container not found");
        }

        const wrapper = document.createElement("div");
        wrapper.style.cssText = `
      position: fixed;
      top: -10000px;
      left: -10000px;
      width: 210mm;
      height: 297mm;
      background-color: #ffffff;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      box-sizing: border-box;
      overflow: hidden;
    `;

        const clone = container.cloneNode(true) as HTMLElement;
        clone.style.cssText = `
      position: static;
      width: 176mm;
      height: auto;
      background-color: transparent;
    `;

        const innerDiv = clone.querySelector("div");
        if (innerDiv) {
          innerDiv.classList.remove("h-full", "overflow-hidden");
          innerDiv.style.height = "auto";
        }

        wrapper.appendChild(clone);
        document.body.appendChild(wrapper);

        try {
          const clonedInputs = Array.from(
            clone.querySelectorAll("input, select, textarea"),
          );
          const liveInputs = Array.from(
            container.querySelectorAll("input, select, textarea"),
          );

          clonedInputs.forEach((input, index) => {
            const element = input as
              | HTMLInputElement
              | HTMLSelectElement
              | HTMLTextAreaElement;
            const liveEl = liveInputs[index] as
              | HTMLInputElement
              | HTMLSelectElement
              | HTMLTextAreaElement
              | undefined;

            let value = "";
            if (element.tagName.toLowerCase() === "select") {
              const selectEl = (liveEl || element) as HTMLSelectElement;
              const selectedOption = selectEl.options[selectEl.selectedIndex];
              value = selectedOption ? selectedOption.text : selectEl.value;
            } else {
              value = liveEl ? liveEl.value : element.value || "";
            }

            const parent = element.parentNode;
            const nextSibling = element.nextSibling;
            if (!parent) return;

            const span = document.createElement("span");
            span.textContent = value;

            const comp = liveEl
              ? window.getComputedStyle(liveEl)
              : window.getComputedStyle(element);

            span.style.fontFamily =
              comp.fontFamily || "'Arial Narrow', sans-serif";
            span.style.fontSize = comp.fontSize || "11pt";
            span.style.fontWeight = comp.fontWeight || "bold";
            span.style.color = comp.color || "#000000";
            span.style.padding = "1px 2px";
            span.style.lineHeight = "1.2";
            span.style.verticalAlign = "middle";

            if (element.tagName.toLowerCase() === "textarea") {
              span.style.display = "block";
              span.style.whiteSpace = "pre-wrap";
              span.style.overflowWrap = "break-word";
              span.style.height = "auto";
              span.style.width = "100%";
            } else {
              span.style.display = "inline-flex";
              span.style.alignItems = "center";
              span.style.width = comp.width || "auto";
              span.style.height = comp.height || "auto";
              span.style.textAlign = comp.textAlign || "left";
            }

            // Apply borders ONLY to the top header controls
            if (element.closest("header")) {
              span.style.border = comp.border || "2px solid #12314f";
              span.style.borderRadius = comp.borderRadius || "8px";
              span.style.backgroundColor = comp.backgroundColor || "#ffffff";
              span.style.justifyContent = "center";
              span.style.padding = "2px 8px";
            } else {
              // Inside tables: eliminate bubble outlines
              span.style.border = "none";
              span.style.borderRadius = "0";
              span.style.backgroundColor = "transparent";
              span.style.boxShadow = "none";
            }

            parent.removeChild(element);
            parent.insertBefore(span, nextSibling);
          });

          const result = await generatePdfFromElement({
            element: wrapper,
            scale: 2,
            quality: 0.95,
            margins: { top: 0, right: 0, bottom: 0, left: 0 },
            orientation: "p",
            format: "a4",
            enableLogging: true,
            logPrefix: "[AboutPolicyEngineeringPage]",
            fitToWidth: true,
          });

          return result.base64;
        } finally {
          if (wrapper.parentNode) {
            document.body.removeChild(wrapper);
          }
        }
      },

      getFormData: () => {
        const safeFieldData = fieldData || {};
        const formData = {
          headerSection: {
            policyNumber: mergedFieldData["policy-number"] || "",
            activeStatus: mergedFieldData["active-status"] || "yes",
            closeProximity: fieldData["close-proximity"] || "no",
            vb64: fieldData["vb-64"] || "tocheck",
          },
          insurancePolicyParticulars: {
            marinePolicyType: fieldData["marine-policy-type"] || "",
            policyNumber: mergedFieldData["policy-number"] || "",
            policyPeriodFrom: fieldData["policy-period-from"] || "",
            totalSumInsured: fieldData["total-sum-insured"] || "",
            limitPerTransit: fieldData["limit-per-transit"] || "",
            limitPerLocation: fieldData["limit-per-location"] || "",
            relevantSi: fieldData["relevant-si"] || "",
          },
          insurancePolicyParticularsCheckboxes: {
            A: checkboxStates["A"] || "blank",
            B: checkboxStates["B"] || "blank",
            C: checkboxStates["C"] || "blank",
            D: checkboxStates["D"] || "blank",
            E: checkboxStates["E"] || "blank",
          },
          subjectMatterDetails: {
            declarationDocDetails: fieldData["declaration-doc-details"] || "",
            natureOfGoods: fieldData["nature-of-goods"] || "",
            valueOfGoods: fieldData["value-of-goods"] || "",
            declarationValueOfGoods:
              fieldData["declaration-value-of-goods"] || "",
            identificationMark: fieldData["identification-mark"] || "",
            declarationIdentificationMark:
              fieldData["declaration-identification-mark"] || "",
            marineOtherDetails: fieldData["marine-other-details"] || "",
            declarationOtherDetails:
              fieldData["declaration-other-details"] || "",
          },
          subjectMatterCheckboxes: {
            "2.1A": checkboxStates["2.1A"] || "blank",
            "2.1B": checkboxStates["2.1B"] || "blank",
            "2.1C": checkboxStates["2.1C"] || "blank",
            "2.1D": checkboxStates["2.1D"] || "blank",
            "2.1E": checkboxStates["2.1E"] || "blank",
          },
          coverageAndClauses: {
            inlandTransitClauses: fieldData["inland-transit-clauses"] || "",
            internationalClauses: fieldData["international-clauses"] || "",
            warrantiesAddOns: fieldData["warranties-add-ons"] || "",
            marineExcessClause: fieldData["marine-excess-clause"] || "",
          },
          coverageCheckboxes: {
            "2.2A": checkboxStates["2.2A"] || "blank",
            "2.2B": checkboxStates["2.2B"] || "blank",
            "2.2C": checkboxStates["2.2C"] || "blank",
            "2.2D": checkboxStates["2.2D"] || "blank",
          },
          locationOfProperty: {
            latitude: safeFieldData["latitude"] || "",
            longitude: safeFieldData["longitude"] || "",
            propertyAddress: safeFieldData["property-address"] || "",
            northDescription: safeFieldData["north-description"] || "",
            westDescription: safeFieldData["west-description"] || "",
            eastDescription: safeFieldData["east-description"] || "",
            southDescription: safeFieldData["south-description"] || "",
            mapImageBase64: mapImage || "",
          },
          policyCheckedStatement:
            fieldData["policy-checked-statement"] ||
            "Insurance policy document thoroughly checked by the undersigned.",
          securityArrangementStatement:
            fieldData["security-arrangement-statement"] ||
            "Security Arrangement: Satisfactory (Round the Clock Presence)\nCompound wall/Gate height: Satisfactory, Fencing/CCTV Camera (Ok)",
        };

        return {
          data: formData,
          metadata: {
            formVersion: "1.0",
            companyGenId: companyGenId,
            totalCheckboxes: Object.keys(checkboxStates).length,
            cattleIntimationGenId: Number(cattleintimationgenid),
          },
        };
      },
    }));

    const toggleCheckbox = (id: string) => {
      // Look at the current automated state of this row
      let currentHasValue = false;
      switch (id) {
        case "A":
          currentHasValue = !!mergedFieldData["type-of-policy"]?.trim();
          break;

        case "B":
          currentHasValue =
            !!mergedFieldData["policy-number"]?.trim() ||
            !!fieldData["policy-period-from"]?.trim();
          break;

        case "C":
          currentHasValue = !!mergedFieldData["total-sum-insured"]?.trim();
          break;

        case "D":
          currentHasValue = !!fieldData["limit-per-transit"]?.trim();
          break;

        case "E":
          currentHasValue = !!fieldData["limit-per-location"]?.trim();
          break;

        case "2.1A":
          currentHasValue =
            !!mergedFieldData["asset"]?.trim() ||
            !!mergedFieldData["asset-in-proposal"]?.trim();
          break;

        case "2.1B":
          currentHasValue = !!mergedFieldData["ins-sr-no"]?.trim();
          break;

        case "2.1C":
          currentHasValue = !!mergedFieldData["plate-serial"]?.trim();
          break;

        case "2.1D":
          currentHasValue = !!mergedFieldData["identification-mark"]?.trim();
          break;

        case "2.1E":
          currentHasValue = !!mergedFieldData["other-details"]?.trim();
          break;

        case "2.2A":
          currentHasValue = !!mergedFieldData["excess-clause"]?.trim();
          break;

        case "2.2B":
          currentHasValue = !!mergedFieldData["policy-coverage"]?.trim();
          break;

        case "2.2C":
          currentHasValue = !!mergedFieldData["express-clause"]?.trim();
          break;

        case "2.2D":
          currentHasValue = !!mergedFieldData["any-other-insurance"]?.trim();
          break;
      }

      // Rule 3: If it's currently a Tick, clicking it turns it to a Cross and empties the text!
      if (currentHasValue) {
        switch (id) {
          case "A":
            onFieldChange("marine-policy-type", "");
            break;
          case "B":
            onFieldChange("policy-number", "");
            onFieldChange("policy-period-from", "");
            break;
          case "C":
            onFieldChange("total-sum-insured", "");
            onFieldChange("relevant-si", "");
            break;
          case "D":
            onFieldChange("limit-per-transit", "");
            break;
          case "E":
            onFieldChange("limit-per-location", "");
            break;
          case "2.1A":
            onFieldChange("declaration-doc-details", "");
            break;
          case "2.1B":
            onFieldChange("nature-of-goods", "");
            break;
          case "2.1C":
            onFieldChange("value-of-goods", "");
            onFieldChange("declaration-value-of-goods", "");
            break;
          case "2.1D":
            onFieldChange("identification-mark", "");
            onFieldChange("declaration-identification-mark", "");
            break;
          case "2.1E":
            onFieldChange("marine-other-details", "");
            onFieldChange("declaration-other-details", "");
            break;
          case "2.2A":
            onFieldChange("inland-transit-clauses", "");
            break;
          case "2.2B":
            onFieldChange("international-clauses", "");
            break;
          case "2.2C":
            onFieldChange("warranties-add-ons", "");
            break;
          case "2.2D":
            onFieldChange("marine-excess-clause", "");
            break;
        }
      }
    };
    // ── AUTOMATED RE-EVALUATION LOGIC FOR DYNAMIC REPLICATION ──
    const renderCheckbox = (id: string) => {
      let fieldHasValue = false;

      switch (id) {
        case "A":
          fieldHasValue = !!fieldData["marine-policy-type"]?.trim();
          break;
        case "B":
          fieldHasValue =
            !!mergedFieldData["policy-number"]?.trim() ||
            !!fieldData["policy-period-from"]?.trim();
          break;

        case "C":
          fieldHasValue = !!mergedFieldData["total-sum-insured"]?.trim();
          break;

        case "D":
          fieldHasValue = !!fieldData["limit-per-transit"]?.trim();
          break;
        case "E":
          fieldHasValue = !!fieldData["limit-per-location"]?.trim();
          break;
        case "2.1A":
          fieldHasValue = !!fieldData["declaration-doc-details"]?.trim();
          break;
        case "2.1B":
          fieldHasValue = !!fieldData["nature-of-goods"]?.trim();
          break;

        case "2.1C": // Row H
          fieldHasValue = !!fieldData["value-of-goods"]?.trim();
          break;

        case "2.1D": // Row I
          fieldHasValue = !!fieldData["identification-mark"]?.trim();
          break;

        case "2.1E": // Row J
          fieldHasValue = !!fieldData["marine-other-details"]?.trim();
          break;

        case "2.2A":
          fieldHasValue = !!fieldData["inland-transit-clauses"]?.trim();
          break;
        case "2.2B":
          fieldHasValue = !!fieldData["international-clauses"]?.trim();
          break;
        case "2.2C":
          fieldHasValue = !!fieldData["warranties-add-ons"]?.trim();
          break;
        case "2.2D":
          fieldHasValue = !!fieldData["marine-excess-clause"]?.trim();
          break;
        default:
          fieldHasValue = false;
      }

      return (
        <div
          className="inline-block w-4 h-4 text-center leading-[14px] border border-[#888] bg-white select-none cursor-pointer hover:bg-gray-50 transition-colors"
          style={{ fontSize: "11px", fontWeight: "bold" }}
          onClick={() => toggleCheckbox(id)}
        >
          {fieldHasValue ? (
            <span style={{ color: "#006400", fontWeight: "900" }}>✓</span>
          ) : (
            <span className="text-red-600" style={{ fontWeight: "900" }}>
              ✗
            </span>
          )}
        </div>
      );
    };
    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };
    const handleDragLeave = () => {
      setIsDragging(false);
    };
    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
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
      fileInputRef.current?.click();
    };

    const securityText =
      fieldData["security-arrangement-statement"] ||
      `1. Security Arrangement: Satisfactory; round-the-clock security personnel deployed at the premises.
2. CCTV Surveillance: Cameras installed at critical locations and found operational during inspection.
3. Access Control: Entry system in place with access restricted to authorized personnel only.
4. General Site Condition: Housekeeping found satisfactory for the operation of machinery/equipment.`;

    const securityLineCount = securityText.split("\n").length;

    return (
      <div
        ref={rootRef}
        className="w-full h-full flex justify-center bg-gray-50/30"
        data-tab="about-policy"
      >
        <fieldset disabled={readOnly}>
          <div
            className="w-full max-w-[176mm] h-full flex flex-col bg-white relative overflow-hidden"
            style={{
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
          `,
              }}
            />
            <header
              className="mt-6 mb-2"
              style={{ width: "176mm", padding: "4px 0" }}
            >
              <div
                className="flex items-center flex-nowrap w-full"
                style={{
                  whiteSpace: "nowrap",
                  gap: "8px",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div
                  className="flex items-center gap-[8px]"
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
                    value={mergedFieldData["policy-number"] || ""}
                    onChange={(e) =>
                      onFieldChange("policy-number", e.target.value)
                    }
                    className="border-0 bg-transparent outline-none focus:outline-none w-[140px] rounded-[10px] bg-white hover:shadow-md transition-shadow"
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
                  className="flex items-center gap-[8px]"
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
                      padding: "3px 10px",
                      border: "2px solid #12314f",
                      fontWeight: "700",
                      fontSize: "12px",
                      appearance: "none",
                      width: "88px",
                    }}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                    <option value="tocheck">To Check</option>
                  </select>
                </div>
                <div
                  className="flex items-center gap-[8px]"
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
                      padding: "3px 10px",
                      border: "2px solid #12314f",
                      fontWeight: "700",
                      fontSize: "12px",
                      appearance: "none",
                      width: "88px",
                    }}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                    <option value="tocheck">To Check</option>
                  </select>
                </div>
                <div
                  className="flex items-center gap-[8px]"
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
                      padding: "3px 10px",
                      border: "2px solid #12314f",
                      fontWeight: "700",
                      fontSize: "12px",
                      appearance: "none",
                      width: "88px",
                    }}
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                    <option value="tocheck">To Check</option>
                  </select>
                </div>
              </div>
            </header>
            <main className="mt-[5px] border-0" style={{ width: "176mm" }}>
              {/* Section 2 */}
              <div
                style={{
                  fontWeight: "bold",
                  fontSize: "12pt",
                  marginBottom: "5px",
                }}
              >
                2. INSURANCE POLICY PARTICULARS: (Checked)
              </div>
              <table
                className="w-full border-collapse mt-[5px] border border-[#888]"
                style={{
                  fontSize: "11pt",
                  tableLayout: "fixed",
                  borderRight: "1px solid #888",
                }}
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
                      Type of Policy:
                    </td>
                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        width: "65%",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["marine-policy-type"] || ""}
                        placeholder="Machinery Breakdown (MB)"
                        onChange={(e) =>
                          onFieldChange("marine-policy-type", e.target.value)
                        }
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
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

                  {/* Row B */}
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
                      Policy No. & period
                    </td>
                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <input
                          type="text"
                          value={mergedFieldData["policy-number"] || ""}
                          onChange={(e) =>
                            onFieldChange("policy-number", e.target.value)
                          }
                          className="flex-grow border-0 bg-transparent outline-none focus:bg-white"
                          style={{
                            fontFamily:
                              "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                            fontSize: "11pt",
                            padding: "1px 3px",
                          }}
                        />
                        <div
                          style={{
                            fontSize: "10pt",
                            whiteSpace: "nowrap",
                            paddingRight: "4px",
                          }}
                        >
                          <span style={{ fontWeight: "bold" }}>From: </span>

                          <input
                            type="text"
                            value={mergedFieldData["policy-period-from"] || ""}
                            onChange={(e) =>
                              onFieldChange(
                                "policy-period-from",
                                e.target.value,
                              )
                            }
                            className="border-b border-gray-300 bg-transparent outline-none w-[150px] text-center"
                            style={{ fontSize: "9.5pt" }}
                          />
                        </div>
                      </div>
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

                  {/* Row C */}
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
                      Total sum insured
                    </td>
                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <input
                          type="text"
                          value={mergedFieldData["total-sum-insured"] || ""}
                          onChange={(e) =>
                            onFieldChange("total-sum-insured", e.target.value)
                          }
                          className="flex-grow border-0 bg-transparent outline-none text-[#800000] focus:bg-white"
                          style={{
                            fontFamily:
                              "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                            fontSize: "11pt",
                            padding: "1px 3px",
                            fontWeight: "bold",
                          }}
                        />
                        <div
                          style={{
                            fontSize: "10pt",
                            whiteSpace: "nowrap",
                            paddingRight: "4px",
                          }}
                        >
                          <input
                            type="text"
                            value={
                              mergedFieldData["relevant-si"] ||
                              "Relevant [SI] = [CIF] + 10%"
                            }
                            onChange={(e) =>
                              onFieldChange("relevant-si", e.target.value)
                            }
                            className="border-0 bg-transparent outline-none focus:bg-white"
                            style={{
                              fontWeight: "bold",
                              fontSize: "10pt",
                              width: "210px",
                              padding: "1px 2px",
                            }}
                          />
                        </div>
                      </div>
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

                  {/* Row D */}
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
                      Limit per Transit
                    </td>
                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={fieldData["limit-per-transit"] || ""}
                        onChange={(e) =>
                          onFieldChange("limit-per-transit", e.target.value)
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
                      {renderCheckbox("D")}
                    </td>
                  </tr>

                  {/* Row E */}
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
                      Limit per Location
                    </td>
                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={fieldData["limit-per-location"] || ""}
                        onChange={(e) =>
                          onFieldChange("limit-per-location", e.target.value)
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
                      {renderCheckbox("E")}
                    </td>
                  </tr>

                  {/* Section 2.1 Header Row */}
                  {/* Section 2.1 Header Row */}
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

                  {/* Row F - Asset */}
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
                      Asset
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={
                          mergedFieldData["asset"] ||
                          mergedFieldData["asset-in-proposal"] ||
                          ""
                        }
                        onChange={(e) => onFieldChange("asset", e.target.value)}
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
                      {renderCheckbox("2.1A")}
                    </td>
                  </tr>

                  {/* Row G - Ins.Sr.No */}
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
                      Ins.Sr.No
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["ins-sr-no"] || ""}
                        placeholder="35"
                        onChange={(e) =>
                          onFieldChange("ins-sr-no", e.target.value)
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
                      {renderCheckbox("2.1B")}
                    </td>
                  </tr>

                  {/* Row H - Plate/Serial */}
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
                      H.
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
                      Plate/Serial
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["plate-serial"] || ""}
                        placeholder="As per Declaration"
                        onChange={(e) =>
                          onFieldChange("plate-serial", e.target.value)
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
                      {renderCheckbox("2.1C")}
                    </td>
                  </tr>

                  {/* Row I - Identification Mark */}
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
                      I.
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
                      Identification Mark
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["identification-mark"] || ""}
                        placeholder="As per OEM"
                        onChange={(e) =>
                          onFieldChange("identification-mark", e.target.value)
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
                      {renderCheckbox("2.1D")}
                    </td>
                  </tr>

                  {/* Row J - Other Details */}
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
                      J.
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
                      Other Details
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["other-details"] || ""}
                        placeholder="As per Invoice (As per Declaration)"
                        onChange={(e) =>
                          onFieldChange("other-details", e.target.value)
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
                      {renderCheckbox("2.1E")}
                    </td>
                  </tr>

                  {/* Section 2.2 Header Row */}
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
                      MAIN COVERAGE & CLAUSES:
                    </td>
                  </tr>

                  {/* Row K */}
                  <tr
                    className="border-b border-[#888]"
                    style={{ height: "20px" }}
                  >
                    <td
                      className="border-r border-[#888] text-center align-top"
                      style={{
                        padding: "0 8px",
                        fontWeight: "bold",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      K.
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
                      EXCESS CLAUSE:
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["excess-clause"] || ""}
                        placeholder="1.00 % of SI or minimum Rs 5000/-"
                        onChange={(e) =>
                          onFieldChange("excess-clause", e.target.value)
                        }
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "11pt",
                          padding: "1px 3px",
                          fontWeight: "bold",
                          color: "#003d82",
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

                  {/* Row L */}
                  <tr
                    className="border-b border-[#888]"
                    style={{ height: "20px" }}
                  >
                    <td
                      className="border-r border-[#888] text-center align-top"
                      style={{
                        padding: "0 8px",
                        fontWeight: "bold",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      L.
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
                      POLICY COVERAGE:
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["policy-coverage"] || ""}
                        placeholder="Risk Coverage associated with EI Policy."
                        onChange={(e) =>
                          onFieldChange("policy-coverage", e.target.value)
                        }
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "11pt",
                          padding: "1px 3px",
                          fontWeight: "bold",
                          color: "#003d82",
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

                  {/* Row M */}
                  <tr
                    className="border-b border-[#888]"
                    style={{ height: "20px" }}
                  >
                    <td
                      className="border-r border-[#888] text-center align-top"
                      style={{
                        padding: "0 8px",
                        fontWeight: "bold",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      M.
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
                      ANY EXPRESS CLAUSE
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["express-clause"] || ""}
                        placeholder="As per Annexure (attached)"
                        onChange={(e) =>
                          onFieldChange("express-clause", e.target.value)
                        }
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "11pt",
                          padding: "1px 3px",
                          fontWeight: "bold",
                          color: "#003d82",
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

                  {/* Row N */}
                  <tr
                    className="border-b border-[#888]"
                    style={{ height: "20px" }}
                  >
                    <td
                      className="border-r border-[#888] text-center align-top"
                      style={{
                        padding: "0 8px",
                        fontWeight: "bold",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      N.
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
                      ANY OTHER INSURANCE
                    </td>

                    <td
                      className="border-r border-[#888] align-top bg-gray-0"
                      style={{
                        padding: "0 8px",
                        height: "20px",
                        lineHeight: "20px",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["any-other-insurance"] || ""}
                        placeholder="None"
                        onChange={(e) =>
                          onFieldChange("any-other-insurance", e.target.value)
                        }
                        className="w-full border-0 bg-transparent outline-none focus:bg-white"
                        style={{
                          fontFamily:
                            "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                          fontSize: "11pt",
                          padding: "1px 3px",
                          fontWeight: "bold",
                          color: "#003d82",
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
                      {renderCheckbox("2.2D")}
                    </td>
                  </tr>
                  <tr className="bg-gray-50" style={{ fontStyle: "italic" }}>
                    <td colSpan={4} style={{ padding: "4px 8px" }}>
                      <textarea
                        value={
                          fieldData["policy-checked-statement"] ??
                          "# Insurance policy document thoroughly checked by the undersigned."
                        }
                        onChange={(e) =>
                          onFieldChange(
                            "policy-checked-statement",
                            e.target.value,
                          )
                        }
                        className="w-full bg-transparent border-0 outline-none resize-none overflow-hidden"
                        rows={1}
                        style={{
                          fontStyle: "italic",
                          fontSize: "11pt",
                          fontFamily: "inherit",
                        }}
                      />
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
                          width: "10%",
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
                          width: "17%",
                          height: "24px",
                          lineHeight: "24px",
                          padding: "0",
                        }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["latitude"] || ""}
                          onChange={(e) => handleLatitudeChange(e.target.value)}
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
                          width: "10%",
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
                          width: "17%",
                          height: "24px",
                          lineHeight: "24px",
                          padding: "0",
                        }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["longitude"] || ""}
                          onChange={(e) =>
                            handleLongitudeChange(e.target.value)
                          }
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
                          width: "8%",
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
                          width: "38%",
                          minHeight: "32px",
                          padding: "2px 4px",
                          verticalAlign: "middle",
                        }}
                      >
                        <input
                          type="text"
                          value={
                            fieldData["property-address"] ||
                            restoredAddress ||
                            ""
                          }
                          onChange={(e) =>
                            onFieldChange("property-address", e.target.value)
                          }
                          className="w-full border-0 bg-transparent outline-none focus:bg-white"
                          style={{
                            fontFamily:
                              "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                            fontSize: "9pt",
                            lineHeight: "1.2",
                            padding: "1px 2px",
                          }}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table
                  className="w-full border-collapse mt-[5px] border border-[#888]"
                  style={{ fontSize: "11pt", width: "100%" }}
                >
                  <tbody>
                    {/* North Boundary */}
                    <tr className="border-b border-[#888]">
                      <td
                        colSpan={3}
                        className="bg-gray-0 text-center hover:bg-gray-100 transition-colors"
                        style={{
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
                      </td>
                    </tr>

                    {/* West / Map / East */}
                    <tr className="border-b border-[#888]">
                      {/* West Description */}
                      <td
                        className="border-r border-[#888] bg-gray-0 hover:bg-gray-100 transition-colors"
                        style={{
                          width: "10%",
                          padding: "8px 6px",
                          verticalAlign: "top",
                        }}
                      >
                        <div
                          className="flex flex-col h-full justify-between"
                          style={{ minHeight: "280px" }}
                        >
                          <div
                            className="flex-grow mb-2"
                            style={{ minHeight: "0" }}
                          >
                            <textarea
                              value={fieldData["west-description"] || ""}
                              onChange={(e) =>
                                onFieldChange(
                                  "west-description",
                                  e.target.value,
                                )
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
                              width: "50px",
                            }}
                          >
                            🧭
                          </div>
                        </div>
                      </td>

                      {/* Center Map Box */}
                      <td
                        className="border-r border-[#888] bg-gray-0 relative hover:bg-gray-100 transition-all"
                        style={{
                          width: "80%",
                          padding: "0",
                          verticalAlign: "middle",
                        }}
                      >
                        <div
                          className="w-full relative cursor-pointer"
                          style={{
                            height: "280px",
                            minHeight: "280px",
                            maxHeight: "280px",
                            overflow: "hidden",
                          }}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={handleMapClick}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            style={{ display: "none" }}
                          />
                          <div
                            className="w-full h-full flex items-center justify-center text-[#666]"
                            style={{
                              fontSize: "11pt",
                              overflow: "hidden",
                              padding: mapImage ? "0" : "8px",
                            }}
                          >
                            {mapImage ? (
                              <img
                                src={mapImage}
                                alt="Map Location Snapshot"
                                className="w-full h-full object-contain"
                                style={{
                                  display: "block",
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "contain",
                                }}
                              />
                            ) : (
                              <div className="text-center p-4">
                                {isDragging ? (
                                  <div
                                    className="text-[#0b54a0]"
                                    style={{ fontWeight: "bold" }}
                                  >
                                    📷 Drop image here
                                  </div>
                                ) : (
                                  <>
                                    <div>
                                      📷 Map of Location Will Be Imported Here
                                    </div>
                                    <br />
                                    <small>
                                      (
                                      {fieldData["property-address"] ||
                                        "Address will appear here"}
                                      )
                                    </small>
                                    <br />
                                    <br />
                                    <small
                                      className="text-[#0b54a0]"
                                      style={{ fontWeight: "bold" }}
                                    >
                                      Click or Drag & Drop image
                                    </small>
                                  </>
                                )}
                              </div>
                            )}
                          </div>{" "}
                        </div>
                      </td>

                      {/* East Description */}
                      <td
                        className="bg-gray-0 hover:bg-gray-100 transition-colors"
                        style={{
                          width: "15%",
                          padding: "8px 6px",
                          verticalAlign: "top",
                        }}
                      >
                        <div
                          className="flex flex-col h-full justify-between"
                          style={{ minHeight: "280px" }}
                        >
                          <div
                            className="flex-grow mb-1"
                            style={{ minHeight: "0" }}
                          >
                            <textarea
                              value={fieldData["east-description"] || ""}
                              onChange={(e) =>
                                onFieldChange(
                                  "east-description",
                                  e.target.value,
                                )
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
                              width: "50px",
                            }}
                          >
                            🧭
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* South Boundary */}
                    <tr className="border-t border-[#888]">
                      <td
                        colSpan={3}
                        className="bg-gray-0 text-center hover:bg-gray-100 transition-colors"
                        style={{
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
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div
                  className="w-full border border-[#888] bg-gray-50 mt-[5px] hover:bg-gray-100 transition-colors"
                  style={{
                    height: securityLineCount > 4 ? "28mm" : "20mm",
                    padding: "2px 1px",
                    margin: 0,
                    fontSize: "10.8pt",
                    lineHeight: "1.45",
                    fontFamily:
                      "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif",
                    boxSizing: "border-box",
                  }}
                >
                  <textarea
                    value={securityText}
                    onChange={(e) => {
                      const lines = e.target.value.split("\n");

                      if (lines.length <= 6) {
                        onFieldChange(
                          "security-arrangement-statement",
                          e.target.value,
                        );
                      }
                    }}
                    // onKeyDown={(e) => {
                    //   if (e.key === "Enter") {
                    //     const currentLines =
                    //       e.currentTarget.value.split("\n").length;

                    //     if (currentLines >= 6) {
                    //       e.preventDefault();
                    //     }
                    //   }
                    // }}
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
                </div>
              </div>
            </main>
            <div className="absolute bottom-1 left-0"></div>
          </div>
        </fieldset>
      </div>
    );
  },
);

AboutPolicyEngineeringPage.displayName = "AboutPolicyEngineeringPage";
export default AboutPolicyEngineeringPage;
