import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { MiscTabBar } from './MiscTabBar';
import { IntimationMisc } from './IntimationMisc';
import { IncidentDetailNew } from './IncidentDetailNew';
import { PreliminaryStage } from './PreliminaryStage';
import { AssessmentNew } from './AssessmentNew';
import { Conclusion } from './Conclusion';
import { ScheduleNew } from './ScheduleNew';
import { useAppDispatch } from '../../store/hooks';
import { clearCattleIntimationDetails } from '../../store/slices/miscIntimationSlice';
import { updateFormData as updateReduxFormData } from '../../store/slices/incidentDetailSlice';
import { miscSurveyWizardService } from '../services/misc-survey-wizard-service';
import { miscPhotoWizardService } from '../services/misc-photo-wizard-service';
import { setSurveyDatePhotoTaken } from '../../store/slices/surveyDatePhotoTakenSlice';
import { setPhotoTakenSurveyAddress } from '../../store/slices/photoTakenSurveyAddressSlice';
import { IncidentDetailMarine } from './IncidentDetailMarine';
import MarineJir from "./MarineJir";
import MarineInspectionReport from './MasterInspectionReport';
import { toast } from 'sonner@2.0.3';
import Annexure from './Annexure';
import ReportGeneration from './ReportGeneration';
import { useSelector } from 'react-redux';
import { MarineIntimation } from './MarineIntimation';
import { MarineAssessment } from './MarineAssessment';
import { MarineConclusion } from './MarineConclusion';
import InspectionView from '../Pages/InspectionView';
import MasterInspectionReport from './MasterInspectionReport';
import { InspectionValuation } from '../Pages/InspectionValuation';

import { EngineeringIntimation } from './EngineeringIntimation';
export function MiscSurveyWizard() {
  console.log('[MiscSurveyWizard] Component rendered');
  const dispatch = useAppDispatch();
  const { refNo } = useParams<{ refNo: string }>();
  const [searchParams] = useSearchParams();
  const inspectionGenId = searchParams.get('InspectionGenId') || searchParams.get('inspectionGenId');
  const [activeTab, setActiveTab] = useState(
  inspectionGenId ? "Assessment Details" : "Intimation"
);
  // Get survey ID from URL parameter or use default
  // Decode the URL-encoded reference number to handle special characters
  const surveyId = refNo ? decodeURIComponent(refNo) : 'SM0012/ATLS/2025-26/44';

  // Get cattleIntimationGenId from query parameters
  const cattleIntimationGenId = searchParams.get('cattleIntimationGenId');
  //kishore change
  const tempRefGenId = searchParams.get("tempRefGenId");
  const readOnly = searchParams.get("readOnly") === "true";
  //kishore change
  
  console.log('[MiscSurveyWizard] Encoded Survey ID from URL:', refNo);
  console.log('[MiscSurveyWizard] Decoded Survey ID:', surveyId);
  console.log('[MiscSurveyWizard] Cattle Intimation Gen ID from URL:', cattleIntimationGenId);

  const surveyPath = `/misc/${encodeURIComponent(surveyId)}`;
  
  // Set the route on initial mount
  useEffect(() => {
    if (inspectionGenId) return;
    console.log('[MiscSurveyWizard] Setting up route:', surveyPath);
    console.log('[MiscSurveyWizard] Current pathname:', window.location.pathname);
    // Set the URL to the survey path without changing it on tab switches
    if (window.location.pathname !== surveyPath) {
      window.history.replaceState({}, '', surveyPath);
    }
  }, [surveyPath, inspectionGenId]);

  useEffect(() => {
  if (inspectionGenId) {
    setActiveTab("Assessment Details");
  }
}, [inspectionGenId]);
  // Clear Redux state when navigating away from the entire workflow
  useEffect(() => {
    console.log('[MiscSurveyWizard] Component mounted');

    return () => {
      console.log('[MiscSurveyWizard] Component unmounting - clearing misc intimation Redux state');
      dispatch(clearCattleIntimationDetails());
    };
  }, [dispatch]);

  // Fetch incident details from API on component mount and store in Redux
  // This ensures the data is available for all pages, not just when Incident Detail page is visited
  useEffect(() => {
    const fetchIncidentDetails = async () => {
      console.log('[MiscSurveyWizard] ========== FETCH INCIDENT DETAILS STARTED ==========');
      console.log('[MiscSurveyWizard] Cattle Intimation Gen ID:', cattleIntimationGenId);

      if (!cattleIntimationGenId) {
        console.log('[MiscSurveyWizard] ⚠️ No cattleIntimationGenId provided - skipping API call');
        console.log('[MiscSurveyWizard] Incident details will not be loaded into Redux');
        return;
      }

      try {
        console.log('[MiscSurveyWizard] Calling miscSurveyWizardService.getIncidentDetails()');
        console.log('[MiscSurveyWizard] Request cattleIntimationGenId:', cattleIntimationGenId);

        // Parse cattleIntimationGenId to number for API call
        const cattleIntimationGenIdNumber = parseInt(cattleIntimationGenId, 10);
        console.log('[MiscSurveyWizard] Parsed cattleIntimationGenId as number:', cattleIntimationGenIdNumber);

        const response = await miscSurveyWizardService.getIncidentDetails({
          cattleIntimationGenId: cattleIntimationGenIdNumber
        });

        console.log('[MiscSurveyWizard] GET API Response:', response);
        console.log('[MiscSurveyWizard] Response status:', response.httpStatus);

        if (response.httpStatus === 'OK' && response.data) {
          console.log('[MiscSurveyWizard] ✅ Incident details fetched successfully');
          console.log('[MiscSurveyWizard] Data received:', response.data);

          const { additionalDetails, livestockCattleDetail } = response.data;

          // Check if we have saved data
          if (additionalDetails || livestockCattleDetail) {
            console.log('[MiscSurveyWizard] Found saved incident details - storing in Redux');

            // Helper function to convert ISO datetime to DD-MM-YYYY format
            const formatDateFromISO = (isoDate: string | undefined): string => {
              if (!isoDate || isoDate.trim() === '') return '';
              try {
                const date = new Date(isoDate);
                if (isNaN(date.getTime())) return '';
                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                return `${day}-${month}-${year}`;
              } catch (error) {
                console.error('[MiscSurveyWizard] Error formatting date:', error);
                return '';
              }
            };

            // Populate form data object
            const populatedFormData: any = {};

            // Populate Additional Details
            if (additionalDetails) {
              console.log('[MiscSurveyWizard] Populating additionalDetails fields');
              populatedFormData.financeBank = additionalDetails.financeBank || '';
              populatedFormData.policyType = additionalDetails.policyType || '';
              populatedFormData.subjectMatter = additionalDetails.subjectMatter || '';
              populatedFormData.endorsement = additionalDetails.endorsement || '';
              populatedFormData.totalSumInsured = additionalDetails.totalSumInsured || '';
              populatedFormData.relevantSumInsured = additionalDetails.relevantSumInsured || '';
              populatedFormData.lossRevealedDate = formatDateFromISO(additionalDetails.lossRevealedDate);
              populatedFormData.personAtLoss = additionalDetails.personAtLoss || '';
              populatedFormData.witnessAtLoss = additionalDetails.witnessAtLoss || '';
              populatedFormData.surveyLocation = additionalDetails.surveyLocation || '';
              populatedFormData.representativeAtSurvey = additionalDetails.representativeAtSurvey || '';
              populatedFormData.firStatus = additionalDetails.firStatus || '';
              populatedFormData.otherAuthority = additionalDetails.otherAuthority || '';
              populatedFormData.purposeOfLivestock = additionalDetails.purposeOfLivestock || '';
              populatedFormData.numberOfLivestock = additionalDetails.numberOfLivestock || '';

              console.log('[MiscSurveyWizard] Additional details populated:', {
                financeBank: populatedFormData.financeBank,
                policyType: populatedFormData.policyType,
                lossRevealedDate: populatedFormData.lossRevealedDate,
              });
            }

            // Populate Livestock/Cattle Details
            if (livestockCattleDetail) {
              console.log('[MiscSurveyWizard] Populating livestockCattleDetail fields');
              populatedFormData.healthCertificateDate = livestockCattleDetail.healthCertificateDate || '';
              populatedFormData.healthCertificateNo = livestockCattleDetail.healthCertificateNo || '';
              populatedFormData.valueInHealthCertificate = livestockCattleDetail.valueInHealthCertificate || '';
              populatedFormData.treatmentByDoctor = livestockCattleDetail.treatmentByDoctor || '';
              populatedFormData.doctorName = livestockCattleDetail.doctorName || '';
              console.log('[MiscSurveyWizard] Doctor Name from API:', livestockCattleDetail.doctorName);
              populatedFormData.diseaseStartOn = livestockCattleDetail.diseaseStartOn || '';
              populatedFormData.treatmentDetails = livestockCattleDetail.treatmentDetails || '';
              populatedFormData.postMortemHeldBy = livestockCattleDetail.postMortemHeldBy || '';
              populatedFormData.postMortemDoctorName = livestockCattleDetail.postMortemDoctorName || '';
              console.log('[MiscSurveyWizard] Post-Mortem Doctor Name from API:', livestockCattleDetail.postMortemDoctorName);
              populatedFormData.dateTimeDeath = livestockCattleDetail.dateTimeDeath || '';
              populatedFormData.postMortemHeld = livestockCattleDetail.postMortemHeld || '';
              populatedFormData.identificationTagNo = livestockCattleDetail.identificationTagNo || '';
              populatedFormData.identificationTagIntact = livestockCattleDetail.identificationTagIntact || '';
              populatedFormData.breed = livestockCattleDetail.breed || '';
              populatedFormData.age = livestockCattleDetail.age || '';
              populatedFormData.colour = livestockCattleDetail.colour || '';
              populatedFormData.horns = livestockCattleDetail.horns || '';
              populatedFormData.marks = livestockCattleDetail.marks || '';
              populatedFormData.condition = livestockCattleDetail.condition || '';
              populatedFormData.milkAtStart = livestockCattleDetail.maltster || ''; // maltster maps to milkAtStart
              populatedFormData.milk2MonthBefore = livestockCattleDetail.milk2MonthBefore || '';
              populatedFormData.milkAtDeath = livestockCattleDetail.milkAtDeath || '';
              populatedFormData.valuationByDoctor = livestockCattleDetail.valuationByDoctor || '';
              populatedFormData.marketValueAtLoss = livestockCattleDetail.marketValueAtLoss || '';
              populatedFormData.disposalMethod = livestockCattleDetail.disposalMethod || '';
              populatedFormData.causeOfLossByDoctor = livestockCattleDetail.causeOfLossByDoctor || '';

              console.log('[MiscSurveyWizard] Livestock details populated:', {
                healthCertificateDate: populatedFormData.healthCertificateDate,
                breed: populatedFormData.breed,
                age: populatedFormData.age,
              });
            }

            // ✅ UPDATE REDUX STATE WITH FETCHED DATA
            console.log('[MiscSurveyWizard] Dispatching fetched data to Redux store');
            dispatch(updateReduxFormData(populatedFormData));
            console.log('[MiscSurveyWizard] ✅ Redux state updated with GET API data');
            console.log('[MiscSurveyWizard] Incident details are now available for all pages');

            toast.success('Incident details loaded successfully', { duration: 2000 });
          } else {
            console.log('[MiscSurveyWizard] No saved data found in API response');
            console.log('[MiscSurveyWizard] additionalDetails:', additionalDetails);
            console.log('[MiscSurveyWizard] livestockCattleDetail:', livestockCattleDetail);
          }
        } else {
          console.log('[MiscSurveyWizard] ⚠️ API returned non-OK status or no data');
        }
      } catch (error) {
        console.error('[MiscSurveyWizard] ❌ Error fetching incident details:', error);
        toast.error('Error loading incident details', { duration: 3000 });
      }

      console.log('[MiscSurveyWizard] ========== FETCH INCIDENT DETAILS COMPLETED ==========');
    };

    // Only fetch on mount
    fetchIncidentDetails();
  }, [cattleIntimationGenId, dispatch]);

  // Fetch cattle coordinates and save surveyDatePhotoTaken to Redux
  useEffect(() => {
    const fetchCattleCoordinates = async () => {
      console.log('[MiscSurveyWizard] ========== FETCH CATTLE COORDINATES STARTED ==========');
      console.log('[MiscSurveyWizard] Cattle Intimation Gen ID:', cattleIntimationGenId);

      if (!cattleIntimationGenId) {
        console.log('[MiscSurveyWizard] ⚠️ No cattleIntimationGenId provided - skipping cattle coordinates API call');
        return;
      }

      try {
        console.log('[MiscSurveyWizard] Calling miscPhotoWizardService.getCattleCoordinates()');
        console.log('[MiscSurveyWizard] Request cattleIntimationGenId:', cattleIntimationGenId);

        const response = await miscPhotoWizardService.getCattleCoordinates({
          cattleIntimationGenId: cattleIntimationGenId
        });

        console.log('[MiscSurveyWizard] GET Cattle Coordinates API Response:', response);
        console.log('[MiscSurveyWizard] Response status:', response.httpStatus);

        if (response.httpStatus === 'OK' && response.data && response.data.coordinates) {
          console.log('[MiscSurveyWizard] ✅ Cattle coordinates fetched successfully');
          console.log('[MiscSurveyWizard] Coordinates data:', response.data.coordinates);
          console.log('[MiscSurveyWizard] Total coordinates found:', response.data.coordinates.length);

          // Get the first coordinate (or any coordinate) to extract the createdDtm date
          if (response.data.coordinates.length > 0) {
            const firstCoordinate = response.data.coordinates[0];
            console.log('[MiscSurveyWizard] First coordinate:', firstCoordinate);

            if (firstCoordinate.createdDtm) {
              console.log('[MiscSurveyWizard] Found createdDtm:', firstCoordinate.createdDtm);

              // Save to Redux state
              dispatch(setSurveyDatePhotoTaken(firstCoordinate.createdDtm));
              console.log('[MiscSurveyWizard] ✅ Survey date photo taken saved to Redux:', firstCoordinate.createdDtm);
            } else {
              console.log('[MiscSurveyWizard] ⚠️ No createdDtm found in first coordinate');
            }

            // Save the survey address to Redux state
            if (firstCoordinate.address) {
              console.log('[MiscSurveyWizard] Found address:', firstCoordinate.address);

              // Save to Redux state
              dispatch(setPhotoTakenSurveyAddress(firstCoordinate.address));
              console.log('[MiscSurveyWizard] ✅ Survey address saved to Redux:', firstCoordinate.address);
            } else {
              console.log('[MiscSurveyWizard] ⚠️ No address found in first coordinate');
            }
          } else {
            console.log('[MiscSurveyWizard] ⚠️ No coordinates found in response');
          }
        } else {
          console.log('[MiscSurveyWizard] ⚠️ API returned non-OK status or no coordinates data');
        }
      } catch (error) {
        console.error('[MiscSurveyWizard] ❌ Error fetching cattle coordinates:', error);
        // Don't show error toast as coordinates might not exist for all cases
      }

      console.log('[MiscSurveyWizard] ========== FETCH CATTLE COORDINATES COMPLETED ==========');
    };

    // Only fetch on mount
    fetchCattleCoordinates();
  }, [cattleIntimationGenId, dispatch]);

  const handleTabChange = (tabName: string) => {
    console.log('[MiscSurveyWizard] Tab changed to:', tabName);
    // TODO: Database Integration - Save last visited tab for user session
    setActiveTab(tabName);
  };

  const nonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType
  );



  const tabs = inspectionGenId
  ? [
      {
        name: "Assessment Details",
        visited: true,
        active: activeTab === "Assessment Details",
        completed: false,
      },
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
    { name: 'Intimation', visited: true, active: activeTab === 'Intimation', completed: false },
    { name: 'Incident detail', visited: true, active: activeTab === 'Incident detail', completed: true }, // Example: completed
    /* ...(nonMotorType?.toLowerCase() === 'marine'
      ? [{ name: 'Analysis & Inspection', visited: true, active: activeTab === 'Analysis & Inspection', completed: true }] : []), */
    
      ...(nonMotorType?.toLowerCase() === 'marine'
      ? [{ name: 'JIR', visited: true, active: activeTab === 'JIR', completed: true, }] : []),
    { name: 'Preliminary Stage', visited: true, active: activeTab === 'Preliminary Stage', completed: false },
    // { name: 'General Details', visited: true, active: activeTab === 'General Details', completed: false },
    // { name: 'Procedure', visited: true, active: activeTab === 'Procedure', completed: true }, // Example: completed
    // { name: 'Assessment', visited: true, active: activeTab === 'Assessment', completed: false },
    ...(nonMotorType === 'cattle' || nonMotorType === 'marine'
      ? [{ name: 'Assessment', visited: true, active: activeTab === 'Assessment', completed: false }]
      : []),
    // { name: 'Conclusion', visited: true, active: activeTab === 'Conclusion', completed: false },
    ...(nonMotorType === 'cattle' || nonMotorType === 'marine'
      ? [{ name: 'Conclusion', visited: true, active: activeTab === 'Conclusion', completed: false }]
      : []),
    ...(nonMotorType === 'cattle'
      ? [{ name: 'Schedule', visited: true, active: activeTab === 'Schedule', completed: false }]
      : []),
    // ...(nonMotorType === 'cattle'
    //   ? [{ name: 'Annexure', visited: true, active: activeTab === 'Annexure', completed: false }]
    //   : []),
    // { name: 'Schedule', visited: true, active: activeTab === 'Schedule', completed: false },
    { name: 'Annexure', visited: true, active: activeTab === 'Annexure', completed: false },
    { name: 'Report Generation', visited: true, active: activeTab === 'Report Generation', completed: false }
  ];

  // useEffect(() => {
  //   if (nonMotorType !== "cattle" && activeTab === "Conclusion") {
  //     setActiveTab("Intimation");
  //   }
  // }, [nonMotorType, activeTab]);

  return (
    <div className="min-h-screen bg-slate-100 transition-colors duration-200 print:bg-white print:min-h-0">
      {readOnly && (
        <div className="bg-amber-100 text-amber-700
        border-b
        px-4
        py-2
        font-semibold">
          Viewing Temporary Reference
          Editing Disabled
          </div>
      )}
      <MiscTabBar
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        inspectionGenId={inspectionGenId}
      />

      {/* pt-[152px] = Header (56px) + Orange Bar (48px) + Yellow Bar (48px) = 152px */}
      <main className="pt-[152px] px-2 sm:px-4 pb-4 print:p-0 print:m-0 print:pt-0">
        <div className="w-full h-[calc(100vh-168px)] bg-white rounded-lg shadow-md transition-colors duration-200 overflow-y-auto overflow-x-hidden print:h-auto print:overflow-visible print:shadow-none print:rounded-none">
          {/* Render active tab content */}
          {activeTab === "Assessment Details" ? (
    <InspectionView />
  ) : activeTab === "Intimation" ? (
    nonMotorType === "marine" ? (
      <MarineIntimation readOnly={readOnly} />
    ) : nonMotorType === "liability" ? (
    <EngineeringIntimation />
  ): (
      <IntimationMisc />
    )
  ) :  activeTab === 'Incident detail' ? (
            nonMotorType === 'marine' ? (
              <IncidentDetailMarine
                cattleIntimationGenId={cattleIntimationGenId ? parseInt(cattleIntimationGenId, 10) : undefined}
                readOnly={readOnly}
              />
            ) : (
              <IncidentDetailNew
                referenceNo={surveyId}
                cattleIntimationGenId={cattleIntimationGenId ? parseInt(cattleIntimationGenId, 10) : undefined}
              />)
            ): activeTab === 'Analysis & Inspection' ? (
            inspectionGenId ? (
            <MasterInspectionReport
                    inspectionGenId={parseInt(inspectionGenId, 10)}
                    referenceNo={surveyId} cattleIntimationGenId={undefined}/>
          ) : (
          <MasterInspectionReport
          referenceNo={surveyId}
          cattleIntimationGenId={
            cattleIntimationGenId
            ? parseInt(cattleIntimationGenId, 10)
            : undefined}/>)
          ) : activeTab === "JIR" ? (
            <div className="w-full h-full bg-slate-200 flex justify-center overflow-auto">
              <div className="py-5"
                style={{
                  width: "1400px"
                }}
              >
                <MarineJir
                  cattleIntimationGenId={
                    cattleIntimationGenId
                      ? parseInt(cattleIntimationGenId, 10) : 0}
                  referenceNo={surveyId}
                  readOnly={readOnly}
                />
              </div>
            </div>
          ) : activeTab === 'Preliminary Stage' ? (
            <PreliminaryStage surveyId={surveyId} readOnly={readOnly}/>
          ) : activeTab === 'Assessment' ? (
            nonMotorType === 'marine' ? (
              <MarineAssessment cattleIntimationGenId={cattleIntimationGenId ? parseInt(cattleIntimationGenId, 10) : undefined} readOnly={readOnly}/>
            ) : (
              <AssessmentNew />
            )
          )
          : activeTab === "Valuation" ? (
    <InspectionValuation surveyId={surveyId}/>
)
            //  : activeTab === 'Conclusion' ? (
            //   nonMotorType === 'cattle' ? <Conclusion /> : null
            // ) 
            : activeTab === 'Conclusion' ? (
              nonMotorType === 'marine'
                ? <MarineConclusion readOnly={readOnly} />
                : <Conclusion />

            )
              : activeTab === 'Schedule' ? (
                nonMotorType === 'cattle' ? <ScheduleNew /> : null
              )
                // : activeTab === 'Annexure' ? (
                //   nonMotorType === 'cattle' ? <Annexure /> : null
                // )
                //  : activeTab === 'Schedule' ? (
                //   <ScheduleNew />
                : activeTab === 'Annexure' ? (
                  <Annexure readOnly={readOnly}/>
                )
                  : activeTab === 'Report Generation' ? (
                    <ReportGeneration readOnly={readOnly}/>
                  ) : (
                    /* Placeholder for other tabs */
                    <div className="w-full h-full bg-gradient-to-br from-slate-50/50 to-white rounded-lg flex items-center justify-center print:hidden">
                      <div className="text-center text-gray-400">
                        <div className="text-lg font-medium mb-2">
                          {activeTab}
                        </div>
                        <div className="text-sm">
                          Content will be loaded here
                        </div>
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