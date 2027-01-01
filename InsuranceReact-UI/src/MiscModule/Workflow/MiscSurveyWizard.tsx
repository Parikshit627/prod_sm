import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Camera, Info } from "lucide-react";
import { IntimationMisc } from "./IntimationMisc";
import { IncidentDetailNew } from "./IncidentDetailNew";
import { PreliminaryStage } from "./PreliminaryStage";
import { AssessmentNew } from "./AssessmentNew";
import { Conclusion } from "./Conclusion";
import { ScheduleNew } from "./ScheduleNew";
import { useAppDispatch } from "../../store/hooks";
import {
  clearCattleIntimationDetails,
  setCattleIntimationDetails,
  setNonMotorType,
} from "../../store/slices/miscIntimationSlice";
import { updateFormData as updateReduxFormData } from "../../store/slices/incidentDetailSlice";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import { miscIntimationService } from "../services/misc-intimation-service";
import { miscPhotoWizardService } from "../services/misc-photo-wizard-service";
import { setSurveyDatePhotoTaken } from "../../store/slices/surveyDatePhotoTakenSlice";
import { setPhotoTakenSurveyAddress } from "../../store/slices/photoTakenSurveyAddressSlice";
import { IncidentDetailMarine } from "./IncidentDetailMarine";
import MarineJir from "./MarineJir";
import MarineInspectionReport from "./MasterInspectionReport";
import { toast } from "sonner@2.0.3";
import Annexure from "./Annexure";
import ReportGeneration from "./ReportGeneration";
import { useSelector } from "react-redux";
import { MarineIntimation } from "./MarineIntimation";
import { MarineAssessment } from "./MarineAssessment";
import { MarineConclusion } from "./MarineConclusion";
import InspectionView from "../Pages/InspectionView";
import MasterInspectionReport from "./MasterInspectionReport";
import { InspectionValuation } from "../Pages/InspectionValuation";
import Assessment from "./EngineeringAssessment/Assessment";
import { EngineeringIntimation } from "./EngineeringIntimation";
//import EngineeringEsr from './EngineeringEsr';
import EngineeringEsr from "./EngineeringEsr/EngineeringEsr";
import EngineeringConclusion from "./Engineeringconclusion/EngineeringConclusion";
import EngineeringFieldSurvey from "./EngineeringFieldSurvey/EngineeringFieldSurvey";
import FireFieldSurvey from "./FireFieldSurvey/FireFieldSurvey";
//import { FireFieldSurveyPage } from "./FireFieldSurvey/FireFieldSurveyPage";
// import FireFsr from "./FireFsr/FireFsr";
// import FireAssessment from "./FireAssessment/FireAssessment";
// import FireConclusion from "./FireConclusion/FireConclusion";
// import FireAnnexure from "./FireAnnexure/FireAnnexure";
// import FireReportGeneration from "./ReportGeneration/FireReportGeneration";
// import FileMergeFire from "../ReportGeneration/FileMergeFire";
import FireFieldSurvey from "./FireFieldSurvey/FireFieldSurvey";
import { FireFieldSurveyPage } from "./FireFieldSurvey/FireFieldSurveyPage";
import FireFsr from "./FireFsr/FireFsr";
import FireAssessment from "./FireAssessment/FireAssessment";
import FireConclusion from "./FireConclusion/FireConclusion";
import FireAnnexure from "./FireAnnexure/FireAnnexure";
import FireReportGeneration from "./ReportGeneration/FireReportGeneration";
import FileMergeFire from "../ReportGeneration/FileMergeFire";

import { FireIntimation } from "./FireIntimation";
import { MiscTabBar } from "./MiscTabBar";
import { LiveVerificationTab } from "../LiveVerification/LiveVerificationTab";
import { LIVE_VERIFICATION_ENABLED } from "../LiveVerification/config";

const isFormInitiatedStatus = (value?: string): boolean => {
  const normalized = String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ");
  return (
    normalized.includes("form") &&
    (normalized.includes("initiat") || normalized.includes("intitiat"))
  );
};

export function MiscSurveyWizard() {
  console.log("[MiscSurveyWizard] Component rendered");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { refNo } = useParams<{ refNo: string }>();
  const [searchParams] = useSearchParams();
  const inspectionGenId =
    searchParams.get("InspectionGenId") || searchParams.get("inspectionGenId");
  const sharedTab = searchParams.get("sharedTab");
  const requestedTab = searchParams.get("tab");
  const sharedNonMotorType =
    searchParams.get("nonMotorType") || searchParams.get("type");
  useEffect(() => {
    if (sharedNonMotorType) {
      dispatch(setNonMotorType(sharedNonMotorType.toLowerCase()));
    }
  }, [sharedNonMotorType, dispatch]);

  useEffect(() => {
    if (sharedNonMotorType) {
      dispatch(setNonMotorType(sharedNonMotorType.toLowerCase()));
    }
  }, [sharedNonMotorType, dispatch]);

  useEffect(() => {
    if (sharedTab !== "field-survey" && sharedTab !== "esr") {
      return;
    }

    console.log(
      "[MiscSurveyWizard] Engineering shared link detected:",
      sharedTab,
    );

    // Engineering uses the existing "liability" workflow internally.
    dispatch(setNonMotorType("liability"));

    if (sharedTab === "field-survey") {
      console.log(
        "[MiscSurveyWizard] Shared link ? opening Engineering Field Survey",
        "[MiscSurveyWizard] Shared link ? opening Engineering Field Survey",
      );
      setActiveTab("Field Survey");
    } else if (sharedTab === "esr") {
      console.log("[MiscSurveyWizard] Shared link ? opening Engineering ESR");
      console.log("[MiscSurveyWizard] Shared link ? opening Engineering ESR");
      setActiveTab("ESR");
    }
  }, [sharedTab, dispatch]);
  
  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
    }
  }, [requestedTab]);

  const [activeTab, setActiveTab] = useState(
    inspectionGenId ? "Assessment Details" : "Intimation",
  );
  const [caseType, setCaseType] = useState<"Pre-Inspection" | "Valuation">(
    "Pre-Inspection",
  );
  // Get survey ID from URL parameter or use default
  // Decode the URL-encoded reference number to handle special characters
  const surveyId = refNo ? decodeURIComponent(refNo) : "SM0012/ATLS/2025-26/44";

  // Get cattleIntimationGenId from query parameters
  const cattleIntimationGenId = searchParams.get("cattleIntimationGenId");
  //kishore change
  const tempRefGenId = searchParams.get("tempRefGenId");
  const readOnly = searchParams.get("readOnly") === "true";
  //kishore change

  console.log("[MiscSurveyWizard] Encoded Survey ID from URL:", refNo);
  console.log("[MiscSurveyWizard] Decoded Survey ID:", surveyId);
  console.log(
    "[MiscSurveyWizard] Cattle Intimation Gen ID from URL:",
    cattleIntimationGenId,
  );

  const surveyPath = `/misc/${encodeURIComponent(surveyId)}`;

  // Set the route on initial mount

  useEffect(() => {
    if (inspectionGenId) {
      setActiveTab("Assessment Details");
    }
  }, [inspectionGenId]);
  useEffect(() => {
    if (inspectionGenId) return;

    if (sharedTab === "field-survey") {
      console.log(
        "[MiscSurveyWizard] Shared link ? opening Engineering Field Survey",
      );
      setActiveTab("Field Survey");
    }

    if (sharedTab === "esr") {
      console.log("[MiscSurveyWizard] Shared link ? opening Engineering ESR");
      setActiveTab("ESR");
    }
  }, [sharedTab, inspectionGenId]);
  // Clear Redux state when navigating away from the entire workflow
  useEffect(() => {
    console.log("[MiscSurveyWizard] Component mounted");

    return () => {
      console.log(
        "[MiscSurveyWizard] Component unmounting - clearing cattle intimation details",
      );
      dispatch(clearCattleIntimationDetails());
    };
  }, [dispatch]);

  const hasCattleIntimationDetails = useSelector(
    (state: any) =>
      Boolean(
        state.miscIntimation.cattleIntimationDetails?.metaData
          ?.cattleIntimationGenId,
      ),
  );

  // A report-generation iframe mounts directly on the requested tab, so the
  // intimation details may not have been fetched in that app instance yet.
  useEffect(() => {
    if (!cattleIntimationGenId || hasCattleIntimationDetails) return;

    let cancelled = false;
    miscIntimationService
      .getCattleIntimationDetails({
        cattleIntimationGenId: Number(cattleIntimationGenId),
      })
      .then((response) => {
        if (!cancelled && response?.data) {
          dispatch(setCattleIntimationDetails(response.data));
        }
      })
      .catch((error) => {
        console.error(
          "[MiscSurveyWizard] Unable to hydrate cattle intimation details:",
          error,
        );
      });

    return () => {
      cancelled = true;
    };
  }, [cattleIntimationGenId, hasCattleIntimationDetails, dispatch]);


  // Fetch incident details from API on component mount and store in Redux
  // This ensures the data is available for all pages, not just when Incident Detail page is visited
  useEffect(() => {
    const fetchIncidentDetails = async () => {
      console.log(
        "[MiscSurveyWizard] ========== FETCH INCIDENT DETAILS STARTED ==========",
      );
      console.log(
        "[MiscSurveyWizard] Cattle Intimation Gen ID:",
        cattleIntimationGenId,
      );

      if (!cattleIntimationGenId) {
        console.log(
          "[MiscSurveyWizard] ?? No cattleIntimationGenId provided - skipping API call",
        );
        console.log(
          "[MiscSurveyWizard] Incident details will not be loaded into Redux",
        );
        return;
      }

      try {
        console.log(
          "[MiscSurveyWizard] Calling miscSurveyWizardService.getIncidentDetails()",
        );
        console.log(
          "[MiscSurveyWizard] Request cattleIntimationGenId:",
          cattleIntimationGenId,
        );

        // Parse cattleIntimationGenId to number for API call
        const cattleIntimationGenIdNumber = parseInt(cattleIntimationGenId, 10);
        console.log(
          "[MiscSurveyWizard] Parsed cattleIntimationGenId as number:",
          cattleIntimationGenIdNumber,
        );

        const response = await miscSurveyWizardService.getIncidentDetails({
          cattleIntimationGenId: cattleIntimationGenIdNumber,
        });

        console.log("[MiscSurveyWizard] GET API Response:", response);
        console.log("[MiscSurveyWizard] Response status:", response.httpStatus);

        if (response.httpStatus === "OK" && response.data) {
          console.log(
            "[MiscSurveyWizard] ? Incident details fetched successfully",
          );
          console.log("[MiscSurveyWizard] Data received:", response.data);

          const { additionalDetails, livestockCattleDetail } = response.data;

          // Check if we have saved data
          if (additionalDetails || livestockCattleDetail) {
            console.log(
              "[MiscSurveyWizard] Found saved incident details - storing in Redux",
            );

            // Helper function to convert ISO datetime to DD-MM-YYYY format
            const formatDateFromISO = (isoDate: string | undefined): string => {
              if (!isoDate || isoDate.trim() === "") return "";
              try {
                const date = new Date(isoDate);
                if (isNaN(date.getTime())) return "";
                const day = String(date.getDate()).padStart(2, "0");
                const month = String(date.getMonth() + 1).padStart(2, "0");
                const year = date.getFullYear();
                return `${day}-${month}-${year}`;
              } catch (error) {
                console.error(
                  "[MiscSurveyWizard] Error formatting date:",
                  error,
                );
                return "";
              }
            };

            // Populate form data object
            const populatedFormData: any = {};

            // Populate Additional Details
            if (additionalDetails) {
              console.log(
                "[MiscSurveyWizard] Populating additionalDetails fields",
              );
              populatedFormData.financeBank =
                additionalDetails.financeBank || "";
              populatedFormData.policyType = additionalDetails.policyType || "";
              populatedFormData.subjectMatter =
                additionalDetails.subjectMatter || "";
              populatedFormData.endorsement =
                additionalDetails.endorsement || "";
              populatedFormData.totalSumInsured =
                additionalDetails.totalSumInsured || "";
              populatedFormData.relevantSumInsured =
                additionalDetails.relevantSumInsured || "";
              populatedFormData.lossRevealedDate = formatDateFromISO(
                additionalDetails.lossRevealedDate,
              );
              populatedFormData.personAtLoss =
                additionalDetails.personAtLoss || "";
              populatedFormData.witnessAtLoss =
                additionalDetails.witnessAtLoss || "";
              populatedFormData.surveyLocation =
                additionalDetails.surveyLocation || "";
              populatedFormData.representativeAtSurvey =
                additionalDetails.representativeAtSurvey || "";
              populatedFormData.firStatus = additionalDetails.firStatus || "";
              populatedFormData.otherAuthority =
                additionalDetails.otherAuthority || "";
              populatedFormData.purposeOfLivestock =
                additionalDetails.purposeOfLivestock || "";
              populatedFormData.numberOfLivestock =
                additionalDetails.numberOfLivestock || "";

              console.log("[MiscSurveyWizard] Additional details populated:", {
                financeBank: populatedFormData.financeBank,
                policyType: populatedFormData.policyType,
                lossRevealedDate: populatedFormData.lossRevealedDate,
              });
            }

            // Populate Livestock/Cattle Details
            if (livestockCattleDetail) {
              console.log(
                "[MiscSurveyWizard] Populating livestockCattleDetail fields",
              );
              populatedFormData.healthCertificateDate =
                livestockCattleDetail.healthCertificateDate || "";
              populatedFormData.healthCertificateNo =
                livestockCattleDetail.healthCertificateNo || "";
              populatedFormData.valueInHealthCertificate =
                livestockCattleDetail.valueInHealthCertificate || "";
              populatedFormData.treatmentByDoctor =
                livestockCattleDetail.treatmentByDoctor || "";
              populatedFormData.doctorName =
                livestockCattleDetail.doctorName || "";
              console.log(
                "[MiscSurveyWizard] Doctor Name from API:",
                livestockCattleDetail.doctorName,
              );
              populatedFormData.diseaseStartOn =
                livestockCattleDetail.diseaseStartOn || "";
              populatedFormData.treatmentDetails =
                livestockCattleDetail.treatmentDetails || "";
              populatedFormData.postMortemHeldBy =
                livestockCattleDetail.postMortemHeldBy || "";
              populatedFormData.postMortemDoctorName =
                livestockCattleDetail.postMortemDoctorName || "";
              console.log(
                "[MiscSurveyWizard] Post-Mortem Doctor Name from API:",
                livestockCattleDetail.postMortemDoctorName,
              );
              populatedFormData.dateTimeDeath =
                livestockCattleDetail.dateTimeDeath || "";
              populatedFormData.postMortemHeld =
                livestockCattleDetail.postMortemHeld || "";
              populatedFormData.identificationTagNo =
                livestockCattleDetail.identificationTagNo || "";
              populatedFormData.identificationTagIntact =
                livestockCattleDetail.identificationTagIntact || "";
              populatedFormData.breed = livestockCattleDetail.breed || "";
              populatedFormData.age = livestockCattleDetail.age || "";
              populatedFormData.colour = livestockCattleDetail.colour || "";
              populatedFormData.horns = livestockCattleDetail.horns || "";
              populatedFormData.marks = livestockCattleDetail.marks || "";
              populatedFormData.condition =
                livestockCattleDetail.condition || "";
              populatedFormData.milkAtStart =
                livestockCattleDetail.maltster || ""; // maltster maps to milkAtStart
              populatedFormData.milk2MonthBefore =
                livestockCattleDetail.milk2MonthBefore || "";
              populatedFormData.milkAtDeath =
                livestockCattleDetail.milkAtDeath || "";
              populatedFormData.valuationByDoctor =
                livestockCattleDetail.valuationByDoctor || "";
              populatedFormData.marketValueAtLoss =
                livestockCattleDetail.marketValueAtLoss || "";
              populatedFormData.disposalMethod =
                livestockCattleDetail.disposalMethod || "";
              populatedFormData.causeOfLossByDoctor =
                livestockCattleDetail.causeOfLossByDoctor || "";

              console.log("[MiscSurveyWizard] Livestock details populated:", {
                healthCertificateDate: populatedFormData.healthCertificateDate,
                breed: populatedFormData.breed,
                age: populatedFormData.age,
              });
            }

            // ? UPDATE REDUX STATE WITH FETCHED DATA
            console.log(
              "[MiscSurveyWizard] Dispatching fetched data to Redux store",
            );
            dispatch(updateReduxFormData(populatedFormData));
            console.log(
              "[MiscSurveyWizard] ? Redux state updated with GET API data",
            );
            console.log(
              "[MiscSurveyWizard] Incident details are now available for all pages",
            );

            toast.success("Incident details loaded successfully", {
              duration: 2000,
            });
          } else {
            console.log(
              "[MiscSurveyWizard] No saved data found in API response",
            );
            console.log(
              "[MiscSurveyWizard] additionalDetails:",
              additionalDetails,
            );
            console.log(
              "[MiscSurveyWizard] livestockCattleDetail:",
              livestockCattleDetail,
            );
          }
        } else {
          console.log(
            "[MiscSurveyWizard] ?? API returned non-OK status or no data",
          );
        }
      } catch (error) {
        console.error(
          "[MiscSurveyWizard] ? Error fetching incident details:",
          error,
        );
        toast.error("Error loading incident details", { duration: 3000 });
      }

      console.log(
        "[MiscSurveyWizard] ========== FETCH INCIDENT DETAILS COMPLETED ==========",
      );
    };

    // Only fetch on mount
    fetchIncidentDetails();
  }, [cattleIntimationGenId, dispatch]);

  // Fetch cattle coordinates and save surveyDatePhotoTaken to Redux
  useEffect(() => {
    const fetchCattleCoordinates = async () => {
      console.log(
        "[MiscSurveyWizard] ========== FETCH CATTLE COORDINATES STARTED ==========",
      );
      console.log(
        "[MiscSurveyWizard] Cattle Intimation Gen ID:",
        cattleIntimationGenId,
      );

      if (!cattleIntimationGenId) {
        console.log(
          "[MiscSurveyWizard] ?? No cattleIntimationGenId provided - skipping cattle coordinates API call",
        );
        return;
      }

      try {
        console.log(
          "[MiscSurveyWizard] Calling miscPhotoWizardService.getCattleCoordinates()",
        );
        console.log(
          "[MiscSurveyWizard] Request cattleIntimationGenId:",
          cattleIntimationGenId,
        );

        const response = await miscPhotoWizardService.getCattleCoordinates({
          cattleIntimationGenId: cattleIntimationGenId,
        });

        console.log(
          "[MiscSurveyWizard] GET Cattle Coordinates API Response:",
          response,
        );
        console.log("[MiscSurveyWizard] Response status:", response.httpStatus);

        if (
          response.httpStatus === "OK" &&
          response.data &&
          response.data.coordinates
        ) {
          console.log(
            "[MiscSurveyWizard] ? Cattle coordinates fetched successfully",
          );
          console.log(
            "[MiscSurveyWizard] Coordinates data:",
            response.data.coordinates,
          );
          console.log(
            "[MiscSurveyWizard] Total coordinates found:",
            response.data.coordinates.length,
          );

          // Get the first coordinate (or any coordinate) to extract the createdDtm date
          if (response.data.coordinates.length > 0) {
            const firstCoordinate = response.data.coordinates[0];
            console.log(
              "[MiscSurveyWizard] First coordinate:",
              firstCoordinate,
            );

            if (firstCoordinate.createdDtm) {
              console.log(
                "[MiscSurveyWizard] Found createdDtm:",
                firstCoordinate.createdDtm,
              );

              // Save to Redux state
              dispatch(setSurveyDatePhotoTaken(firstCoordinate.createdDtm));
              console.log(
                "[MiscSurveyWizard] ? Survey date photo taken saved to Redux:",
                firstCoordinate.createdDtm,
              );
            } else {
              console.log(
                "[MiscSurveyWizard] ?? No createdDtm found in first coordinate",
              );
            }

            // Save the survey address to Redux state
            if (firstCoordinate.address) {
              console.log(
                "[MiscSurveyWizard] Found address:",
                firstCoordinate.address,
              );

              // Save to Redux state
              dispatch(setPhotoTakenSurveyAddress(firstCoordinate.address));
              console.log(
                "[MiscSurveyWizard] ? Survey address saved to Redux:",
                firstCoordinate.address,
              );
            } else {
              console.log(
                "[MiscSurveyWizard] ?? No address found in first coordinate",
              );
            }
          } else {
            console.log(
              "[MiscSurveyWizard] ?? No coordinates found in response",
            );
          }
        } else {
          console.log(
            "[MiscSurveyWizard] ?? API returned non-OK status or no coordinates data",
          );
        }
      } catch (error) {
        console.error(
          "[MiscSurveyWizard] ? Error fetching cattle coordinates:",
          error,
        );
        // Don't show error toast as coordinates might not exist for all cases
      }

      console.log(
        "[MiscSurveyWizard] ========== FETCH CATTLE COORDINATES COMPLETED ==========",
      );
    };

    // Only fetch on mount
    fetchCattleCoordinates();
  }, [cattleIntimationGenId, dispatch]);

  const handleTabChange = (tabName: string) => {
    console.log("[MiscSurveyWizard] Tab changed to:", tabName);
    // TODO: Database Integration - Save last visited tab for user session
    setActiveTab(tabName);
  };

  const reduxNonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType,
  );

  const nonMotorType = sharedNonMotorType?.toLowerCase() || reduxNonMotorType?.toLowerCase();
  const companyRegistration = useSelector(
    (state: any) => state.companyRegistration,
  );
  const selectedCase = useSelector(
    (state: any) => state.selectedCase?.selectedCase,
  );
  const selectedCaseStatus =
    selectedCase?.currentStatusDes || selectedCase?.status || "";
  const photoUploadBypassed =
  searchParams.get("photoUploadBypassed") === "true";

const dashboardType = String(
  selectedCase?.dashboardType || ""
).toLowerCase();

const showPhotoPendingGuide =
 
    nonMotorType !== "fire" && isFormInitiatedStatus(selectedCaseStatus) &&
  !(nonMotorType?.toLowerCase() === "cattle" && photoUploadBypassed);
  nonMotorType !== "fire" &&
  isFormInitiatedStatus(selectedCaseStatus) &&
  !(
    (nonMotorType?.toLowerCase() === "cattle" &&
      photoUploadBypassed) ||
    ((dashboardType === "marine" ||
      dashboardType === "engineering") &&
      photoUploadBypassed)
  );

  const tabs = inspectionGenId
    ? [
        {
          name: "Assessment Details",
          visited: true,
          active: activeTab === "Assessment Details",
          completed: false,
        },
        ...(LIVE_VERIFICATION_ENABLED
          ? [
              {
                name: "Live Verification",
                visited: true,
                active: activeTab === "Live Verification",
                completed: false,
              },
            ]
          : []),
        {
          name: "Analysis & Inspection",
          visited: true,
          active: activeTab === "Analysis & Inspection",
          completed: false,
        },
        {
          name: "Valuation",
          visited: true,
          active: activeTab === "Valuation",
          completed: false,
        },
      ]
    : [
        {
          name: "Intimation",
          visited: true,
          active: activeTab === "Intimation",
          completed: false,
        },
        ...(LIVE_VERIFICATION_ENABLED
          ? [
              {
                name: "Live Verification",
                visited: true,
                active: activeTab === "Live Verification",
                completed: false,
              },
            ]
          : []),
        ...(nonMotorType?.toLowerCase() !== "liability" &&
        nonMotorType?.toLowerCase() !== "engineering" &&
        nonMotorType?.toLowerCase() !== "fire"
          ? [
              {
                name: "Incident detail",
                visited: true,
                active: activeTab === "Incident detail",
                completed: true,
              },
            ]
          : []),
        //{ name: 'Incident detail', visited: true, active: activeTab === 'Incident detail', completed: true }, // Example: completed
        /* ...(nonMotorType?.toLowerCase() === 'marine'
      ? [{ name: 'Analysis & Inspection', visited: true, active: activeTab === 'Analysis & Inspection', completed: true }] : []), */
        //kishore change
        ...(nonMotorType?.toLowerCase() === "liability" ||
        nonMotorType?.toLowerCase() === "engineering"
          ? [
              {
                name: "Field Survey",
                visited: true,
                active: activeTab === "Field Survey",
                completed: true,
              },
            ]
          : []),
        ...(nonMotorType?.toLowerCase() === "fire"
          ? [
              {
                name: "Field Survey",
                visited: true,
                active: activeTab === "Field Survey",
                completed: true,
              },
              {
                name: "FSR",
                visited: true,
                active: activeTab === "FSR",
                completed: false,
              },
            ]
          : []),
        ...(nonMotorType?.toLowerCase() === "liability" ||
        nonMotorType?.toLowerCase() === "engineering"
          ? [
              {
                name: "ESR",
                visited: true,
                active: activeTab === "ESR",
                completed: true,
              },
            ]
          : []),
        ...(nonMotorType?.toLowerCase() === "marine"
          ? [
              {
                name: "JIR",
                visited: true,
                active: activeTab === "JIR",
                completed: true,
              },
            ]
          : []),
        //kishore change
        {
          name: "Preliminary Stage",
          visited: true,
          active: activeTab === "Preliminary Stage",
          completed: false,
        },
        //kishore change start 17-12-2026
        ...(nonMotorType?.toLowerCase() === "fire"
          ? [
              {
                name: "Schedule",
                visited: true,
                active: activeTab === "Schedule",
                completed: false,
              },
            ]
          : []),
          //kishore change end 17-12-2026
        // { name: 'General Details', visited: true, active: activeTab === 'General Details', completed: false },
        // { name: 'Procedure', visited: true, active: activeTab === 'Procedure', completed: true }, // Example: completed
        // { name: 'Assessment', visited: true, active: activeTab === 'Assessment', completed: false },
        ...(nonMotorType === "cattle" ||
        nonMotorType === "marine" ||
        nonMotorType === "liability" ||
        nonMotorType === "fire"
          ? [
              {
                name: "Assessment",
                visited: true,
                active: activeTab === "Assessment",
                completed: false,
              },
            ]
          : []),
        // { name: 'Conclusion', visited: true, active: activeTab === 'Conclusion', completed: false },
        ...(nonMotorType === "cattle" ||
        nonMotorType === "marine" ||
        nonMotorType === "liability" ||
        nonMotorType === "fire"
          ? [
              {
                name: "Conclusion",
                visited: true,
                active: activeTab === "Conclusion",
                completed: false,
              },
            ]
          : []),
        ...(nonMotorType === "cattle"
          ? [
              {
                name: "Schedule",
                visited: true,
                active: activeTab === "Schedule",
                completed: false,
              },
            ]
          : []),
        // ...(nonMotorType === 'cattle'
        //   ? [{ name: 'Annexure', visited: true, active: activeTab === 'Annexure', completed: false }]
        //   : []),
        // { name: 'Schedule', visited: true, active: activeTab === 'Schedule', completed: false },
        {
          name: "Annexure",
          visited: true,
          active: activeTab === "Annexure",
          completed: false,
        },
        {
          name: "Report Generation",
          visited: true,
          active: activeTab === "Report Generation",
          completed: false,
        },
      ];

  // useEffect(() => {
  //   if (nonMotorType !== "cattle" && activeTab === "Conclusion") {
  //     setActiveTab("Intimation");
  //   }
  // }, [nonMotorType, activeTab]);
  console.log("[MiscSurveyWizard] FINAL TAB STATE:", {
    activeTab,
    nonMotorType,
    sharedTab,
    sharedNonMotorType,
  });
  console.log(
    "[MiscSurveyWizard] TABS BEING PASSED TO MISC TAB BAR:",
    tabs.map((tab) => ({
      name: tab.name,
      active: tab.active,
      completed: tab.completed,
    })),
  );

  return (
    <div className="min-h-screen bg-slate-100 transition-colors duration-200 print:bg-white print:min-h-0">
      {readOnly && (
        <div
          className="bg-amber-100 text-amber-700
        border-b
        px-4
        py-2
        font-semibold"
        >
          Viewing Temporary Reference Editing Disabled
        </div>
      )}

      <MiscTabBar
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        inspectionGenId={inspectionGenId}
        caseType={caseType}
      />

      {/* pt-[152px] = Header (56px) + Orange Bar (48px) + Yellow Bar (48px) = 152px */}
      <main className="pt-[152px] px-2 sm:px-4 pb-4 print:p-0 print:m-0 print:pt-0">
        {showPhotoPendingGuide && (
          <div className="mb-3 flex flex-col gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <div className="font-semibold">
                  Photo / document upload is pending
                </div>
                <div>
                  This case is at <strong>Form Initiated</strong> stage. Please
                  complete the photo survey and upload the required documents
                  first. The Incident Detail and the remaining tabs will open
                  for data entry after this step is completed.
                </div>
              </div>
            </div>
            <button
              type="button"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-orange-600 px-3 py-2 font-semibold text-black hover:bg-orange-700"
              onClick={() => {
                const refNo = selectedCase?.referenceNo || surveyId;
                const photoUrl = `/misc/photo-wizard/${encodeURIComponent(refNo)}?cattleIntimationGenId=${cattleIntimationGenId ?? ""}&assetDetail=${encodeURIComponent(selectedCase?.assetDetail || "")}`;
                navigate(photoUrl);
              }}
            >
              <Camera className="h-4 w-4" />
              Open Photo Upload
            </button>
          </div>
        )}

        <div className="w-full h-[calc(100vh-168px)] bg-white rounded-lg shadow-md transition-colors duration-200 overflow-y-auto overflow-x-hidden print:h-auto print:overflow-visible print:shadow-none print:rounded-none">
          {/* Render active tab content */}
          {activeTab === "Assessment Details" ? (
            <InspectionView caseType={caseType} setCaseType={setCaseType} />
          ) : activeTab === "Intimation" ? (
            nonMotorType === "marine" ? (
              <MarineIntimation />
            ) : nonMotorType === "liability" ? (
              <EngineeringIntimation />
            ): nonMotorType === "fire" ? (
              <FireIntimation />
            ) : (
              <IntimationMisc />
            )
          ) : activeTab === "Incident detail" ? (
            nonMotorType === "marine" ? (
              <IncidentDetailMarine
                cattleIntimationGenId={
                  cattleIntimationGenId
                    ? parseInt(cattleIntimationGenId, 10)
                    : undefined
                }
                readOnly={readOnly}
              />
            ) : (
              <IncidentDetailNew
                referenceNo={surveyId}
                cattleIntimationGenId={
                  cattleIntimationGenId
                    ? parseInt(cattleIntimationGenId, 10)
                    : undefined
                }
                readOnly={!!tempRefGenId && readOnly}
              />
            )
          ) : activeTab === "Analysis & Inspection" ? (
            inspectionGenId ? (
              <MasterInspectionReport
                inspectionGenId={parseInt(inspectionGenId, 10)}
                referenceNo={surveyId}
                cattleIntimationGenId={undefined}
              />
            ) : (
              <MasterInspectionReport
                referenceNo={surveyId}
                cattleIntimationGenId={
                  cattleIntimationGenId
                    ? parseInt(cattleIntimationGenId, 10)
                    : undefined
                }
              />
            )
          ) : activeTab === "Field Survey" ? (
            nonMotorType?.toLowerCase() === "fire" ? (
              <div className="w-full flex-1 overflow-y-auto min-h-0 relative">
                <FireFieldSurveyPage
                  intimationGenId={
                    cattleIntimationGenId
                      ? parseInt(cattleIntimationGenId, 10)
                      : undefined
                  }
                  referenceNo={surveyId}
                  readOnly={readOnly}
                />
              </div>
            ) : (
              <div className="w-full flex-1 bg-slate-100 overflow-y-auto min-h-0 relative">
                <div className="w-full max-w-[1600px] mx-auto px-4 py-4">
                  <EngineeringFieldSurvey
                    cattleIntimationGenId={
                      cattleIntimationGenId
                        ? parseInt(cattleIntimationGenId, 10)
                        : 0
                    }
                    referenceNo={surveyId}
                    readOnly={readOnly}
                  />
                </div>
              </div>
            )
          ) : activeTab === "FSR" ? (
            nonMotorType?.toLowerCase() === "fire" ? (
              <div className="w-full h-full bg-slate-200 overflow-auto">
                <FireFsr
                  intimationGenId={
                    cattleIntimationGenId
                      ? parseInt(cattleIntimationGenId, 10)
                      : undefined
                  }
                  referenceNo={surveyId}
                  readOnly={readOnly}
                />
              </div>
            ) : (
              <div className="w-full h-full bg-slate-200 flex justify-center overflow-auto">
                <div className="py-5" style={{ width: "1100px" }}>
                  <FireFsr
                    intimationGenId={
                      cattleIntimationGenId
                        ? parseInt(cattleIntimationGenId, 10)
                        : undefined
                    }
                    referenceNo={surveyId}
                    readOnly={readOnly}
                  />
                </div>
              </div>
            )
          ) : activeTab === "JIR" ? (
            <div className="w-full h-full bg-slate-200 flex justify-center overflow-auto">
              <div
                className="py-5"
                style={{
                  width: "1400px",
                }}
              >
                <MarineJir
                  cattleIntimationGenId={
                    cattleIntimationGenId
                      ? parseInt(cattleIntimationGenId, 10)
                      : 0
                  }
                  referenceNo={surveyId}
                  readOnly={readOnly}
                />
              </div>
            </div>
          ) : activeTab === "ESR" ? (
            /* ?? Render EngineeringEsr in full-width landscape container */
            <div className="w-full h-full bg-slate-200 flex justify-center overflow-auto">
              <div
                className="py-5"
                style={{
                  width: "1100px",
                }}
              >
                <EngineeringEsr
                  cattleIntimationGenId={
                    cattleIntimationGenId
                      ? parseInt(cattleIntimationGenId, 10)
                      : 0
                  }
                  referenceNo={surveyId}
                  readOnly={readOnly}
                />
              </div>
            </div>
          ) : activeTab === "Preliminary Stage" ? (
            <PreliminaryStage surveyId={surveyId} readOnly={readOnly} />
          ) : activeTab === "Live Verification" ? (
            <LiveVerificationTab
              cattleIntimationGenId={
                inspectionGenId
                  ? parseInt(inspectionGenId, 10)
                  : cattleIntimationGenId
                    ? parseInt(cattleIntimationGenId, 10)
                    : undefined
              }
              referenceNo={surveyId}
              readOnly={readOnly}
              claimType={
                inspectionGenId
                  ? "INSPECTION"
                  : nonMotorType
                    ? nonMotorType.toUpperCase()
                    : "CATTLE"
              }
            />
          ) : activeTab === "Assessment" ? (
            nonMotorType?.toLowerCase() === "marine" ? (
              <MarineAssessment
                cattleIntimationGenId={
                  cattleIntimationGenId
                    ? parseInt(cattleIntimationGenId, 10)
                    : undefined
                }
                readOnly={readOnly}
              />
            ) : nonMotorType?.toLowerCase() === "engineering" ||
              nonMotorType?.toLowerCase() === "liability" ||
              nonMotorType?.toLowerCase() === "fire" ? (
              /* ?? Engineering / Liability / Fire Assessment Canvas */
              <div className="w-full h-full bg-slate-200 flex flex-col items-center overflow-auto">
                <div
                  className="py-5 mx-auto flex justify-center"
                  style={{
                    width: "100%",
                    maxWidth: "1400px",
                  }}
                >
                  <Assessment
                    cattleIntimationGenId={
                      cattleIntimationGenId
                        ? parseInt(cattleIntimationGenId, 10)
                        : 0
                    }
                    referenceNo={surveyId}
                    readOnly={readOnly}
                    module={
                      nonMotorType?.toLowerCase() === "fire"
                        ? "fire"
                        : "engineering"
                    }
                  />
                </div>
              </div>
            ) : (
              /* Cattle / Default Assessment */
              <AssessmentNew />
            )
          ) : activeTab === "Valuation" ? (
            <InspectionValuation surveyId={surveyId} />
          ) : //  : activeTab === 'Conclusion' ? (
          //   nonMotorType === 'cattle' ? <Conclusion /> : null
          // )
          activeTab === "Conclusion" ? (
            nonMotorType === "marine" ? (
              <MarineConclusion readOnly={readOnly} />
            ) : nonMotorType?.toLowerCase() === "liability" ||
              nonMotorType?.toLowerCase() === "fire" ? (
              <EngineeringConclusion
                referenceNo={surveyId}
                cattleIntimationGenId={
                  cattleIntimationGenId
                    ? parseInt(cattleIntimationGenId, 10)
                    : undefined
                }
                readOnly={readOnly}
                companyName={companyRegistration?.fullName || ""}
                signatureSla={companyRegistration?.licenseNumber || ""}
                module={
                  nonMotorType?.toLowerCase() === "fire"
                    ? "fire"
                    : "engineering"
                }
              />
            ) : (
              <Conclusion />
            )
         ) : activeTab === "Schedule" ? (
  nonMotorType === "cattle" || nonMotorType?.toLowerCase() === "fire" ? (
    <ScheduleNew readOnly={readOnly} />
  ) : null
) : // : activeTab === 'Annexure' ? (
          //   nonMotorType === 'cattle' ? <Annexure /> : null
          // )
          //  : activeTab === 'Schedule' ? (
          //   <ScheduleNew />
          activeTab === "Annexure" ? (
            <Annexure />
          ) : activeTab === "Report Generation" ? (
            <ReportGeneration />
          ) : (
            /* Placeholder for other tabs */
            <div className="w-full h-full bg-gradient-to-br from-slate-50/50 to-white rounded-lg flex items-center justify-center print:hidden">
              <div className="text-center text-gray-400">
                <div className="text-lg font-medium mb-2">{activeTab}</div>
                <div className="text-sm">Content will be loaded here</div>
                <div className="mt-4 text-xs text-gray-500">
                  Database integration pending
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

