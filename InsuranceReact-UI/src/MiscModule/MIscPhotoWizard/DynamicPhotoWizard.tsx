import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { TopBar } from "./TopBar";
import { GalleryPanel } from ".//GalleryPanel";
import { StatisticsPanel } from ".//StatisticsPanel";
import { Footer } from ".//Footer";
import { SurveyDetailsModal } from "./SurveyDetailsModal";
import { ShareSlider } from ".//ShareSlider";
import { SettingsModal } from ".//SettingsModal";
import { SurveyViewer } from ".//SurveyViewer";
import { ApiIntegrationModal } from ".//ApiIntegrationModal";
import type { Department } from "./config/nomenclature";
// import { getNomenclature } from "../config/nomenclature"; // Unused
import { EditorArea, EditorAreaHandle } from ".//EditorArea";
import type { GalleryItem, DroppedItem, DrawnShape } from "./types";
import { useAppSelector } from "../../store/hooks";
import { RootState } from "../../store/store";
import { miscReportService } from "../services/misc-report-service";
import { miscInspectionService } from "../services/misc-inspection-service";
import { toast } from "sonner";

/**
 * Import dummy data from centralized location
 */
import {
  photoItems,
  documentItems,
} from "../../MISC_DUMMY_DATA/PhotoWizardDummyData";
import axios from "axios";
import { API_BASE_URL } from "../../api-constants";
import { useSelector } from "react-redux";
import { X } from "lucide-react";
import {
  miscLiveVerificationService,
} from "../services/misc-live-verification-service";

// Re-export types for external use
export type {
  GalleryItem,
  DroppedItem,
  DrawingAction,
  DrawnShape,
} from "./types";

export function DynamicPhotoWizard() {
  // ============================================================================
  // URL PARAMETERS - Capture from route
  // ============================================================================
  console.log("[DynamicPhotoWizard] Component mounted");

  const { refNo } = useParams<{ refNo: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const cattleIntimationGenId = searchParams.get("cattleIntimationGenId");
  const [nonMotorType, setNonMotorType] = useState<string>("");
  const inspectionGenId = searchParams.get("inspectionGenId");
  const assetDetailParam = searchParams.get("assetDetail");
  const companyGenIdParam = searchParams.get("companyGenId");

  console.log("[DynamicPhotoWizard] URL Parameters captured:");
  console.log("  - refNo:", refNo);
  console.log("  - cattleIntimationGenId:", cattleIntimationGenId);
  console.log("  - assetDetail:", assetDetailParam);
  console.log("  - companyGenId:", companyGenIdParam);

  // ============================================================================
  // REDUX STATE - Company Registration
  // ============================================================================
  const companyRegistration = useAppSelector(
    (state: RootState) => state.companyRegistration,
  );

  console.log("[DynamicPhotoWizard] Company Registration from Redux:");
  console.log("  - fullName:", companyRegistration?.fullName);

  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  // Viewer mode state - Check if we're in viewer mode from URL
  const [viewerMode, setViewerMode] = useState<string | null>(null);

  // Check for viewer mode on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const surveyId = urlParams.get("id");
    if (surveyId) {
      setViewerMode(surveyId);
    }
  }, []);

  // Department selection (affects nomenclature for photos/documents)
  const [department, setDepartment] = useState<Department>("Others");

  // API Connection Status - Set to true when connected to SURVEYMASTER
  // TODO: This will be dynamically set based on actual API connection status
  const [isApiConnected, setIsApiConnected] = useState(false); // Change to true when API is connected

  // Profile state for TopBar display
  const [profileName, setProfileName] = useState<string>("");
  const [profileSuffix, setProfileSuffix] = useState<string>("");

  // Gallery state
  const [activeTab, setActiveTab] = useState<"photos" | "documents">("photos");

  // Dynamic items for user uploads
  const [dynamicPhotoItems, setDynamicPhotoItems] = useState<GalleryItem[]>([]);
  const [dynamicDocumentItems, setDynamicDocumentItems] = useState<
    GalleryItem[]
  >([]);

  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // API loaded data states
  const [apiPhotos, setApiPhotos] = useState<GalleryItem[]>([]);
  const [apiDocuments, setApiDocuments] = useState<GalleryItem[]>([]);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);
  const [liveVerificationItems, setLiveVerificationItems] =
  useState<GalleryItem[]>([]);

  const GALLERY_PAGE_SIZE = 300;

  const [photoPage, setPhotoPage] = useState(0);
  const [documentPage, setDocumentPage] = useState(0);

  const [hasNextPhotoPage, setHasNextPhotoPage] = useState(false);
  const [hasNextDocumentPage, setHasNextDocumentPage] = useState(false);

  // Full-page loading overlay state
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Loading...");

  // Merge static, dynamic and API items for current tab
  const currentItems =
  activeTab === "photos"
    ? [...apiPhotos, ...dynamicPhotoItems, ...liveVerificationItems]
    : [...apiDocuments, ...dynamicDocumentItems];

const allPhotoItems = [
  ...apiPhotos,
  ...dynamicPhotoItems,
  ...liveVerificationItems,
];

const allDocumentItems = [...apiDocuments, ...dynamicDocumentItems];
  // Sheet state - Each sheet has unique ID, starts with default sheet
  const [sheets, setSheets] = useState<number[]>([1]);
  const [sheetLayouts, setSheetLayouts] = useState<{
    [key: number]: number;
  }>({
    1: 8,
  }); // Default 8-photo layout
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);
  const [lockedSheets, setLockedSheets] = useState<Set<number>>(new Set());

  // Drawing/annotation state
  const [currentTool, setCurrentTool] = useState<string | null>(null);
  const [currentColor, setCurrentColor] = useState("#ff0000"); // Default: red
  const [drawnShapes, setDrawnShapes] = useState<DrawnShape[]>([]);
  const [shapeHistory, setShapeHistory] = useState<DrawnShape[][]>([[]]); // For undo/redo
  const [historyIndex, setHistoryIndex] = useState(0);

  // UI state - CHANGED: Increased default widths for better proportions
  const [leftPanelWidth, setLeftPanelWidth] = useState(240);

  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLayoutDropdown, setShowLayoutDropdown] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  // Resizing state
  // const [isResizingRight, setIsResizingRight] = useState(false); // Unused
  const [isGridView, setIsGridView] = useState(false);

  const [stampMode, setStampMode] = useState(false);
  const [stampImage] = useState<string | null>(null);
  const [sheetStamps, setSheetStamps] = useState<{
    [sheetId: number]: {
      visible: boolean;
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>({});

  // AI analysis state (for future features)
  const [selectedForAI, setSelectedForAI] = useState<Set<string>>(
    new Set(photoItems.slice(0, 10).map((item) => item.id)),
  );

  // Modal/Slider state for new features
  const [showSurveyDetailsModal, setShowSurveyDetailsModal] = useState(false);
  const [showShareSlider, setShowShareSlider] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showApiIntegrationModal, setShowApiIntegrationModal] = useState(false);

  const [uploadedImage, setUploadedImage] = useState<string[]>([]);
  const [imageUuid, setImageUuid] = useState<string | null>(null);
  const [uploadedDocument, setUploadedDocument] = useState<string[]>([]);

  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Survey Details state - stores form data from SurveyDetailsModal
  const [surveyDetails, setSurveyDetails] = useState<{
    entityType: "Individual" | "Company";
    surveyorName?: string;
    companyName?: string;
    department?: Department;
    referenceNumber?: string;
    assetDetails?: string;
    vehicleNumber?: string;
  } | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  // Nomenclature config for dropdowns
  // const nomenclatureConfig = getNomenclature(department); // Unused

  // Ref for EditorArea to call handlePrint
  const editorRef = useRef<EditorAreaHandle>(null);

  // ============================================================================
  // EVENT HANDLERS - Department
  // ============================================================================

  /**
   * Handle department change from TopBar
   */
  const handleDepartmentChange = (newDepartment: Department) => {
    setDepartment(newDepartment);
  };

  /**
   * Handle settings save - update nomenclature configuration
   */
  const handleSaveSettings = (config: any) => {
    // setNomenclatureConfig(config); // No longer a state
    localStorage.setItem("nomenclature_config", JSON.stringify(config));
    console.log("Settings saved:", config);
  };

  const assetDetail = useSelector(
    (state: RootState) =>
      state.miscIntimation.cattleIntimationDetails?.assetDetail,
  );
  // const nonMotorType = useSelector(
  //   (state: RootState) =>
  //     state.miscIntimation.cattleIntimationDetails?.nonMotorType,
  // );
  // console.log("Redux nonMotorType =", nonMotorType);

  const companyGenId = useSelector(
    (state: RootState) =>
      state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId,
  );
  console.log("herer is the assetdetsails", companyGenId);

  const cattleIntimation = useSelector(
    (state: RootState) =>
      state.miscIntimation.cattleIntimationDetails?.metaData
        ?.cattleIntimationGenId,
  );

  const referenceNumber = useSelector(
    (state: RootState) =>
      state.miscIntimation.cattleIntimationDetails?.metaData?.referenceNo,
  );

  // const fetchFinalDocument = async (type: "images" | "documents") => {
  //   try {
  //     const response = await axios.get(
  //       `${API_BASE_URL}/surveyWizad/finalDocumentView`,
  //       {
  //         params: {
  //           companyGenId,
  //           insurenceGenId: cattleIntimation,
  //           vehicleNumber: assetDetail,
  //           requestFor: type
  //         }
  //       }
  //     );

  //     const data = response.data?.data;
  //     if (!data) return;

  //     if (type === "images") setApiPhotos([]);
  //     else setApiDocuments([]);

  //     for (let index = 0; index < data.length; index++) {
  //       const item = data[index];

  //       try {
  //         const fileResponse = await axios.get(
  //           `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
  //           {
  //             params: {
  //               uuid: item.docUuid,
  //               referenceNo: item.referenceNo,
  //               uploadType: type === "images" ? "images" : "document"
  //             }
  //           }
  //         );

  //         const base64Data = fileResponse.data?.data?.base64Data;
  //         if (!base64Data) continue;

  //         // ✅ FIX STARTS HERE
  //         const cleanDocType = item.docType?.replace('.', '').toLowerCase();

  //         let mimeType = '';
  //         if (cleanDocType === 'pdf') mimeType = 'application/pdf';
  //         else if (cleanDocType === 'png') mimeType = 'image/png';
  //         else if (cleanDocType === 'jpg' || cleanDocType === 'jpeg') mimeType = 'image/jpeg';
  //         else mimeType = 'image/png';

  //         const fileUrl = `data:${mimeType};base64,${base64Data}`;
  //         // ✅ FIX ENDS HERE

  //         const galleryItem: any = {
  //           id: `${type}-${index}-${item.docName}`,
  //           name: item.docName?.replace(/\.[^/.]+$/, ''),
  //           type: type === "images" ? "photo" : "document",
  //           imageUrl: fileUrl,
  //           category: "initial",
  //           source: "api",
  //            uuid: item.docUuid || item.uuid,
  //         };

  //         if (type === "images") {
  //           setApiPhotos(prev => [...prev, galleryItem]);
  //         } else {
  //           setApiDocuments(prev => [
  //             ...prev,
  //             {
  //               ...galleryItem,
  //               documentType: cleanDocType?.toUpperCase(),
  //               isPDF: cleanDocType === 'pdf'
  //             }
  //           ]);
  //         }
  //         console.log("FINAL URL:", fileUrl.substring(0, 50));

  //       } catch (err) {
  //         console.error("File fetch error:", err);
  //       }
  //     }

  //   } catch (error) {
  //     console.error("Error:", error);
  //   }
  // };
  //   useEffect(() => {
  //     if (companyGenId && cattleIntimationGenId && assetDetail) {
  //       fetchFinalDocument("images");
  //       fetchFinalDocument("documents");
  //     }
  //   }, [companyGenId, cattleIntimationGenId, assetDetail]);

  // const handleDeleteFile = async (uuid: string, type: "images" | "documents") => {
  //   try {
  //     const referenceNo = refNo || referenceNumber;

  //     console.log("DELETE PARAMS:", { uuid, referenceNo, type });

  //     if (!uuid || !referenceNo) {
  //       toast.error("Missing required data for delete");
  //       return;
  //     }

  //     await axios.post(
  //       `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
  //       null,
  //       {
  //         params: {
  //           uuid,
  //           referenceNo,
  //           uploadType: type === "images" ? "images" : "document",
  //         },
  //       }
  //     );

  //     if (type === "images") {
  //       setApiPhotos(prev => prev.filter(item => item.uuid !== uuid));
  //     } else {
  //       setApiDocuments(prev => prev.filter(item => item.uuid !== uuid));
  //     }

  //     toast.success("Deleted successfully");
  //   } catch (error) {
  //     console.error("Delete failed:", error);
  //     toast.error("Delete failed");
  //   }
  // };

  /**
   * Fetch gallery items from API on mount
   * Fetches images and documents from file system
   */
  useEffect(() => {
    const fetchGalleryItems = async () => {
      console.log("[DynamicPhotoWizard] Fetching gallery items from API");

      // Only fetch if we have a reference number
      if (!refNo) {
        console.log(
          "[DynamicPhotoWizard] No reference number available, skipping API call",
        );
        setIsGalleryLoading(false);
        return;
      }

      setIsGalleryLoading(true);
      // setIsLoading(true);
      // setLoadingMessage("Fetching gallery items...");

      try {
        // Fetch images and documents in parallel
        const [imagesResponse, documentsResponse] = await Promise.all([
          miscReportService.fetchFilesFromFileSystem({
            referenceNo: refNo,
            type: "images",
            page: 0,
            size: GALLERY_PAGE_SIZE,
          }),
          miscReportService.fetchFilesFromFileSystem({
            referenceNo: refNo,
            type: "document",
            page: 0,
            size: GALLERY_PAGE_SIZE,
          }),
        ]);

        console.log("[DynamicPhotoWizard] Images fetched:", imagesResponse);
        console.log(
          "[DynamicPhotoWizard] Documents fetched:",
          documentsResponse,
        );
        setHasNextPhotoPage(
          (imagesResponse.data?.length ?? 0) === GALLERY_PAGE_SIZE,
        );

        setHasNextDocumentPage(
          (documentsResponse.data?.length ?? 0) === GALLERY_PAGE_SIZE,
        );

        // Transform images from API to GalleryItem format
        const transformedPhotos: GalleryItem[] = (
          imagesResponse.data ?? []
        ).map(
          (file, index) => {
            const isVideo = file.uploadType !== "photo";
            const docType = String(file.docType || "jpeg").toLowerCase();
            const base64Url = `data:${isVideo ? "video" : "image"}/${docType};base64,${file.base64Data}`;
            return {
              id: `api-photo-${index}-${file.docName}`,
              name: file.docName.replace(/\.[^/.]+$/, ""), // Remove extension
              type: isVideo ? "video" : "photo",
              imageUrl: isVideo ? undefined : base64Url,
              videoUrl: isVideo ? base64Url : undefined,
              category: "initial", // Default category
              source: "api" as const,
              uuid: file.docUuid,
            };
          },
        );

        // Transform documents from API to GalleryItem format
        const transformedDocuments: GalleryItem[] = (
          documentsResponse.data ?? []
        ).map(
          (file, index) => {
            const docType = String(file.docType || "pdf").toLowerCase();
            const isPDF = docType === "pdf";
            return {
              id: `api-document-${index}-${file.docName}`,
              name: file.docName.replace(/\.[^/.]+$/, ""), // Remove extension
              type: "document",
              imageUrl: `data:${isPDF ? "application/pdf" : `image/${docType}`};base64,${file.base64Data}`,
              category: "initial", // Default category
              source: "api" as const,
              documentType: docType.toUpperCase(),
              isPDF,
              uuid: file.docUuid,
            };
          },
        );

        setApiPhotos(transformedPhotos);
        setApiDocuments(transformedDocuments);

        console.log("[DynamicPhotoWizard] Gallery items transformed and set");
        console.log("  - Photos:", transformedPhotos.length);
        console.log("  - Documents:", transformedDocuments.length);
      } catch (error) {
        console.error(
          "[DynamicPhotoWizard] Error fetching gallery items:",
          error,
        );
        // Fallback to empty arrays on error
        setApiPhotos([]);
        setApiDocuments([]);
      } finally {
        setIsGalleryLoading(false);
        // setIsLoading(false);
        console.log(
          "[DynamicPhotoWizard] Gallery fetch complete, loading overlay hidden",
        );
      }
    };

    fetchGalleryItems();
  }, [refNo]);

  // Fetch Live Verification photos and recordings
useEffect(() => {
  const fetchLiveVerificationMedia = async () => {
    try {
      const claimId = Number(
        cattleIntimationGenId || cattleIntimation
      );

      const companyId =
        companyGenIdParam ||
        companyGenId ||
        localStorage.getItem("companyGenId");

      if (!claimId || !companyId) {
        console.log("Live Verification: Missing claimId/companyId");
        setLiveVerificationItems([]);
        return;
      }

      console.log("Fetching Live Verification media:", {
        claimId,
        companyId,
      });

      const response =
        await miscLiveVerificationService.listSessions({
          cattleIntimationGenId: claimId,
          companyGenId: companyId,
        });

      if (
        response.httpStatus !== "OK" ||
        !response.data?.sessions
      ) {
        setLiveVerificationItems([]);
        return;
      }

      const mediaPromises = response.data.sessions.flatMap(
        (session) =>
          (session.media || []).map(async (media) => {
            try {
              const isPhoto = media.mediaType === "PHOTO";

              const referenceNo =
                media.referenceNo ||
                session.referenceNo ||
                refNo;

              if (!media.fileUuid || !referenceNo) {
                return null;
              }

              const fileUrl =
                await miscLiveVerificationService.getFileAsDataUrl(
                  media.fileUuid,
                  referenceNo,
                  isPhoto ? "images" : "video"
                );

              if (!fileUrl) return null;

              const item: GalleryItem = {
                id: `live-${media.mediaId || media.fileUuid}`,
                name: (
                  media.originalName ||
                  (isPhoto ? "Live Verification Photo" : "Live Verification Recording")
                ).replace(/\.[^/.]+$/, ""),
                type: isPhoto ? "photo" : "video",
                imageUrl: isPhoto ? fileUrl : undefined,
                videoUrl: isPhoto ? undefined : fileUrl,
                category: "initial",
                source: "api",
                uuid: media.fileUuid,
              };

              return item;
            } catch (error) {
              console.error(
                "Live Verification media fetch failed:",
                media.fileUuid,
                error
              );
              return null;
            }
          })
      );

      const fetchedMedia = await Promise.all(mediaPromises);

      const validMedia = fetchedMedia.filter(
        (item): item is GalleryItem => item !== null
      );

      setLiveVerificationItems(validMedia);

      console.log(
        "Live Verification media loaded:",
        validMedia.length
      );
    } catch (error) {
      console.error(
        "Error fetching Live Verification media:",
        error
      );
      setLiveVerificationItems([]);
    }
  };

  fetchLiveVerificationMedia();
}, [
  cattleIntimationGenId,
  cattleIntimation,
  companyGenIdParam,
  companyGenId,
  refNo,
]);
  const fetchGalleryPage = async (
    tab: "photos" | "documents",
    page: number,
  ) => {
    if (!refNo) {
      console.error(
        "[DynamicPhotoWizard] Cannot fetch gallery page without reference number",
      );
      return;
    }

    try {
      setIsGalleryLoading(true);

      const type = tab === "photos" ? "images" : "document";

      console.log(
        `[DynamicPhotoWizard] Fetching ${type} page ${page} with size ${GALLERY_PAGE_SIZE}`,
      );

      const response = await miscReportService.fetchFilesFromFileSystem({
        referenceNo: refNo,
        type,
        page,
        size: GALLERY_PAGE_SIZE,
      });

      const files = response.data ?? [];

      console.log(
        `[DynamicPhotoWizard] ${type} page ${page} returned ${files.length} files`,
      );

      if (tab === "photos") {
        const transformedPhotos: GalleryItem[] = files.map((file, index) => {
          const isVideo = file.uploadType !== "photo";
          const docType = String(file.docType || "jpeg").toLowerCase();
          const base64Url = `data:${isVideo ? "video" : "image"}/${docType};base64,${file.base64Data}`;
          return {
            id: `api-photo-${page}-${index}-${file.docName}`,
            name: file.docName.replace(/\.[^/.]+$/, ""),
            type: isVideo ? "video" : "photo",
            imageUrl: isVideo ? undefined : base64Url,
            videoUrl: isVideo ? base64Url : undefined,
            category: "initial",
            source: "api" as const,
            uuid: file.docUuid,
          };
        });

        setApiPhotos(transformedPhotos);
        setHasNextPhotoPage(files.length === GALLERY_PAGE_SIZE);
        setPhotoPage(page);
      } else {
        const transformedDocuments: GalleryItem[] = files.map(
          (file, index) => {
            const docType = String(file.docType || "pdf").toLowerCase();
            const isPDF = docType === "pdf";
            return {
              id: `api-document-${page}-${index}-${file.docName}`,
              name: file.docName.replace(/\.[^/.]+$/, ""),
              type: "document",
              imageUrl: file.base64Data
                ? `data:${isPDF ? "application/pdf" : `image/${docType}`};base64,${file.base64Data}`
                : "",
              category: "initial",
              source: "api" as const,
              uuid: file.docUuid,
              isPDF,
            };
          },
        );

        setApiDocuments(transformedDocuments);
        setHasNextDocumentPage(files.length === GALLERY_PAGE_SIZE);
        setDocumentPage(page);
      }
    } catch (error) {
      console.error(
        `[DynamicPhotoWizard] Failed to fetch ${tab} page ${page}:`,
        error,
      );
    } finally {
      setIsGalleryLoading(false);
    }
  };

  /**
   * Load nomenclature configuration on mount
   */
  useEffect(() => {
    // Nomenclature config is now derived, no need to load into state
    // const savedConfig = localStorage.getItem("nomenclature_config");
    // if (savedConfig) {
    //   try {
    //     setNomenclatureConfig(JSON.parse(savedConfig));
    //   } catch (e) {
    //     console.error("Error loading nomenclature config:", e);
    //   }
    // }

    // Load profile data from localStorage for TopBar display
    const savedProfile = localStorage.getItem("photoWizardProfile");
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        setProfileName(profile.name || "");
        setProfileSuffix(profile.suffix || "");
      } catch (e) {
        console.error("Error loading profile:", e);
      }
    }

    // Listen for localStorage changes to update profile dynamically
    const handleStorageChange = () => {
      const savedProfile = localStorage.getItem("photoWizardProfile");
      if (savedProfile) {
        try {
          const profile = JSON.parse(savedProfile);
          setProfileName(profile.name || "");
          setProfileSuffix(profile.suffix || "");
        } catch (e) {
          console.error("Error loading profile:", e);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const handleResponsiveWidth = () => {
      const width = window.innerWidth;
      if (width >= 1440) {
        setLeftPanelWidth(280);
      } else if (width >= 1024) {
        setLeftPanelWidth(240);
      } else {
        setLeftPanelWidth(220);
      }
    };

    handleResponsiveWidth();
    window.addEventListener("resize", handleResponsiveWidth);
    return () => window.removeEventListener("resize", handleResponsiveWidth);
  }, []);

  /**
   * Initialize survey details from Redux and URL parameters
   * Sets default values for Photo Wizard letterhead
   */
  // useEffect(() => {
  //   console.log(
  //     "[DynamicPhotoWizard] Initializing survey details from Redux and URL",
  //   );
  //   let selectedDepartment: Department = "Others";
  //   console.log("nonMotorType =", nonMotorType);
  //   switch (nonMotorType?.toLowerCase()) {
  //     case "motor":
  //       selectedDepartment = "Motor";
  //       break;

  //     case "cattle":
  //       selectedDepartment = "Miscellaneous";
  //       break;

  //     case "marine":
  //       selectedDepartment = "Marine-Cargo";
  //       break;

  //     case "engineering":
  //       selectedDepartment = "Engineering";
  //       break;

  //     case "fire":
  //       selectedDepartment = "Fire";
  //       break;

  //     default:
  //       selectedDepartment = "Others";
  //   }
  //   console.log("nonMotorType =", nonMotorType);
  //   setSurveyDetails({
  //     entityType: "Company",
  //     companyName: companyRegistration?.fullName || "TASK Insurance",
  //     department: selectedDepartment,
  //     referenceNumber: refNo || undefined,
  //     assetDetails: assetDetailParam || undefined,
  //     vehicleNumber: null as any, // Explicitly set to null
  //   });
  //   setDepartment(selectedDepartment);
  //   console.log("[DynamicPhotoWizard] Survey details initialized:");
  //   console.log("  - entityType: Company");
  //   console.log(
  //     "  - companyName:",
  //     companyRegistration?.fullName || "TASK Insurance",
  //   );
  //   console.log("  - department: ", selectedDepartment);
  //   console.log("  - referenceNumber:", refNo);
  //   console.log("  - assetDetails:", assetDetailParam);
  //   console.log("  - vehicleNumber: null");
  // }, [companyRegistration?.fullName, refNo, assetDetailParam, nonMotorType]);

  //   useEffect(() => {
  //     const loadDepartment = async () => {
  //       if (!cattleIntimationGenId) return;

  //       try {
  //         const res = await axios.get(
  //           `${API_BASE_URL}/cattle/getAboutPolicyDetails`,
  //           {
  //             params: {
  //               cattleIntimationGenId: cattleIntimationGenId,
  //             },
  //           },
  //         );

  //         const type = res.data?.data?.nonMotorType?.toLowerCase();

  //         let dept: Department = "Others";

  //         switch (type) {
  //           case "cattle":
  //             dept = "Miscellaneous";
  //             break;

  //           case "motor":
  //             dept = "Motor";
  //             break;

  //           case "engineering":
  //             dept = "Engineering";
  //             break;

  //           case "marine":
  //             dept = "Marine-Cargo";
  //             break;

  //           case "fire":
  //             dept = "Fire";
  //             break;
  //         }

  //         console.log("Department from API:", dept);

  //         setDepartment(dept);
  //       } catch (err) {
  //         console.error(err);
  //       }
  //     };

  //     loadDepartment();
  //   }, [cattleIntimationGenId]);

  //   useEffect(() => {
  //   const fetchSurveyType = async () => {
  //     if (!cattleIntimationGenId) return;

  //     try {
  //       const res = await axios.get(
  //         `${API_BASE_URL}/cattle/getAboutPolicyDetails`,
  //         {
  //           params: {
  //             cattleIntimationGenId,
  //           },
  //         }
  //       );

  //       console.log("Survey API:", res.data);

  //       setNonMotorType(res.data?.data?.nonMotorType || "");
  //     } catch (err) {
  //       console.error("Survey fetch failed:", err);
  //     }
  //   };

  //   fetchSurveyType();
  // }, [cattleIntimationGenId]);

  useEffect(() => {
    const loadDepartment = async () => {
      if (!cattleIntimationGenId) return;

      try {
        const res = await axios.get(
          `${API_BASE_URL}/cattle/getCattelIntimationDetails`,
          {
            params: {
              cattleIntimationGenId,
            },
          },
        );

        console.log("FULL API =", res.data);

        const type = res.data?.data?.nonMotorType?.toLowerCase();

        console.log("TYPE =", type);

        let dept: Department = "Others";

        switch (type) {
          case "cattle":
            dept = "Miscellaneous";
            break;

          case "motor":
            dept = "Motor";
            break;

          case "engineering":
            dept = "Engineering";
            break;

          case "marine":
            dept = "Marine-Cargo";
            break;

          case "fire":
            dept = "Fire";
            break;
        }

        console.log("SETTING DEPARTMENT =", dept);

        setDepartment(dept);

        setSurveyDetails((prev) => ({
          ...prev,
          entityType: "Company",
          companyName: companyRegistration?.fullName || "",
          department: dept,
          referenceNumber: refNo || "",
          assetDetails: assetDetailParam || "",
        }));
      } catch (e) {
        console.error(e);
      }
    };

    loadDepartment();
  }, [
    cattleIntimationGenId,
    companyRegistration?.fullName,
    refNo,
    assetDetailParam,
  ]);

  useEffect(() => {
    const loadInspectionDetails = async () => {
      if (!inspectionGenId) return;

      try {
        console.log("Calling inspection API...");

        const response = await miscInspectionService.getInspectionDetails(
          Number(inspectionGenId),
        );

        console.log("FULL RESPONSE");
        console.log(response);
        console.log(JSON.stringify(response, null, 2));

        console.log("registrationNumber =", response?.data?.registrationNumber);

        setSurveyDetails((prev) => ({
          ...prev!,
          vehicleNumber: response?.data?.registrationNumber,
        }));
      } catch (e) {
        console.error("Inspection API FAILED");
        console.error(e);
      }
    };

    loadInspectionDetails();
  }, [inspectionGenId]);

  // ============================================================================
  // EFFECTS - Tab Switching
  // ============================================================================

  /**
   * Set default layout when switching tabs
   * - Photos: Default to 8-photo layout
   * - Documents: Default to 1-doc layout
   */
  useEffect(() => {
    const defaultLayout = activeTab === "photos" ? 8 : 1;
    const newLayouts = { ...sheetLayouts };

    // Update all sheets to use the default layout for current tab
    sheets.forEach((sheetId) => {
      newLayouts[sheetId] = defaultLayout;
    });

    setSheetLayouts(newLayouts);
  }, [activeTab]);

  // ============================================================================
  // EFFECTS - Panel Resizing
  // ============================================================================

  /**
   * Handle mouse move during resize
   * CHANGED: Updated min/max constraints for better usability
   */
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing) {
        const newWidth = Math.max(180, Math.min(400, e.clientX));
        setLeftPanelWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isResizing) {
        setIsResizing(false);
      }
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing]);

  // ============================================================================
  // EVENT HANDLERS - Gallery
  // ============================================================================

  /**
   * Update custom name for a gallery item
   */
  const handleUpdateItemName = (id: string, customName: string) => {
    // Update in photoItems if found
    const photoIndex = photoItems.findIndex((item) => item.id === id);
    if (photoIndex !== -1) {
      photoItems[photoIndex].customName = customName;
    }

    // Update in documentItems if found
    const docIndex = documentItems.findIndex((item) => item.id === id);
    if (docIndex !== -1) {
      documentItems[docIndex].customName = customName;
    }

    // Update in dynamic items
    const dynPhotoIndex = dynamicPhotoItems.findIndex((item) => item.id === id);
    if (dynPhotoIndex !== -1) {
      const updated = [...dynamicPhotoItems];
      updated[dynPhotoIndex].customName = customName;
      setDynamicPhotoItems(updated);
    }

    const dynDocIndex = dynamicDocumentItems.findIndex(
      (item) => item.id === id,
    );
    if (dynDocIndex !== -1) {
      const updated = [...dynamicDocumentItems];
      updated[dynDocIndex].customName = customName;
      setDynamicDocumentItems(updated);
    }
  };

  /**
   * Update category for a gallery item (Spot, Ini, Int, Com)
   */
  const handleUpdateItemCategory = (
    id: string,
    itemCategory: "spot" | "ini" | "int" | "com",
  ) => {
    // Update in photoItems if found
    const photoIndex = photoItems.findIndex((item) => item.id === id);
    if (photoIndex !== -1) {
      photoItems[photoIndex].itemCategory = itemCategory;
    }

    // Update in dynamic items
    const dynPhotoIndex = dynamicPhotoItems.findIndex((item) => item.id === id);
    if (dynPhotoIndex !== -1) {
      const updated = [...dynamicPhotoItems];
      updated[dynPhotoIndex].itemCategory = itemCategory;
      setDynamicPhotoItems(updated);
    }
  };

  ////////////////////////////////////////////////////////
  const handleDownloadItem = (item: GalleryItem) => {
    const link = document.createElement("a");
    link.href = item.imageUrl || "";
    link.download = `${item.name}.png`;
    link.click();
  };

  // const handleDeleteItem = (id: string) => {
  //   const confirmed = window.confirm("Delete this file?");

  //   if (!confirmed) return;

  //   setApiPhotos((prev) => prev.filter((item) => item.id !== id));
  //   setApiDocuments((prev) => prev.filter((item) => item.id !== id));

  //   setDynamicPhotoItems((prev) =>
  //     prev.filter((item) => item.id !== id)
  //   );

  //   setDynamicDocumentItems((prev) =>
  //     prev.filter((item) => item.id !== id)
  //   );

  //   setSelectedItems((prev) =>
  //     prev.filter((itemId) => itemId !== id)
  //   );
  // };

  const handleDeleteItem = (id: string) => {
    setDeleteItemId(id);
    setShowDeleteModal(true);
  };
  const confirmDeleteItem = () => {
    if (!deleteItemId) return;

    setApiPhotos((prev) => prev.filter((item) => item.id !== deleteItemId));

    setApiDocuments((prev) => prev.filter((item) => item.id !== deleteItemId));

    setDynamicPhotoItems((prev) =>
      prev.filter((item) => item.id !== deleteItemId),
    );

    setLiveVerificationItems((prev) =>
  prev.filter((item) => item.id !== deleteItemId),
);
    setDynamicDocumentItems((prev) =>
      prev.filter((item) => item.id !== deleteItemId),
    );

    setSelectedItems((prev) =>
      prev.filter((itemId) => itemId !== deleteItemId),
    );

    setShowDeleteModal(false);
    setDeleteItemId(null);
    toast.success("File deleted successfully");
  };
  const downloadSelectedItems = () => {
    currentItems
      .filter((item) => selectedItems.includes(item.id))
      .forEach((item) => {
        const link = document.createElement("a");
        link.href = item.imageUrl || "";
        link.download = `${item.name}.png`;
        link.click();
      });
  };
  ////////////////////////////////////////////////////////
  // ============================================================================
  // EVENT HANDLERS - Drag & Drop
  // ============================================================================

  /**
   * Handle photo drop onto sheet
   * Prevents duplicate usage and manages photo placement in frames
   * Works across all sheets by properly tracking sheetId
   *
   * @param item - Gallery item being dropped
   * @param sheetId - Target sheet ID (1, 2, 3, 4, etc.)
   * @param x - X coordinate on sheet
   * @param y - Y coordinate on sheet
   * @param frameIndex - Optional frame index for layout mode (0-7 for 8-photo, etc.)
   */
  const handleDrop = (
    item: GalleryItem,
    sheetId: number,
    x: number,
    y: number,
    frameIndex?: number,
  ) => {
    // Check if photo is already used (prevent double-dragging)
    const usedPhotoIds = new Set(droppedItems.map((dropItem) => dropItem.id));
    if (usedPhotoIds.has(item.id)) {
      alert(
        "⚠️ This photo has already been used in the sheets. Please select a different photo.",
      );
      return;
    }

    let updatedDroppedItems = droppedItems;

    // If dropping in a frame that already has a photo, replace it
    if (frameIndex !== undefined) {
      const existingItemIndex = droppedItems.findIndex(
        (dropItem) =>
          dropItem.sheetId === sheetId &&
          dropItem.frameIndex === frameIndex &&
          // Only replace if types are compatible (doc replaces doc, photo replaces photo/video)
          ((dropItem.type === "document" && item.type === "document") ||
            (dropItem.type !== "document" && item.type !== "document")),
      );

      if (existingItemIndex !== -1) {
        // Remove the old photo from used list
        const oldItem = droppedItems[existingItemIndex];
        const newUsedIds = new Set(usedPhotoIds);
        newUsedIds.delete(oldItem.id);

        // Remove the old item
        updatedDroppedItems = droppedItems.filter(
          (_, idx) => idx !== existingItemIndex,
        );
      }
    }

    const newItem: DroppedItem = {
      id: item.id,
      name: item.name,
      number: droppedItems.length + 1,
      sheetId, // Critical: This associates the photo with the correct sheet
      x,
      y,
      imageUrl: item.imageUrl, // Critical: This is the photo URL to display
      frameIndex, // Critical: This associates the photo with the correct frame
      type: item.type, // Track whether this is a photo or document
    };

    // Add new item to the updated list
    setDroppedItems([...updatedDroppedItems, newItem]);
  };

  /**
   * Remove photo from sheet frame
   * Also removes "Used" tag so photo can be reused
   */
  const handleRemovePhoto = (
    droppedItemId: string,
    frameIndex?: number,
    sheetId?: number,
  ) => {
    if (frameIndex !== undefined && sheetId !== undefined) {
      // Find and remove by frameIndex AND sheetId (fixes shared deletion bug)
      setDroppedItems(
        droppedItems.filter(
          (dropItem) =>
            !(
              dropItem.frameIndex === frameIndex && dropItem.sheetId === sheetId
            ),
        ),
      );
    } else {
      // Remove by ID (legacy mode or specific ID)
      setDroppedItems(
        droppedItems.filter((dropItem) => dropItem.id !== droppedItemId),
      );
    }
  };

  // ============================================================================
  // EVENT HANDLERS - Undo/Redo
  // ============================================================================

  /**
   * Undo last drawing action (works across all sheets)
   */
  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDrawnShapes(shapeHistory[historyIndex - 1]);
    }
  };

  /**
   * Redo previously undone drawing action
   */
  const handleRedo = () => {
    if (historyIndex < shapeHistory.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDrawnShapes(shapeHistory[historyIndex + 1]);
    }
  };

  // ============================================================================
  // EVENT HANDLERS - Drawing/Annotations
  // ============================================================================

  /**
   * Add new drawing shape and update history
   */
  const handleAddShape = (shape: DrawnShape) => {
    const newShapes = [...drawnShapes, shape];
    setDrawnShapes(newShapes);

    // Update history
    const newHistory = shapeHistory.slice(0, historyIndex + 1);
    newHistory.push(newShapes);
    setShapeHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  /**
   * Update all shapes (bulk operation) and record in history
   */
  const handleUpdateShapes = (shapes: DrawnShape[]) => {
    setDrawnShapes(shapes);

    // Update history
    const newHistory = shapeHistory.slice(0, historyIndex + 1);
    newHistory.push(shapes);
    setShapeHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  /**
   * Delete specific shape by ID and update history
   */
  const handleDeleteShape = (shapeId: string) => {
    const newShapes = drawnShapes.filter((s) => s.id !== shapeId);
    setDrawnShapes(newShapes);

    // Update history
    const newHistory = shapeHistory.slice(0, historyIndex + 1);
    newHistory.push(newShapes);
    setShapeHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  // ============================================================================
  // EVENT HANDLERS - Sheet Management
  // ============================================================================

  /**
   * Set layout type for a specific sheet (8, 6, 4, or 2 photos)
   */
  const handleLayoutSelect = (layoutCount: number, sheetId: number) => {
    const newLayouts = { ...sheetLayouts };
    newLayouts[sheetId] = layoutCount;
    setSheetLayouts(newLayouts);

    // Clean up dropped items that fall outside the new layout's slot count for this sheet
    setDroppedItems(
      droppedItems.filter((item) => {
        if (item.sheetId === sheetId && item.frameIndex !== undefined) {
          return item.frameIndex < layoutCount;
        }
        return true;
      }),
    );
  };

  /**
   * Toggle photo selection for AI analysis (future feature)
   */
  const handleSelectForAI = (id: string) => {
    const newSelected = new Set(selectedForAI);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedForAI(newSelected);
  };

  /**
   * Add new sheet after specified sheet (or at end)
   * Photos: Default to 8-photo layout
   * Documents: Default to 1-doc layout
   */
  const handleAddSheet = (afterSheet?: number) => {
    const newSheetId = Math.max(...sheets) + 1;
    if (afterSheet !== undefined) {
      const index = sheets.indexOf(afterSheet);
      const newSheets = [...sheets];
      newSheets.splice(index + 1, 0, newSheetId);
      setSheets(newSheets);
    } else {
      setSheets([...sheets, newSheetId]);
    }

    // Default new sheets based on active tab
    const defaultLayout = activeTab === "photos" ? 8 : 1;
    const newLayouts = { ...sheetLayouts };
    newLayouts[newSheetId] = defaultLayout;
    setSheetLayouts(newLayouts);
  };

  /**
   * Reorder sheets (move up or down in sequence)
   */
  const handleMoveSheet = (sheetId: number, direction: "up" | "down") => {
    const index = sheets.indexOf(sheetId);
    if (direction === "up" && index > 0) {
      const newSheets = [...sheets];
      [newSheets[index], newSheets[index - 1]] = [
        newSheets[index - 1],
        newSheets[index],
      ];
      setSheets(newSheets);
    } else if (direction === "down" && index < sheets.length - 1) {
      const newSheets = [...sheets];
      [newSheets[index], newSheets[index + 1]] = [
        newSheets[index + 1],
        newSheets[index],
      ];
      setSheets(newSheets);
    }
  };

  /**
   * Delete sheet and release all photos back to gallery
   */
  const handleDeleteSheet = (sheetId: number) => {
    if (sheets.length > 1) {
      // Get all items from the deleted sheet
      const deletedItems = droppedItems.filter(
        (item) => item.sheetId === sheetId,
      );

      // Remove those items from used photos
      const newUsedIds = new Set(droppedItems.map((dropItem) => dropItem.id));
      deletedItems.forEach((item) => {
        newUsedIds.delete(item.id);
      });

      // Remove sheet and its items
      setSheets(sheets.filter((id) => id !== sheetId));
      setDroppedItems(droppedItems.filter((item) => item.sheetId !== sheetId));

      // Clean up sheet layout
      const newLayouts = { ...sheetLayouts };
      delete newLayouts[sheetId];
      setSheetLayouts(newLayouts);
    }
  };

  /**
   * Lock/unlock sheet to prevent/allow editing
   */
  const handleToggleLock = (sheetId: number) => {
    const newLocked = new Set(lockedSheets);
    if (newLocked.has(sheetId)) {
      newLocked.delete(sheetId);
    } else {
      newLocked.add(sheetId);
    }
    setLockedSheets(newLocked);
  };

  // ============================================================================
  // EVENT HANDLERS - File Operations
  // ============================================================================

  /**
   * Helper function to convert File to Blob (binary)
   * Reads file and converts to binary blob
   */
  const fileToBinaryBlob = async (file: File): Promise<Blob> => {
    console.log(
      "[DynamicPhotoWizard] Converting file to binary blob:",
      file.name,
    );
    console.log("[DynamicPhotoWizard] File size:", file.size, "bytes");
    console.log("[DynamicPhotoWizard] File type:", file.type);

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        if (e.target?.result) {
          const arrayBuffer = e.target.result as ArrayBuffer;
          const blob = new Blob([arrayBuffer], { type: file.type });
          console.log(
            "[DynamicPhotoWizard] Binary blob created, size:",
            blob.size,
            "bytes",
          );
          resolve(blob);
        } else {
          reject(new Error("Failed to read file"));
        }
      };

      reader.onerror = () => {
        console.error("[DynamicPhotoWizard] Error reading file:", reader.error);
        reject(reader.error);
      };

      reader.readAsArrayBuffer(file);
    });
  };

  /**
   * Upload photos/videos/documents from local device
   * Converts files to binary and uploads to server using uploadFile API in a loop
   */
  const handleUpload = async () => {
    console.log("[DynamicPhotoWizard] handleUpload() called");

    // Get reference number from survey details or URL
    const referenceNo = surveyDetails?.referenceNumber || refNo;

    if (!referenceNo) {
      console.error(
        "[DynamicPhotoWizard] No reference number available for upload",
      );
      toast.error("❌ Reference number is required to upload files");
      return;
    }

    console.log("[DynamicPhotoWizard] Reference number:", referenceNo);

    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    input.accept =
      activeTab === "photos"
        ? "image/jpeg,image/png,image/jpg,video/mp4,video/mov,video/avi"
        : "application/pdf,image/jpeg,image/png,image/jpg";
    input.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        console.log("[DynamicPhotoWizard] Files selected:", files.length);

        const validFiles = Array.from(files).filter((file) => {
          if (activeTab === "photos") {
            return (
              file.type.startsWith("image/") || file.type.startsWith("video/")
            );
          } else {
            return (
              file.type === "application/pdf" || file.type.startsWith("image/")
            );
          }
        });

        console.log("[DynamicPhotoWizard] Valid files:", validFiles.length);

        if (validFiles.length > 0) {
          // Upload photos/videos
          if (activeTab === "photos") {
            // Use default category
            const selectedCategory:
              | "initial"
              | "intermediate"
              | "complete"
              | "spot" = "initial";

            console.log(
              "[DynamicPhotoWizard] Using default category:",
              selectedCategory,
            );
            console.log(
              "[DynamicPhotoWizard] Starting upload process for",
              validFiles.length,
              "files...",
            );

            // Show loading overlay + toast
            setIsLoading(true);
            setLoadingMessage(`Uploading files... (0/${validFiles.length})`);
            toast.info(
              `Uploading ${validFiles.length} file${validFiles.length !== 1 ? "s" : ""}...`,
              { duration: 3000 },
            );

            // Upload each file in a loop
            const uploadResults = [];
            for (let idx = 0; idx < validFiles.length; idx++) {
              const file = validFiles[idx];
              console.log(
                `[DynamicPhotoWizard] Processing file ${idx + 1}/${validFiles.length}:`,
                file.name,
              );
              setLoadingMessage(
                `Uploading files... (${idx + 1}/${validFiles.length})`,
              );

              try {
                // Convert file to binary blob
                console.log(
                  `[DynamicPhotoWizard] Converting file ${idx + 1} to binary blob...`,
                );
                const binaryBlob = await fileToBinaryBlob(file);

                // Create a File object from the Blob to ensure it has a name
                const fileToUpload = new File([binaryBlob], file.name, {
                  type: file.type,
                });
                console.log(
                  `[DynamicPhotoWizard] File object created for upload:`,
                  fileToUpload.name,
                );

                // Determine uploadType based on file type
                const uploadType = "images"; // For photos/videos

                console.log(
                  `[DynamicPhotoWizard] Uploading file ${idx + 1}/${validFiles.length} with uploadType: ${uploadType}`,
                );
                const uploadResponse = await miscReportService.uploadFile({
                  file: fileToUpload,
                  referenceNo: referenceNo,
                  uploadType: uploadType,
                });

                console.log(
                  `[DynamicPhotoWizard] File ${idx + 1} uploaded successfully:`,
                  uploadResponse,
                );
                console.log(
                  `[DynamicPhotoWizard] - UUID:`,
                  uploadResponse.uuid,
                );
                console.log(
                  `[DynamicPhotoWizard] - File Name:`,
                  uploadResponse.fileName,
                );

                uploadResults.push({
                  success: true,
                  file: file,
                  uuid: uploadResponse.uuid,
                  fileName: uploadResponse.fileName,
                });
              } catch (error) {
                console.error(
                  `[DynamicPhotoWizard] Error uploading file ${idx + 1}:`,
                  error,
                );
                if (error instanceof Error) {
                  console.error(
                    "[DynamicPhotoWizard] Error message:",
                    error.message,
                  );
                }
                uploadResults.push({
                  success: false,
                  file: file,
                  error:
                    error instanceof Error ? error.message : "Unknown error",
                });
              }
            }

            // Count successful uploads
            const successCount = uploadResults.filter((r) => r.success).length;
            const failCount = uploadResults.filter((r) => !r.success).length;

            console.log("[DynamicPhotoWizard] Upload complete:");
            console.log(`[DynamicPhotoWizard] - Successful: ${successCount}`);
            console.log(`[DynamicPhotoWizard] - Failed: ${failCount}`);

            // Add successfully uploaded files to gallery
            const newItems = uploadResults
              .filter((result) => result.success)
              .map((result, idx) => {
                const id = `${activeTab}-${Date.now()}-${idx}`;
                const fileUrl = URL.createObjectURL(result.file);
                const isVideo = result.file.type.startsWith("video/");

                return {
                  id,
                  name: result.file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                  type: (isVideo ? "video" : "photo") as
                    | "photo"
                    | "video"
                    | "document",
                  imageUrl: !isVideo ? fileUrl : undefined,
                  videoUrl: isVideo ? fileUrl : undefined,
                  category: selectedCategory,
                  source: "manual" as "manual" | "api",
                };
              });

            setDynamicPhotoItems([...dynamicPhotoItems, ...newItems]);

            // Show result toasts
            if (successCount > 0) {
              toast.success(
                `✅ Successfully uploaded ${successCount} file${successCount !== 1 ? "s" : ""}!`,
              );
            }
            if (failCount > 0) {
              toast.error(
                `❌ Failed to upload ${failCount} file${failCount !== 1 ? "s" : ""}`,
              );
            }

            // ============================================================================
            // FINAL DOCUMENT SUBMISSION - Call finalDocumentSubmission API for images
            // ============================================================================
            if (successCount > 0) {
              console.log(
                "[DynamicPhotoWizard] ========== CALLING FINAL DOCUMENT SUBMISSION API (IMAGES) ==========",
              );

              // Get required data from URL params or surveyDetails
              const vehicleNumber =
                assetDetailParam ||
                surveyDetails?.vehicleNumber ||
                surveyDetails?.registrationNumber ||
                "";
              const insuranceGenId =
                cattleIntimationGenId ||
                surveyDetails?.insurenceGenId ||
                inspectionGenId ||
                "";
              const companyGenId =
                companyGenIdParam || localStorage.getItem("companyGenId") || "";

              console.log("[DynamicPhotoWizard] Final submission parameters:");
              console.log("  - vehicleNumber:", vehicleNumber);
              console.log("  - insuranceGenId:", insuranceGenId);
              console.log("  - referenceNo:", referenceNo);
              console.log("  - companyGenId:", companyGenId);

              // Validate required fields
              if (
                !vehicleNumber ||
                !insuranceGenId ||
                !referenceNo ||
                !companyGenId
              ) {
                console.error(
                  "[DynamicPhotoWizard] Missing required fields for final submission:",
                );
                console.error("  - vehicleNumber:", vehicleNumber || "MISSING");
                console.error(
                  "  - insuranceGenId:",
                  insuranceGenId || "MISSING",
                );
                console.error("  - referenceNo:", referenceNo || "MISSING");
                console.error("  - companyGenId:", companyGenId || "MISSING");
                toast.warning(
                  "Files uploaded but final submission skipped due to missing data",
                );
              } else {
                try {
                  // Build images array from successful uploads
                  const images = uploadResults
                    .filter((r) => r.success)
                    .map((result) => {
                      // Determine file extension from fileName
                      const fileExtension =
                        result.fileName.split(".").pop()?.toLowerCase() || "";

                      return {
                        imgUuid: result.uuid,
                        imgName: result.fileName,
                        imgType: fileExtension,
                        imgUploadTime: new Date().toISOString(),
                        imgTime: new Date().toISOString(),
                      };
                    });

                  // Build final submission payload
                  const submissionPayload = {
                    vehicleNumber: vehicleNumber,
                    insurenceGenId: insuranceGenId,
                    referenceNo: referenceNo,
                    companyGenId: companyGenId,
                    applicationType: "cattle",
                    images: images,
                    video: [],
                    documents: [],
                    action: "submit",
                  };

                  console.log(
                    "[DynamicPhotoWizard] Final submission payload (images):",
                  );
                  console.log(JSON.stringify(submissionPayload, null, 2));

                  // Call finalDocumentSubmission API
                  setLoadingMessage("Submitting documents...");
                  toast.info("Submitting final document list...", {
                    duration: 2000,
                  });
                  const submissionResponse =
                    await miscReportService.finalDocumentSubmission(
                      submissionPayload,
                    );

                  console.log(
                    "[DynamicPhotoWizard] Final submission response:",
                    submissionResponse,
                  );

                  if (
                    submissionResponse.httpStatus === "SUCCESS" ||
                    submissionResponse.message === "Success"
                  ) {
                    console.log(
                      "[DynamicPhotoWizard] ✅ Final document submission successful!",
                    );
                    toast.success(
                      "✅ Files uploaded and submitted successfully!",
                      { duration: 3000 },
                    );
                  } else {
                    console.warn(
                      "[DynamicPhotoWizard] Final submission completed with status:",
                      submissionResponse.httpStatus,
                    );
                    toast.warning(
                      `Files uploaded but submission returned: ${submissionResponse.message}`,
                    );
                  }
                } catch (submissionError) {
                  console.error(
                    "[DynamicPhotoWizard] Error during final submission:",
                    submissionError,
                  );
                  if (submissionError instanceof Error) {
                    console.error(
                      "[DynamicPhotoWizard] Error message:",
                      submissionError.message,
                    );
                  }
                  toast.error("Files uploaded but final submission failed");
                }
              }

              console.log(
                "[DynamicPhotoWizard] ========== FINAL DOCUMENT SUBMISSION COMPLETE ==========",
              );
            }

            // Hide loading overlay after photos upload flow completes
            setIsLoading(false);
            console.log(
              "[DynamicPhotoWizard] Photos upload flow complete, loading overlay hidden",
            );
          } else {
            // Upload documents - use default document type
            const selectedDocType = "Others";

            console.log(
              "[DynamicPhotoWizard] Using default document type:",
              selectedDocType,
            );
            console.log(
              "[DynamicPhotoWizard] Starting upload process for",
              validFiles.length,
              "documents...",
            );

            // Show loading overlay + toast
            setIsLoading(true);
            setLoadingMessage(
              `Uploading documents... (0/${validFiles.length})`,
            );
            toast.info(
              `Uploading ${validFiles.length} document${validFiles.length !== 1 ? "s" : ""}...`,
              { duration: 3000 },
            );

            // Upload each file in a loop
            const uploadResults = [];
            for (let idx = 0; idx < validFiles.length; idx++) {
              const file = validFiles[idx];
              console.log(
                `[DynamicPhotoWizard] Processing document ${idx + 1}/${validFiles.length}:`,
                file.name,
              );
              setLoadingMessage(
                `Uploading documents... (${idx + 1}/${validFiles.length})`,
              );

              try {
                // Convert file to binary blob
                console.log(
                  `[DynamicPhotoWizard] Converting document ${idx + 1} to binary blob...`,
                );
                const binaryBlob = await fileToBinaryBlob(file);

                // Create a File object from the Blob to ensure it has a name
                const fileToUpload = new File([binaryBlob], file.name, {
                  type: file.type,
                });
                console.log(
                  `[DynamicPhotoWizard] File object created for upload:`,
                  fileToUpload.name,
                );

                // Determine uploadType based on file type
                const uploadType =
                  file.type === "application/pdf" ? "document" : "images";

                console.log(
                  `[DynamicPhotoWizard] Uploading document ${idx + 1}/${validFiles.length} with uploadType: ${uploadType}`,
                );
                const uploadResponse = await miscReportService.uploadFile({
                  file: fileToUpload,
                  referenceNo: referenceNo,
                  uploadType: uploadType,
                });

                console.log(
                  `[DynamicPhotoWizard] Document ${idx + 1} uploaded successfully:`,
                  uploadResponse,
                );
                console.log(
                  `[DynamicPhotoWizard] - UUID:`,
                  uploadResponse.uuid,
                );
                console.log(
                  `[DynamicPhotoWizard] - File Name:`,
                  uploadResponse.fileName,
                );

                uploadResults.push({
                  success: true,
                  file: file,
                  uuid: uploadResponse.uuid,
                  fileName: uploadResponse.fileName,
                });
              } catch (error) {
                console.error(
                  `[DynamicPhotoWizard] Error uploading document ${idx + 1}:`,
                  error,
                );
                if (error instanceof Error) {
                  console.error(
                    "[DynamicPhotoWizard] Error message:",
                    error.message,
                  );
                }
                uploadResults.push({
                  success: false,
                  file: file,
                  error:
                    error instanceof Error ? error.message : "Unknown error",
                });
              }
            }

            // Count successful uploads
            const successCount = uploadResults.filter((r) => r.success).length;
            const failCount = uploadResults.filter((r) => !r.success).length;

            console.log("[DynamicPhotoWizard] Upload complete:");
            console.log(`[DynamicPhotoWizard] - Successful: ${successCount}`);
            console.log(`[DynamicPhotoWizard] - Failed: ${failCount}`);

            // Add successfully uploaded files to gallery
            const newItems = uploadResults
              .filter((result) => result.success)
              .map((result, idx) => {
                const id = `${activeTab}-${Date.now()}-${idx}`;
                const fileUrl = URL.createObjectURL(result.file);
                const isPDF = result.file.type === "application/pdf";

                return {
                  id,
                  name: selectedDocType,
                  type: "document" as "photo" | "video" | "document",
                  imageUrl: fileUrl, // Use for both PDF and images
                  source: "manual" as "manual" | "api",
                  documentType: selectedDocType,
                  isPDF, // Track if it's a PDF for special rendering
                };
              });

            setDynamicDocumentItems([...dynamicDocumentItems, ...newItems]);

            // Show result toasts
            if (successCount > 0) {
              toast.success(
                `✅ Successfully uploaded ${successCount} ${selectedDocType} document${successCount !== 1 ? "s" : ""}!`,
              );
            }
            if (failCount > 0) {
              toast.error(
                `❌ Failed to upload ${failCount} document${failCount !== 1 ? "s" : ""}`,
              );
            }

            // ============================================================================
            // FINAL DOCUMENT SUBMISSION - Call finalDocumentSubmission API for documents
            // ============================================================================
            if (successCount > 0) {
              console.log(
                "[DynamicPhotoWizard] ========== CALLING FINAL DOCUMENT SUBMISSION API (DOCUMENTS) ==========",
              );
              setLoadingMessage("Submitting documents...");

              // Get required data from URL params or surveyDetails
              const vehicleNumber =
                assetDetailParam ||
                surveyDetails?.vehicleNumber ||
                surveyDetails?.registrationNumber ||
                "";
              const insuranceGenId =
                cattleIntimationGenId ||
                surveyDetails?.insurenceGenId ||
                inspectionGenId ||
                "";
              const companyGenId =
                companyGenIdParam || localStorage.getItem("companyGenId") || "";

              console.log("[DynamicPhotoWizard] Final submission parameters:");
              console.log("  - vehicleNumber:", vehicleNumber);
              console.log("  - insuranceGenId:", insuranceGenId);
              console.log("  - referenceNo:", referenceNo);
              console.log("  - companyGenId:", companyGenId);

              // Validate required fields
              if (
                !vehicleNumber ||
                !insuranceGenId ||
                !referenceNo ||
                !companyGenId
              ) {
                console.error(
                  "[DynamicPhotoWizard] Missing required fields for final submission:",
                );
                console.error("  - vehicleNumber:", vehicleNumber || "MISSING");
                console.error(
                  "  - insuranceGenId:",
                  insuranceGenId || "MISSING",
                );
                console.error("  - referenceNo:", referenceNo || "MISSING");
                console.error("  - companyGenId:", companyGenId || "MISSING");
                toast.warning(
                  "Files uploaded but final submission skipped due to missing data",
                );
              } else {
                try {
                  // Build documents array from successful uploads
                  const documents = uploadResults
                    .filter((r) => r.success)
                    .map((result) => {
                      // Determine file extension from fileName
                      const fileExtension =
                        result.fileName.split(".").pop()?.toLowerCase() || "";

                      return {
                        docUuid: result.uuid,
                        docName: result.fileName,
                        docType: fileExtension,
                        docUploadTime: new Date().toISOString(),
                      };
                    });

                  // Build final submission payload
                  const submissionPayload = {
                    vehicleNumber: vehicleNumber,
                    insurenceGenId: insuranceGenId,
                    referenceNo: referenceNo,
                    companyGenId: companyGenId,
                    applicationType: "cattle",
                    images: [],
                    video: [],
                    documents: documents,
                    action: "submit",
                  };

                  console.log(
                    "[DynamicPhotoWizard] Final submission payload (documents):",
                  );
                  console.log(JSON.stringify(submissionPayload, null, 2));

                  // Call finalDocumentSubmission API
                  toast.info("Submitting final document list...", {
                    duration: 2000,
                  });
                  const submissionResponse =
                    await miscReportService.finalDocumentSubmission(
                      submissionPayload,
                    );

                  console.log(
                    "[DynamicPhotoWizard] Final submission response:",
                    submissionResponse,
                  );

                  if (
                    submissionResponse.httpStatus === "OK" ||
                    submissionResponse.message === "Data Saved"
                  ) {
                    console.log(
                      "[DynamicPhotoWizard] ✅ Final document submission successful!",
                    );
                    toast.success("Documents uploaded successfully!", {
                      duration: 3000,
                    });
                  } else {
                    console.warn(
                      "[DynamicPhotoWizard] Final submission completed with status:",
                      submissionResponse.httpStatus,
                    );
                    toast.warning(
                      `Submission returned: ${submissionResponse.message}`,
                    );
                  }
                } catch (submissionError) {
                  console.error(
                    "[DynamicPhotoWizard] Error during final submission:",
                    submissionError,
                  );
                  if (submissionError instanceof Error) {
                    console.error(
                      "[DynamicPhotoWizard] Error message:",
                      submissionError.message,
                    );
                  }
                  toast.error("Files uploaded but final submission failed");
                }
              }

              console.log(
                "[DynamicPhotoWizard] ========== FINAL DOCUMENT SUBMISSION COMPLETE ==========",
              );
            }

            // Hide loading overlay after documents upload flow completes
            setIsLoading(false);
            console.log(
              "[DynamicPhotoWizard] Documents upload flow complete, loading overlay hidden",
            );
          }
        } else {
          console.log("[DynamicPhotoWizard] No valid files selected");
          toast.error(
            "No valid files selected. Please upload JPG/PNG/MP4/MOV for photos/videos or PDF/JPG/PNG for documents.",
          );
        }
      }
    };
    input.click();
  };

  /**
   * Generate and download PDF of all sheets
   * Uses browser print API via EditorArea logic
   * TODO: Replace with server-side merged PDF generation
   */
  const handleDownloadPDF = () => {
    if (editorRef.current) {
      editorRef.current.handlePrint();
    }
  };

  // If in viewer mode, show survey viewer
  if (viewerMode) {
    return (
      <SurveyViewer
        surveyId={viewerMode}
        onBack={() => {
          setViewerMode(null);
          window.history.pushState({}, "", window.location.pathname);
        }}
      />
    );
  }

  // Calculate total photos and documents in sheets for StatisticsPanel
  const totalPhotosInSheets = droppedItems.filter(
    (item) => item.type === "photo" || item.type === "video",
  ).length;
  const totalDocumentsInSheets = droppedItems.filter(
    (item) => item.type === "document",
  ).length;

  // Save & Proceed
  const handleSaveAndProceed = () => {
    toast.success("All changes have already been saved!");
    const targetReference = refNo || referenceNumber;
    if (
      nonMotorType?.toLowerCase() === "fire" &&
      targetReference &&
      cattleIntimationGenId
    ) {
      navigate(
        `/misc/${encodeURIComponent(targetReference)}?cattleIntimationGenId=${cattleIntimationGenId}`,
      );
      return;
    }
    navigate(-1);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white">
      {/* ====================================================================
          FULL-PAGE LOADING OVERLAY
          Shown during all miscReportService API calls:
          - fetchFilesFromFileSystem (initial gallery load)
          - uploadFile (photo/document upload loop)
          - finalDocumentSubmission (after upload)
          ==================================================================== */}
      {isLoading && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm"
          aria-label="Loading"
        >
          {/* Spinner */}
          <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mb-4" />

          {/* Loading message */}
          <p className="text-white text-lg font-semibold tracking-wide drop-shadow-lg">
            {loadingMessage}
          </p>
          <p className="text-white/70 text-sm mt-1">Please wait...</p>
        </div>
      )}
      <div className="print:hidden">
        <TopBar
          department={department}
          onDepartmentChange={handleDepartmentChange}
          onShare={() => setShowShareSlider(true)}
          onSettings={() => setShowSettingsModal(true)}
          onUpload={handleUpload}
          onSaveAndProceed={handleSaveAndProceed}
          profileName={profileName}
          profileSuffix={profileSuffix}
          isApiConnected={isApiConnected}
        />
      </div>
      <div className="flex flex-1 overflow-hidden print:!block print:!h-auto print:!p-0 print:!m-0 print:!overflow-visible">
        <div className="print:hidden h-full">
          <GalleryPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            items={currentItems}
            isLoading={isGalleryLoading}
            currentPage={activeTab === "photos" ? photoPage : documentPage}
            hasNextPage={
              activeTab === "photos" ? hasNextPhotoPage : hasNextDocumentPage
            }
            onPreviousPage={() => {
              if (activeTab === "photos") {
                if (photoPage > 0) {
                  fetchGalleryPage("photos", photoPage - 1);
                }
              } else {
                if (documentPage > 0) {
                  fetchGalleryPage("documents", documentPage - 1);
                }
              }
            }}
            onNextPage={() => {
              if (activeTab === "photos") {
                if (hasNextPhotoPage) {
                  fetchGalleryPage("photos", photoPage + 1);
                }
              } else {
                if (hasNextDocumentPage) {
                  fetchGalleryPage("documents", documentPage + 1);
                }
              }
            }}
            width={leftPanelWidth}
            usedPhotoIds={new Set((droppedItems || []).map((item) => item.id))}
            selectedForAI={selectedForAI}
            onSelectForAI={handleSelectForAI}
            photoCount={apiPhotos.length + dynamicPhotoItems.length}
            documentCount={apiDocuments.length + dynamicDocumentItems.length}
            department={department}
            onUpdateItemName={handleUpdateItemName}
            onUpdateItemCategory={handleUpdateItemCategory}
            isGridView={isGridView}
            onToggleGridView={setIsGridView}
            onUpload={handleUpload} // ⭐ ADD THIS LINE
            onDeleteItem={handleDeleteItem}
            onDownloadItem={handleDownloadItem}
            selectedItems={selectedItems}
            setSelectedItems={setSelectedItems}
            onPreviewItem={(item) => {
              setPreviewItem(item);
              setZoomLevel(1);
            }}
            //  onDeleteFile={handleDeleteFile}
          />
        </div>

        <div
          className="w-5 bg-slate-200 flex items-center justify-center cursor-col-resize group hover:bg-slate-300 transition-colors print:hidden"
          onMouseDown={() => setIsResizing(true)}
        >
          <div
            className={`w-0.5 h-8 rounded-full transition-all ${
              isResizing
                ? "bg-indigo-600 w-1 h-12"
                : "bg-slate-400 group-hover:bg-slate-500"
            }`}
          ></div>
        </div>

        <EditorArea
          sheets={sheets}
          droppedItems={droppedItems}
          currentTool={currentTool}
          onToolChange={setCurrentTool}
          onAddSheet={handleAddSheet}
          onDeleteSheet={handleDeleteSheet}
          onToggleLock={handleToggleLock}
          onMoveSheet={handleMoveSheet}
          lockedSheets={lockedSheets}
          onDrop={handleDrop}
          ref={editorRef}
          currentColor={currentColor}
          onColorChange={setCurrentColor}
          showColorPicker={showColorPicker}
          onShowColorPicker={setShowColorPicker}
          showLayoutDropdown={showLayoutDropdown}
          onShowLayoutDropdown={setShowLayoutDropdown}
          galleryItems={[...photoItems, ...documentItems]}
          onUndo={handleUndo}
          onRedo={handleRedo}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < shapeHistory.length - 1}
          drawnShapes={drawnShapes}
          onAddShape={handleAddShape}
          onUpdateShapes={handleUpdateShapes}
          onDeleteShape={handleDeleteShape}
          onLayoutSelect={handleLayoutSelect}
          totalDraggedPhotos={totalPhotosInSheets}
          totalDraggedDocuments={totalDocumentsInSheets}
          onRemovePhoto={handleRemovePhoto}
          sheetLayouts={sheetLayouts}
          activeTab={activeTab}
          isGridView={isGridView}
          onToggleGridView={setIsGridView}
          surveyDetails={surveyDetails}
          selectedDepartment={department}
          stampMode={stampMode}
          onToggleStampMode={setStampMode}
          stampImage={stampImage}
          urlReferenceNumber={refNo}
          urlAssetDetail={assetDetailParam}
          cattleIntimationGenId={cattleIntimationGenId || undefined}
          companyGenId={companyGenIdParam || undefined}
          sheetStamps={sheetStamps}
        />

        {/* <div className="print:hidden flex-shrink-0 w-[280px]">
          <StatisticsPanel
            totalPhotosInSheets={totalPhotosInSheets}
            totalDocumentsInSheets={totalDocumentsInSheets}
            sheets={sheets}
            sheetLayouts={sheetLayouts}
            activeTab={activeTab === "documents" ? "documents" : "photos"}
            selectedDepartment={department}
            sheetCount={sheets.length}
            selectedForAI={new Set()}
            photoItems={allPhotoItems}
          />
        </div> */}
      </div>
      {/* <div className="print:hidden">
        <Footer
          onUpload={handleUpload}
          onDownloadPDF={handleDownloadPDF}
          onSurveyDetails={() => setShowSurveyDetailsModal(true)}
          photoItems={allPhotoItems}
          documentItems={allDocumentItems}
          activeGalleryTab={activeTab}
        />
      </div> */}
      {/* Survey Details Modal */}
      <SurveyDetailsModal
        isOpen={showSurveyDetailsModal}
        onClose={() => setShowSurveyDetailsModal(false)}
        department={department}
        onDepartmentChange={setDepartment}
        onOpenSettings={(dept) => {
          console.log("Department received from SurveyDetailsModal =", dept);

          setShowSurveyDetailsModal(false);
          setDepartment(dept);
          setShowSettingsModal(true);
        }}
        currentSheetType={activeTab}
        surveyDetails={surveyDetails}
        onSurveyDetailsChange={(details) => setSurveyDetails(details as any)}
        onStampImageChange={() => {}}
      />
      {/* Settings Modal */}
      console.log("Passing department =", department);
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        onSave={handleSaveSettings}
        initialDepartment={department}
      />
      {/* Share Slider */}
      <ShareSlider
        isOpen={showShareSlider}
        onClose={() => setShowShareSlider(false)}
        photoSheetCount={
          sheets.filter(
            (sheetId) =>
              sheetLayouts[sheetId] !== 1 &&
              sheetLayouts[sheetId] !== 2 &&
              sheetLayouts[sheetId] !== 4,
          ).length
        }
        documentSheetCount={
          sheets.filter(
            (sheetId) =>
              sheetLayouts[sheetId] === 1 ||
              sheetLayouts[sheetId] === 2 ||
              sheetLayouts[sheetId] === 4,
          ).length
        }
        totalPhotos={
          droppedItems.filter((item) => {
            const itemData = [...photoItems, ...dynamicPhotoItems].find(
              (p) => p.id === item.id,
            );
            return itemData && itemData.type !== "document";
          }).length
        }
        totalDocuments={
          droppedItems.filter((item) => {
            const itemData = [...documentItems, ...dynamicDocumentItems].find(
              (d) => d.id === item.id,
            );
            return itemData && itemData.type === "document";
          }).length
        }
        surveyReference={
          surveyDetails?.referenceNumber || "SM0021/TASK/2025-26/00001"
        }
        department={department}
        photos={[...photoItems, ...dynamicPhotoItems]}
        documents={[...documentItems, ...dynamicDocumentItems]}
        droppedItems={droppedItems}
      />
      {/* API Integration Modal */}
      <ApiIntegrationModal
        isOpen={showApiIntegrationModal}
        onClose={() => setShowApiIntegrationModal(false)}
        onConnect={(data) => {
          // Set API data
          setDynamicPhotoItems(data.photos);
          setDynamicDocumentItems(data.documents);
          setSurveyDetails({
            ...data.surveyDetails,
            entityType: data.surveyDetails.entityType,
          });
          console.log("API department =", data.surveyDetails.department);

          setDepartment(data.surveyDetails.department);
          setIsApiConnected(true);
          console.log("✅ SURVEYMASTER API Connected - Data Loaded");
        }}
      />
      {showDeleteModal && (
        <div className="fixed inset-0 z-[99999] bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-[320px] shadow-2xl">
            <h2 className="text-xl font-bold mb-3 text-slate-800">
              Delete File
            </h2>

            <p className="text-slate-600 mb-6">
              Are you sure you want to delete this file?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteItemId(null);
                }}
                className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300"
              >
                Cancel
              </button>

              <button
                onClick={confirmDeleteItem}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-black"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {previewItem &&
        (() => {
          const previewSrc =
            previewItem.type === "video"
              ? previewItem.videoUrl || previewItem.imageUrl || ""
              : previewItem.imageUrl || previewItem.videoUrl || "";
          const isVideo = previewItem.type === "video";
          const isPdf =
            previewItem.isPDF ||
            (typeof previewItem.imageUrl === "string" &&
              previewItem.imageUrl.startsWith("data:application/pdf"));

          return (
            <div
              onClick={() => setPreviewItem(null)}
              className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-[90vw] max-h-[90vh]"
              >
                <div className="absolute -top-16 left-0 z-[10000] flex gap-3">
                  <button
                    onClick={() =>
                      setZoomLevel((prev) => Math.min(prev + 0.2, 5))
                    }
                    className="bg-black/70 hover:bg-black text-black w-12 h-12 rounded-xl text-3xl flex items-center justify-center"
                  >
                    +
                  </button>

                  <button
                    onClick={() =>
                      setZoomLevel((prev) => Math.max(prev - 0.2, 0.5))
                    }
                    className="bg-black/70 hover:bg-black text-black w-12 h-12 rounded-xl text-3xl flex items-center justify-center"
                  >
                    −
                  </button>

                  {isPdf && (
                    <a
                      href={previewSrc}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-blue-600 hover:bg-blue-700 text-black px-4 h-12 rounded-xl text-sm font-semibold flex items-center justify-center"
                    >
                      Open in new tab
                    </a>
                  )}
                </div>

                <button
                  onClick={() => setPreviewItem(null)}
                  className="absolute -top-16 right-0 bg-red-600 hover:bg-red-700 text-black w-14 h-14 flex items-center justify-center rounded-xl shadow-2xl transition-all z-[10000]"
                >
                  <X className="w-8 h-8" />
                </button>

                {isPdf ? (
                  <iframe
                    src={previewSrc}
                    title={previewItem.name}
                    className="w-[85vw] h-[85vh] bg-white rounded-xl"
                  />
                ) : isVideo ? (
                  <video
                    src={previewSrc}
                    controls
                    autoPlay
                    className="max-w-full max-h-[90vh] rounded-xl transition-transform duration-200"
                    style={{ transform: `scale(${zoomLevel})` }}
                  />
                ) : (
                  <img
                    src={previewSrc}
                    alt={previewItem.name}
                    className="max-w-full max-h-[90vh] rounded-xl transition-transform duration-200"
                    style={{ transform: `scale(${zoomLevel})` }}
                  />
                )}
              </div>
            </div>
          );
        })()}
    </div>
  );
}

