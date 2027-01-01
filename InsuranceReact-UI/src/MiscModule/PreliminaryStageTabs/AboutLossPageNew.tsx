/**
 * About Loss Page Component
 *
 * Third page of the survey report containing:
 * - Initial information of loss occurrence
 * - Affected asset description with image upload
 * - LOR (List of Requirements) raised
 *
 * TODO: When integrating with backend:
 * - Save image to cloud storage
 * - Implement auto-save for contentEditable fields
 * - Save LOR table data structure
 */

import React, {
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import { Plus, Minus } from "lucide-react";
import {
  SurveyFieldData,
  initialSurveyData,
} from "../../MISC_DUMMY_DATA/SurveyFieldData";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";
import { shortcutSwapper } from "../helperFunction/shortcutSwapper";
import axios from "axios";
import { API_BASE_URL } from "../../api-constants/baseUrls";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

interface AboutLossPageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  referenceNo: string;

  cattleintimationgenid: number;
  tagNo: string;
  readOnly?: boolean;
  disableTemplateFetch?: boolean;
}
interface LorRequirement {
  left: string;
  right: string;
}
export interface AboutLossFormData {
  initialInformation: string;
  assetDescription: string;
  lorRequirements: LorRequirement[];
}
export interface AboutLossPageRef {
  generatePdfBase64: () => Promise<string>;
  getFormData: () => AboutLossFormData;
  replaceShortcuts: (shortcutValues: Record<string, string>) => void;
  setFormData: (data: AboutLossFormData) => void;
  clearFormData: () => void;
  getUploadedImage: () => string | null;
  waitForImageReady: () => Promise<void>;
}

const AboutLossPageNew = forwardRef<AboutLossPageRef, AboutLossPageProps>(
  (
    {
      fieldData,
      onFocus,
      onFieldChange,
      onFormatUpdate,
      referenceNo,
      cattleintimationgenid,
      tagNo,
      readOnly = false,
      disableTemplateFetch = false,
    },
    ref,
  ) => {
    const initialInfoRef = useRef<HTMLDivElement>(null);
    const assetDescriptionRef = useRef<HTMLDivElement>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const lorSectionRef = useRef<HTMLDivElement>(null);

    const lastValidContentRef = useRef({
      initialInfo: "",
      assetDescription: "",
    });
    const isFireLossPage =
      disableTemplateFetch ||
      new URLSearchParams(window.location.search)
        .get("nonMotorType")
        ?.toLowerCase() === "fire";

    const [lorRequirements, setLorRequirements] = useState<LorRequirement[]>(
      () =>
        isFireLossPage
          ? [
              {
                left: "Policy copy with schedule and endorsements",
                right: "Claim form",
              },
              {
                left: "FIR / police complaint (if applicable)",
                right: "Fire brigade report / attendance certificate",
              },
              {
                left: "Panchnama / spot survey report",
                right: "Photographs and video evidence",
              },
              {
                left: "Purchase invoices / fixed asset register",
                right: "Stock statements / stock register / GST returns",
              },
              {
                left: "Repair estimates / OEM report",
                right: "Salvage segregation statement",
              },
              {
                left: "Previous loss history",
                right: "Any other relevant document",
              },
            ]
          : [
              {
                left: "Policy with the list of the Insured Items.",
                right: "Health-Certificate at policy commencement.",
              },
              {
                left: "Pre-Inspection if any?",
                right: "Claim-form mentioning brief details of loss.",
              },
              {
                left: "Post Mortem Report by the qualified doctor.",
                right: "Valuation Report by the qualified doctor.",
              },
              {
                left: "Witness (5) for Panchama",
                right: "Any other documents relevant",
              },
            ],
    );

    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const imageFetchPromiseRef = useRef<Promise<void>>(Promise.resolve());
    const [imageUuid, setImageUuid] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previousUuid, setPreviousUuid] = useState<string | null>(null);

    const [initialInfo, setInitialInfo] = useState("");
    const [assetDescription, setAssetDescription] = useState("");

    const assetDetail = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.assetDetail,
    );
    const insuredName = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.insuredName,
    );
    const surveyorMobile = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.surveyorMobile,
    );
    const estimatedAmount = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.estimatedAmount,
    );
    console.log(assetDetail);
    const companyGenId = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId,
    );

    const replaceShortcutsInHTML = (
      html: string,
      shortcutValues: Record<string, string>,
    ): string => {
      console.log(
        "[AboutLossPageNew] replaceShortcutsInHTML - Input HTML:",
        html,
      );
      console.log(
        "[AboutLossPageNew] Shortcut values available:",
        Object.keys(shortcutValues).length,
      );
      let result = html;
      const shortcutPattern = /\{([^}]+)\}/g;
      let match;
      shortcutPattern.lastIndex = 0;
      while ((match = shortcutPattern.exec(html)) !== null) {
        const fullMatch = match[0];
        const shortcutName = match[1];

        console.log(
          `[AboutLossPageNew] Found shortcut: ${fullMatch}, extracting key: ${shortcutName}`,
        );
        if (shortcutValues.hasOwnProperty(shortcutName)) {
          const value = shortcutValues[shortcutName];
          console.log(
            `[AboutLossPageNew] ✅ Replacing ${fullMatch} with: "${value}"`,
          );
          result = result.split(fullMatch).join(value);
        } else {
          console.log(
            `[AboutLossPageNew] ❌ Shortcut ${fullMatch} not found in values - leaving as is`,
          );
          console.log(
            `[AboutLossPageNew] Available shortcuts:`,
            Object.keys(shortcutValues).slice(0, 10).join(", "),
            "...",
          );
        }
      }

      console.log(
        "[AboutLossPageNew] replaceShortcutsInHTML - Output HTML:",
        result,
      );
      return result;
    };
    useImperativeHandle(
      ref,
      () => ({
        generatePdfBase64: async () => {
          const root = document.querySelector<HTMLElement>('[data-tab="about-loss"]');
          const pageEl = pageRef.current;
          const prevRootStyle = root?.getAttribute("style") || "";
          const prevPageStyle = pageEl?.getAttribute("style") || "";

          if (isFireLossPage && root && pageEl) {
            root.style.height = "auto";
            root.style.overflow = "visible";
            pageEl.style.height = "auto";
            pageEl.style.overflow = "visible";
            pageEl.style.padding = "4mm 10mm 6mm 10mm";
            pageEl.style.boxSizing = "border-box";

            // Temporarily tighten vertical heights so all 12 LOR rows + Remark fit on 1 A4 page
            if (initialInfoRef.current) {
              initialInfoRef.current.style.minHeight = "0px";
              initialInfoRef.current.style.padding = "4px 6px";
              initialInfoRef.current.style.fontSize = "11.5pt";
              initialInfoRef.current.style.lineHeight = "1.2";
            }
            if (assetDescriptionRef.current) {
              assetDescriptionRef.current.style.minHeight = "0px";
              assetDescriptionRef.current.style.maxHeight = "none";
              assetDescriptionRef.current.style.padding = "4px 6px";
              assetDescriptionRef.current.style.fontSize = "11.5pt";
              assetDescriptionRef.current.style.lineHeight = "1.22";
            }
          }

          try {
            const result = await generatePdfFromElement({
              element: '[data-tab="about-loss"]',
              scale: 2,
              quality: 0.95,
              margins: isFireLossPage
                ? { top: 10, right: 12, bottom: 12, left: 12 }
                : { top: 8, right: 8, bottom: 8, left: 8 },
              orientation: "p",
              format: "a4",
              enableLogging: true,
              logPrefix: "[AboutLossPageNew]",
            });
            console.log("[AboutLossPageNew] Result:", {
              fileSizeKB: result.fileSizeKB,
              fileSizeMB: result.fileSizeMB,
              pageCount: result.pageCount,
            });
            return result.base64;
          } finally {
            if (isFireLossPage && root && pageEl) {
              root.setAttribute("style", prevRootStyle);
              pageEl.setAttribute("style", prevPageStyle);
              if (initialInfoRef.current) {
                initialInfoRef.current.style.minHeight = "";
                initialInfoRef.current.style.padding = "";
                initialInfoRef.current.style.fontSize = "12pt";
                initialInfoRef.current.style.lineHeight = "1.3";
              }
              if (assetDescriptionRef.current) {
                assetDescriptionRef.current.style.minHeight = "";
                assetDescriptionRef.current.style.maxHeight = "";
                assetDescriptionRef.current.style.padding = "";
                assetDescriptionRef.current.style.fontSize = "13pt";
                assetDescriptionRef.current.style.lineHeight = "1.3";
              }
            }
          }
        },
        getFormData: () => {
          const initialInformationHTML =
            initialInfoRef.current?.innerHTML || "";
          const assetDescriptionHTML =
            assetDescriptionRef.current?.innerHTML || "";
          const formData: AboutLossFormData = {
            initialInformation: initialInformationHTML,
            assetDescription: assetDescriptionHTML,
            lorRequirements: lorRequirements,
          };
          return formData;
        },
        replaceShortcuts: (shortcutValues: Record<string, string>) => {
          console.log(
            "[AboutLossPageNew] replaceShortcuts() called with:",
            shortcutValues,
          );

          const initialInfoDiv = initialInfoRef.current;
          if (initialInfoDiv) {
            const originalText = initialInfoDiv.innerHTML;
            const newText = replaceShortcutsInHTML(
              originalText,
              shortcutValues,
            );
            if (originalText !== newText) {
              initialInfoDiv.innerHTML = newText;
              onFieldChange("initial-info", newText);
            }
          }
          const assetDescriptionDiv = assetDescriptionRef.current;
          if (assetDescriptionDiv) {
            const originalText = assetDescriptionDiv.innerHTML;
            const newText = replaceShortcutsInHTML(
              originalText,
              shortcutValues,
            );
            if (originalText !== newText) {
              assetDescriptionDiv.innerHTML = newText;
              onFieldChange("asset-description", newText);
            }
          }
          const updatedLorRequirements = lorRequirements.map((req, index) => {
            const originalLeft = req.left;
            const originalRight = req.right;

            const newLeft = replaceShortcutsInHTML(
              originalLeft,
              shortcutValues,
            );
            const newRight = replaceShortcutsInHTML(
              originalRight,
              shortcutValues,
            );
            if (originalLeft !== newLeft || originalRight !== newRight) {
              console.log(`[AboutLossPageNew] LOR Row ${index + 1} updated`);
            }
            return {
              left: newLeft,
              right: newRight,
            };
          });
          setLorRequirements(updatedLorRequirements);
        },
        setFormData: (data: AboutLossFormData) => {
          console.log("[AboutLossPageNew] setFormData() called with:", data);
          const initialInfoDiv = initialInfoRef.current;
          if (initialInfoDiv && data.initialInformation?.trim()) {
            initialInfoDiv.innerHTML = data.initialInformation;
            setInitialInfo(data.initialInformation);
            onFieldChange("initial-info", data.initialInformation);
          }
          const assetDescriptionDiv = assetDescriptionRef.current;
          if (assetDescriptionDiv && data.assetDescription?.trim()) {
            assetDescriptionDiv.innerHTML = data.assetDescription;
            setAssetDescription(data.assetDescription);
            onFieldChange("asset-description", data.assetDescription);
          }
          if (data.lorRequirements?.length) {
            setLorRequirements(data.lorRequirements);
          }
        },
        clearFormData: () => {
          const templateInitialInfo = initialSurveyData["initial-info"];
          console.log(
            "[AboutLossPageNew] Original template (before swap):",
            templateInitialInfo,
          );
          const processedInitialInfo = shortcutSwapper(templateInitialInfo);
          console.log(
            "[AboutLossPageNew] Processed template (after swap):",
            processedInitialInfo,
          );
          const initialInfoDiv = initialInfoRef.current;
          if (initialInfoDiv) {
            initialInfoDiv.innerHTML = processedInitialInfo;
            onFieldChange("initial-info", processedInitialInfo);
          }
          const assetDescriptionDiv = assetDescriptionRef.current;
          if (assetDescriptionDiv) {
            assetDescriptionDiv.innerHTML =
              initialSurveyData["asset-description"];
            onFieldChange(
              "asset-description",
              initialSurveyData["asset-description"],
            );
          }
          const defaultLorTemplate = [
            {
              left: "Policy with the list of the Insured Items.",
              right: "Health-Certificate at policy commencement.",
            },
            {
              left: "Pre-Inspection if any?",
              right: "Claim-form mentioning brief details of loss.",
            },
            {
              left: "Post Mortem Report by the qualified doctor.",
              right: "Valuation Report by the qualified doctor.",
            },
            {
              left: "Witness (5) for Panchama",
              right: "Any other documents relevant",
            },
          ];
          setLorRequirements(defaultLorTemplate);
        },
        getUploadedImage: () => uploadedImage,
        waitForImageReady: async () => {
  // Wait until API image fetch completes
  await imageFetchPromiseRef.current;

  // Wait for React to update the DOM
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

  const img = pageRef.current?.querySelector(
    'img[alt="Uploaded"]'
  ) as HTMLImageElement | null;

  if (!img) {
    console.warn("About Loss image element not found");
    return;
  }

  if (!img.complete) {
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
  }

  console.log("About Loss image ready:", {
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    srcAvailable: !!img.src,
  });
},
      }),
      [lorRequirements, replaceShortcutsInHTML, onFieldChange, uploadedImage],
    );

    const nonMotorType = useSelector(
      (state: any) => state.miscIntimation.nonMotorType,
    );

    const splitHtmlContent = (html: string) => {
      const regex = /(<strong>\s*Survey observations:\s*<\/strong>)/i;
      const parts = html.split(regex);

      return {
        initialInfo: parts[0] || "",
        assetDescription: parts[1] && parts[2] ? parts[1] + parts[2] : "",
      };
    };

    const dateLoss = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.dateLoss,
    );
    const lossTime = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.lossTime,
    );
    const dateSurvey = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.dateSurvey,
    );
    const placeOfLoss = useSelector(
      (state: RootState) =>
        state.miscIntimation.cattleIntimationDetails?.placeLoss,
    );

    const formatDate = (date: string | null | undefined) => {
      if (!date) return "________";
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = String(d.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    };

    const formatTime = (time: string | null | undefined) => {
      if (!time) return "________";
      const [hour, minute] = time.split(":");
      const date = new Date();
      date.setHours(Number(hour), Number(minute));
      return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    };

    const replacePlaceholders = (html: string) => {
      return html
        .replace(/OWNER_NAME/g, insuredName || "________")
        .replace(/SURVEYOR_NUMBER/g, surveyorMobile || "________")
        .replace(/ENTER_AMOUNT/g, estimatedAmount?.toString() || "________")
        .replace(/LOSS_DATE/g, formatDate(dateLoss))
        .replace(/SURVEY_DATE/g, formatDate(dateSurvey))
        .replace(/LOSS_TIME/g, formatTime(lossTime))
        .replace(/PLACE_OF_LOSS/g, placeOfLoss || "________")
        .replace(
          /FIR_DETAILS/g,
          "FIR was not lodged by the claimant regarding the said incident.",
        );
    };

    const fetchAboutLossByType = async () => {
      try {
        const response = await axios.get(
          `${API_BASE_URL}/cattle/getAboutLossByType`,
          {
            params: { nonMotorType },
          },
        );
        const data = response.data?.data;
        if (data?.htmlBody) {
          const processedHtml = replacePlaceholders(data.htmlBody);
          const { initialInfo, assetDescription } =
            splitHtmlContent(processedHtml);
          setInitialInfo(initialInfo);
          setAssetDescription(assetDescription);
          if (
            initialInfoRef.current &&
            !initialInfoRef.current.innerHTML.trim()
          ) {
            initialInfoRef.current.innerHTML = initialInfo;
          }
          if (
            assetDescriptionRef.current &&
            !assetDescriptionRef.current.innerHTML.trim()
          ) {
            assetDescriptionRef.current.innerHTML = assetDescription;
          }

          onFieldChange("initial-info", initialInfo);
          onFieldChange("asset-description", assetDescription);
        }
      } catch (error) {
        console.error("Failed to fetch About Loss data:", error);
      }
    };

    useEffect(() => {
      console.log("🔥 nonMotorType:", nonMotorType);
    }, [nonMotorType]);

    useEffect(() => {
      if (!nonMotorType) return;
      fetchAboutLossByType();
    }, [
      nonMotorType,
      insuredName,
      surveyorMobile,
      estimatedAmount,
      dateLoss,
      lossTime,
      dateSurvey,
      placeOfLoss,
    ]);
    const addLorRow = () => {
      if (readOnly) return;
      if (!isContentWithinPage()) {
        return;
      }

      const nextRows = [...lorRequirements, { left: "", right: "" }];

      setLorRequirements(nextRows);

      requestAnimationFrame(() => {
        if (!isContentWithinPage()) {
          setLorRequirements(lorRequirements);
        }
      });
    };
    const removeLorRow = () => {
      if (readOnly) return;
      if (lorRequirements.length > 1) {
        setLorRequirements(lorRequirements.slice(0, -1));
      } else {
        console.log(
          "[AboutLossPageNew] Cannot remove - minimum 1 row required",
        );
      }
    };
    const updateLorCell = (
      index: number,
      field: "left" | "right",
      value: string,
    ) => {
      if (readOnly) return;
      console.log(
        `[AboutLossPageNew] LOR cell updated - Row ${index + 1}, Field: ${field}, Value:`,
        value,
      );
      const updated = [...lorRequirements];
      updated[index][field] = value;
      setLorRequirements(updated);
    };
    const handleImageClick = () => {
      if (readOnly) return;
      fileInputRef.current?.click();
    };
    const uploadImageToServer = async (file: File) => {
      if (readOnly) return;
      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("referenceNo", referenceNo);
        formData.append("uploadType", "images");
        const response = await axios.post(
          `${API_BASE_URL}/restore/uploadFile`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } },
        );
        if (response.data?.uuid) {
          const uuid = response.data.uuid;
          const fileType = file.type.split("/")[1];

          const name = uuid.substring(0, uuid.lastIndexOf("."));
          const ext = uuid.substring(uuid.lastIndexOf("."));
          const lossUuid = `${name}_loss${ext}`;
          if (previousUuid) {
            await deletePreviousImage(previousUuid);
          }
          setPreviousUuid(uuid);
          setImageUuid(lossUuid);
          await submitFinalDocument(uuid, fileType);
        }
      } catch (error) {
        console.error("Image upload failed:", error);
      } finally {
        setIsUploading(false);
      }
    };

    const fetchLossImageFromFinalDocument = async () => {
      try {
        console.log("Step 1: Calling finalDocumentView API");

        const response = await axios.get(
          `${API_BASE_URL}/surveyWizad/finalDocumentView`,
          {
            params: {
              companyGenId: companyGenId,
              insurenceGenId: cattleintimationgenid,
              vehicleNumber: assetDetail,
              requestFor: "images",
            },
          },
        );

        const images = response.data?.data;

        if (!images || images.length === 0) {
          console.log("❌ No images found");
          return;
        }

        console.log("Step 2: Total images:", images.length);

        const lossImages = images.filter((img: any) =>
          img.docName?.includes("_loss"),
        );

        if (lossImages.length === 0) {
          console.log("❌ No loss images found");
          return;
        }
        const latestImage = lossImages.sort(
          (a: any, b: any) =>
            new Date(b.docUploadTime).getTime() -
            new Date(a.docUploadTime).getTime(),
        )[0];

        console.log("Step 3: Latest loss image:", latestImage);

        const uuid = latestImage.docUuid;

        console.log("Step 4: Fetching file with UUID:", uuid);

        const fileResponse = await axios.get(
          `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
          {
            params: {
              uuid: uuid,
              referenceNo: referenceNo,
              uploadType: "images",
            },
          },
        );

        const base64Data = fileResponse.data?.data?.base64Data;

        if (base64Data) {
          setUploadedImage(`data:image/png;base64,${base64Data}`);
          setImageUuid(uuid);
          setPreviousUuid(uuid);
          console.log("✅ Image loaded successfully");
        } else {
          console.log("❌ No base64 data received");
        }
      } catch (error) {
        console.error("❌ Error:", error);
      }
    };
    const handleImageChange = async (
      e: React.ChangeEvent<HTMLInputElement>,
    ) => {
      const file = e.target.files?.[0];
      if (!file) return;

      await uploadImageToServer(file);
    };
    const submitFinalDocument = async (uuid: string, fileType: string) => {
      try {
        const name = uuid.substring(0, uuid.lastIndexOf("."));
        const ext = uuid.substring(uuid.lastIndexOf("."));
        const payload = {
          vehicleNumber: assetDetail,
          insurenceGenId: Number(cattleintimationgenid),
          referenceNo: referenceNo,
          companyGenId: companyGenId,
          applicationType: "cattle",
          images: [
            {
              imgUuid: uuid,
              imgName: `${name}_loss${ext}`,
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
        await fetchLossImageFromFinalDocument();
      } catch (error) {
        console.error("Document submission failed:", error);
      }
    };
    const deletePreviousImage = async (uuid: string) => {
      try {
        await axios.post(
          `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
          null,
          {
            params: {
              uuid: uuid, // ORIGINAL uuid.png
              referenceNo,
              uploadType: "images",
            },
          },
        );
      } catch (error) {
        console.error("Delete failed:", error);
      }
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      if (!readOnly) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();

      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setIsDragging(false);
      }
    };

   useEffect(() => {
  if (!assetDetail || !cattleintimationgenid || !referenceNo) return;

  imageFetchPromiseRef.current = fetchLossImageFromFinalDocument();
}, [assetDetail, cattleintimationgenid, referenceNo]);
    const handleDrop = async (e: React.DragEvent) => {
      if (readOnly) return;
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith("image/")) {
        await uploadImageToServer(file);
      }
    };
    const isContentWithinPage = (): boolean => {
      const page = pageRef.current;

      if (!page) return true;

      const pageRect = page.getBoundingClientRect();

      // Small safety margin so the content never touches/exceeds
      // the actual bottom edge of the printable page.
      const bottomLimit = pageRect.bottom - 8;

      const elements = [
        initialInfoRef.current,
        assetDescriptionRef.current,
        lorSectionRef.current,
      ].filter(Boolean) as HTMLElement[];

      return elements.every((element) => {
        const rect = element.getBoundingClientRect();
        return rect.bottom <= bottomLimit;
      });
    };

    const handleBoundedInput = (
      field: "initialInfo" | "assetDescription",
      element: HTMLDivElement,
    ) => {
      if (!isContentWithinPage()) {
        // Restore the last valid content.
        element.innerHTML = lastValidContentRef.current[field];

        // Put cursor at the end of restored content.
        element.focus();

        const selection = window.getSelection();
        const range = document.createRange();

        range.selectNodeContents(element);
        range.collapse(false);

        selection?.removeAllRanges();
        selection?.addRange(range);

        return;
      }

      lastValidContentRef.current[field] = element.innerHTML;
      onFormatUpdate();
    };
    return (
      <div
        className={`w-full ${isFireLossPage ? "h-auto" : "h-full"}`}
        data-tab="about-loss"
      >
        <div
          ref={pageRef}
          className={`w-full flex flex-col bg-white relative ${
            isFireLossPage ? "h-auto overflow-visible" : "h-full overflow-hidden"
          }`}
        >
          <h2
            className="text-[13pt] mt-2 mb-1"
            style={{
              fontFamily: "Roboto, sans-serif",
              fontWeight: "bold",
              lineHeight: "1.2",
            }}
          >
            {isFireLossPage
              ? "4. INITIAL INFORMATION OF LOSS OCCURRENCE:"
              : "4. INITIAL INFORMATION OF LOSS OCCURANCE:"}
          </h2>
          <div
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onFocus={(e) => onFocus(e.target as HTMLElement)}
            onBlur={(e) =>
              onFieldChange("initial-info", e.target.innerHTML || "")
            }
            onInput={(e) =>
              handleBoundedInput(
                "initialInfo",
                e.currentTarget as HTMLDivElement,
              )
            }
            className="w-full min-h-[200px] p-2 outline-none border border-[#ddd] bg-white my-1 focus:border-[#0066cc] focus:bg-[#f9fbff]"
            style={{
              lineHeight: "1.3",
              fontFamily: "Roboto Condensed, sans-serif",
              fontSize: "12pt",
            }}
            dangerouslySetInnerHTML={{
              __html: initialInfo || fieldData["initial-info"] || "",
            }}
            ref={initialInfoRef}
          />
          <h2
            className="text-[13pt] mt-2 mb-0"
            style={{
              fontFamily: "Roboto, sans-serif",
              fontWeight: "bold",
              lineHeight: "1.2",
            }}
          >
            4.1) AFFECTED ASSET-DESCRIPTION
          </h2>
          <div className="flex gap-3 mt-0 mb-2 items-start">
            <div className="flex-1 min-w-0">
              <div
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) =>
                  onFieldChange("asset-description", e.target.innerHTML || "")
                }
                onInput={(e) =>
                  handleBoundedInput(
                    "assetDescription",
                    e.currentTarget as HTMLDivElement,
                  )
                }
                className="w-full min-h-[200px] max-h-[240px] overflow-y-auto p-2 outline-none border border-[#ddd] bg-white my-1 focus:border-[#0066cc] focus:bg-[#f9fbff] text-justify"
                style={{
                  lineHeight: "1.3",
                  fontFamily: "Times New Roman, serif",
                  fontSize: "13pt",
                  color: "#0f1c5a",
                  overflowWrap: "anywhere",
                  wordBreak: "break-word",
                  boxSizing: "border-box",
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    assetDescription || fieldData["asset-description"] || "",
                }}
                ref={assetDescriptionRef}
              />
            </div>
            <div className="flex-1 min-w-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
                disabled={readOnly}
              />

              <div
                onClick={handleImageClick}
                onDragEnter={handleDragOver}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`w-full h-[200px] max-h-[200px] shrink-0 ${isDragging ? "bg-[#e6f2ff] border-[#0066cc]" : "bg-[#f5f5f5] border-[#999]"} border border-dashed flex flex-col items-center justify-center cursor-pointer relative overflow-hidden`}
                style={{
                  color: "#666",
                  fontSize: "10pt",
                  height: "200px",
                  maxHeight: "200px",
                  flexShrink: 0,
                  boxSizing: "border-box",
                }}
              >
                {uploadedImage ? (
                  <img
                    src={uploadedImage}
                    alt="Uploaded"
                    className="w-full h-full max-w-full max-h-full object-contain"
                  />
                ) : (
                  <>
                    <div
                      style={{
                        fontSize: "16pt",
                        fontWeight: "bold",
                        marginBottom: "10px",
                        color: "#888",
                      }}
                    >
                      {isUploading ? "Uploading..." : "PHOTO NOT AVAILABLE"}
                    </div>
                    <div
                      className={isFireLossPage ? "fire-hide-in-pdf" : ""}
                      style={{ color: "#0066cc", fontWeight: "bold" }}
                    >
                      [Drag and drop image here]
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div ref={lorSectionRef}>
            <div className="flex justify-between items-center mt-2 mb-1">
              <h2
                className="text-[13pt]"
                style={{
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: "bold",
                  lineHeight: "1.2",
                }}
              >
                5. LOR (List of Requirements) RAISED: [E-mail of LOR Attached]
              </h2>
              <div
                className={`flex gap-1 ${isFireLossPage ? "fire-hide-in-pdf" : ""}`}
              >
                <button
                  onClick={addLorRow}
                  disabled={readOnly}
                  className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
                  style={{ fontSize: "12px" }}
                  title="Add row"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  onClick={removeLorRow}
                  disabled={readOnly}
                  className="bg-[#f0f0f0] border border-[#ccc] rounded-[3px] cursor-pointer w-[22px] h-[22px] flex items-center justify-center hover:bg-[#e0e0e0]"
                  style={{ fontSize: "12px" }}
                  title="Remove row"
                >
                  <Minus className="w-3 h-3" />
                </button>
              </div>
            </div>

            <table
              className="w-full border-collapse my-1.5"
              style={{
                fontFamily: "Roboto Condensed, sans-serif",
                fontSize: "10pt",
                color: "#5a0f1c",
                width: "100%",
                tableLayout: "fixed",
              }}
            >
              <tbody>
                {lorRequirements.map((req, index) => (
                  <tr key={index}>
                    <td
                      className="border border-black align-top text-center"
                      style={{
                        width: "25px",
                        fontWeight: "bold",
                        backgroundColor: "#f0f0f0",
                        padding: "0 6px",
                      }}
                    >
                      {index * 2 + 1}.
                    </td>
                    <td
                      className="border border-black align-top"
                      style={{ padding: "0 6px" }}
                    >
                      <div
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateLorCell(
                            index,
                            "left",
                            e.currentTarget.innerHTML || "",
                          )
                        }
                        className="outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]"
                        style={{
                          fontFamily: "Roboto Condensed, sans-serif",
                          padding: 0,
                          width: "100%",
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          wordBreak: "break-word",
                          boxSizing: "border-box",
                        }}
                        dangerouslySetInnerHTML={{ __html: req.left }}
                      />
                    </td>
                    <td
                      className="border border-black align-top text-center"
                      style={{
                        width: "25px",
                        fontWeight: "bold",
                        backgroundColor: "#f0f0f0",
                        padding: "0 6px",
                      }}
                    >
                      {index * 2 + 2}.
                    </td>
                    <td
                      className="border border-black align-top"
                      style={{ padding: "0 6px" }}
                    >
                      <div
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          updateLorCell(
                            index,
                            "right",
                            e.currentTarget.innerHTML || "",
                          )
                        }
                        className="outline-none focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc]"
                        style={{
                          fontFamily: "Roboto Condensed, sans-serif",
                          padding: 0,
                          width: "100%",
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          wordBreak: "break-word",
                          boxSizing: "border-box",
                        }}
                        dangerouslySetInnerHTML={{ __html: req.right }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p
            className="mt-0"
            style={{
              fontFamily: "Times New Roman, serif",
              fontSize: "12pt",
              fontStyle: "italic",
            }}
          >
            Remark: Final findings will be released upon submission of the LOR.
          </p>
          <div className="absolute bottom-1 left-0"></div>
        </div>
      </div>
    );
  },
);
AboutLossPageNew.displayName = "AboutLossPage";
export default AboutLossPageNew;
