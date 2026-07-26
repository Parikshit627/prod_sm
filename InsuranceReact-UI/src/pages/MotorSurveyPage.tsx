import React from 'react';
import { SubBar } from '../components/layout/SubBar';
import { TabBar } from '../components/layout/TabBar';
import { IntimationTab } from '../components/tabs/IntimationTab';
import { PolicyDetailsTab } from '../components/tabs/PolicyDetailsTab';
import { VehicleDetailsTab } from '../components/tabs/VehicleDetailsTab';
import { DriverDetailsTab } from '../components/tabs/DriverDetailsTab';
import { LossDetailsTab } from '../components/tabs/LossDetailsTab';
import { DamageDetailsTab } from '../components/tabs/DamageDetailsTab';
import { PartsAndLabourTab } from '../components/tabs/PartsAndLabourTab';
import { CommercialSummaryTab } from '../components/tabs/CommercialSummaryTab';
import { RightSidebar } from '../components/sidebars/RightSidebar';
import { Conclusion } from '../components/reports/Conclusion';
import { ConclusionReport } from '../components/reports/ConclusionReport';
import { RIReport } from '../components/reports/RIReport';
import { SurveyWizardModal } from '../components/modals/SurveyWizardModal';
import { Image as Media } from 'lucide-react';
import { surveyWizardService } from '../services/survey-wizard-service';
import { useAppSelector } from '../store/hooks';

interface MotorSurveyPageProps {
    refNo: string;
    selectedCase: any;
    showToast: (message: string, duration?: number) => void;
    onBackToDashboard: () => void;
}

export function MotorSurveyPage({
    refNo,
    selectedCase,
    showToast,
    onBackToDashboard,
}: MotorSurveyPageProps) {
    console.log('[MotorSurveyPage.tsx] Component rendered with:', { refNo });

    // Get selectedCaseData and user info from Redux
    const selectedCaseData = useAppSelector((state) => state.cases.selectedCaseData);
    const userLoginInfo = useAppSelector((state) => state.user.userLoginInfo);
    
    console.log('[MotorSurveyPage.tsx] Selected case data from Redux:', selectedCaseData);
    console.log('[MotorSurveyPage.tsx] User login info from Redux:', userLoginInfo);

    // State management - now managed locally instead of prop drilling
    const [activeTab, setActiveTab] = React.useState('Intimation');

    // Define tabs array locally
    const tabs = [
        { name: 'Intimation', visited: true, active: activeTab === 'Intimation', icon: true },
        { name: 'Policy Details', visited: true, active: activeTab === 'Policy Details' },
        { name: 'Vehicle Particulars', visited: true, active: activeTab === 'Vehicle Particulars' },
        { name: 'Driver Particulars', visited: true, active: activeTab === 'Driver Particulars' },
        { name: 'Loss Details', visited: true, active: activeTab === 'Loss Details' },
        { name: 'Damage Details', visited: true, active: activeTab === 'Damage Details' },
        { name: 'Parts & Labour', visited: true, active: activeTab === 'Parts & Labour' },
        { name: 'Assessment-SM', visited: true, active: activeTab === 'Assessment-SM' },
        { name: 'Commercial Summary', visited: true, active: activeTab === 'Commercial Summary' },
        { name: 'Conclusion', visited: true, active: activeTab === 'Conclusion' },
        { name: 'RI Report', visited: true, active: activeTab === 'RI Report' }
    ];
    
    // Use Redux state instead of localStorage - keeping variable names unchanged
    const companyGenId = selectedCaseData?.companyGenId || userLoginInfo?.companyGenId || "admin@allied.co.in";
    const insurenceGenId = selectedCaseData?.insuranceClaimId?.toString() || "1466";
    const referenceNo = selectedCaseData?.referenceNo || null;
    const asset = selectedCaseData?.asset || null;
    const surveyType = selectedCaseData?.surveyType || null;
    
    console.log('[MotorSurveyPage.tsx] Variables from Redux:', {
        companyGenId,
        insurenceGenId,
        referenceNo,
        asset,
        surveyType
    });
    
    // Keep other localStorage variables that are not in selectedCaseData
    const userName = localStorage.getItem('userName');
    const workedByUserId = localStorage.getItem('userName') || "admin@allied.co.in";
    const fullName = localStorage.getItem('fullName');
    const regAbbreviation = localStorage.getItem('regAbbreviation')
    const selectedTabIndex = Number(localStorage.getItem('selectedTabIndex'));
    const flag = selectedTabIndex
    console.log('[MotorSurveyPage.tsx] Component rendered with:', { refNo, activeTab });

    // State to store survey wizard data
    const [surveyWizardData, setSurveyWizardData] = React.useState<any>(null);

    // State to manage Survey Wizard Modal
    const [isSurveyWizardModalOpen, setIsSurveyWizardModalOpen] = React.useState(false);

    // State to store specific fields from userSurveyorBasicDetails
    const [currentStatus, setCurrentStatus] = React.useState<string>('');
    const [branchId, setBranchId] = React.useState<string>('');
    const [branch, setBranch] = React.useState<string>('');
    const [surveyorEmail, setSurveyorEmail] = React.useState<string>('');
    const [surveyor, setSurveyor] = React.useState<string>('');
    const [insuranceClaimId, setInsuranceClaimId] = React.useState<string>('');
    const [lossdate, setLossdate] = React.useState<string>('');
    const [surveyLocationNames, setSurveyLocationNames] = React.useState<string>('');
    const [surveyLocationAddress, setSurveyLocationAddress] = React.useState<string>('');
    const [lossTime, setLossTime] = React.useState<string>('');
    const [insurerFinalconclusion, setInsurerFinalconclusion] = React.useState<string>('');
    const [intimationDate, setIntimationDate] = React.useState<string>('');
    const [deputingOfficeName, setDeputingOfficeName] = React.useState<string>('');
    const [deputingOfficeAddresss, setDeputingOfficeAddresss] = React.useState<string>('');
    const [surveyorName, setSurveyorName] = React.useState<string>('');

    // Fetch Survey Wizard Details on component mount
    React.useEffect(() => {
        console.log('[MotorSurveyPage.tsx] useEffect triggered - Fetching Survey Wizard Details');

        const fetchSurveyWizardDetails = async () => {
            try {
                console.log('[MotorSurveyPage.tsx] Calling View_Survey_Wizard_save_Details API with params:', {
                    companyGenId,
                    insurenceGenId,
                    workedByUserId
                });

                const response = await surveyWizardService.View_Survey_Wizard_save_Details({
                    companyGenId,
                    insurenceGenId,
                    workedByUserId
                });

                console.log('[MotorSurveyPage.tsx] ✅ Survey Wizard Details API Response:', response);
                console.log('[MotorSurveyPage.tsx] 📊 Survey Wizard Data:', response.data);
                console.log('[MotorSurveyPage.tsx] 🚗 Vehicle Form:', response.data.vehicleForm);
                console.log('[MotorSurveyPage.tsx] 📋 Policy Form:', response.data.policyForm);
                console.log('[MotorSurveyPage.tsx] 👤 Driver Details:', response.data.driverParticularsForm);
                console.log('[MotorSurveyPage.tsx] 💥 Damage Details Count:', response.data.damageDetails.length);
                console.log('[MotorSurveyPage.tsx] 🔧 Assembly Form Count:', response.data.assemblyForm.length);
                console.log('[MotorSurveyPage.tsx] 👷 Labour Form Count:', response.data.labourForm.length);

                // Store the data in state
                setSurveyWizardData(response.data);

                // Store specific fields from userSurveyorBasicDetails
                const basicDetails = response.data.userSurveyorBasicDetails;
                if (basicDetails) {
                    console.log('[MotorSurveyPage.tsx] 📝 Storing userSurveyorBasicDetails fields');
                    
                    setCurrentStatus(basicDetails.currentStatus || '');
                    setBranchId(basicDetails.branchId || '');
                    setBranch(basicDetails.branch || '');
                    setSurveyorEmail(basicDetails.surveyorEmail || '');
                    setSurveyor(basicDetails.surveyor || '');
                    setInsuranceClaimId(basicDetails.insuranceClaimId || '');
                    setLossdate(basicDetails.dateOfloss || '');
                    setSurveyLocationNames(basicDetails.surveyLocationName || '');
                    setSurveyLocationAddress(basicDetails.surveyLocationAddress || '');
                    setLossTime(basicDetails.timeOfloss || '');
                    setInsurerFinalconclusion(basicDetails.insurerName || '');
                    setIntimationDate(basicDetails.dateOfIntimation || '');
                    setDeputingOfficeName(basicDetails.deputingOfficeName || '');
                    setDeputingOfficeAddresss(basicDetails.deputingOfficeAddress || '');
                    setSurveyorName(basicDetails.surveyor || '');

                    console.log('[MotorSurveyPage.tsx] ✅ Stored fields:', {
                        currentStatus: basicDetails.currentStatus,
                        branchId: basicDetails.branchId,
                        branch: basicDetails.branch,
                        surveyorEmail: basicDetails.surveyorEmail,
                        surveyor: basicDetails.surveyor,
                        insuranceClaimId: basicDetails.insuranceClaimId,
                        lossdate: basicDetails.dateOfloss,
                        surveyLocationNames: basicDetails.surveyLocationName,
                        surveyLocationAddress: basicDetails.surveyLocationAddress,
                        lossTime: basicDetails.timeOfloss,
                        insurerFinalconclusion: basicDetails.insurerName,
                        intimationDate: basicDetails.dateOfIntimation,
                        deputingOfficeName: basicDetails.deputingOfficeName,
                        deputingOfficeAddresss: basicDetails.deputingOfficeAddress,
                        surveyorName: basicDetails.surveyor
                    });
                }

            } catch (error) {
                console.error('[MotorSurveyPage.tsx] ❌ Failed to fetch Survey Wizard Details:', error);
            }
        };

        fetchSurveyWizardDetails();
    }, [companyGenId, insurenceGenId, workedByUserId]);

    const navigateToTab = (tabName: string) => {
        console.log('[MotorSurveyPage.tsx] Navigating to tab:', tabName);
        setActiveTab(tabName);
    };

    return (
        <>
            <SubBar 
                onBackToDashboard={onBackToDashboard} 
                vehicleType={surveyWizardData?.vehicleForm?.vehicleType}
            />
            <TabBar
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            <main className="pt-[154px] px-2">
                <div className="max-w-full mx-auto">
                    {/* Flex container for main content + sidebar */}
                    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                        {/* Main Form Area */}
                        <div className="flex-1 min-w-0 overflow-hidden">
                            {/* Use original form components with exact same design */}
                            {activeTab === 'Intimation' && (
                                <IntimationTab showToast={showToast} selectedCase={selectedCase} />
                            )}

                            {activeTab === 'Loss Details' && (
                                <LossDetailsTab
                                    showToast={showToast}
                                    onPrev={() => navigateToTab('Intimation')}
                                    onNext={() => navigateToTab('Damage Details')}
                                    lossDetailsForm={surveyWizardData?.lossDetailsForm}
                                    userSurveyorBasicDetails={surveyWizardData?.userSurveyorBasicDetails}
                                    companyGenId={companyGenId}
                                    insurenceGenId={insurenceGenId}
                                    referenceNo={referenceNo}
                                    userName={userName}
                                    workedByUserId={workedByUserId}
                                    fullName={fullName}
                                    surveyType={surveyType}
                                    asset={asset}
                                    regAbbreviation={regAbbreviation}
                                    selectedTabIndex={selectedTabIndex}
                                    vehicleType={surveyWizardData?.vehicleForm?.vehicleType}
                                />
                            )}

                            {activeTab === 'Damage Details' && (
                                <DamageDetailsTab
                                    showToast={showToast}
                                    onPrev={() => navigateToTab('Loss Details')}
                                    onNext={() => navigateToTab('Policy Details')}
                                    damageDetails={surveyWizardData?.damageDetails ? { damagedesc: surveyWizardData.damageDetails } : undefined}
                                    companyGenId={companyGenId}
                                    insurenceGenId={insurenceGenId}
                                    referenceNo={referenceNo}
                                    userName={userName}
                                    workedByUserId={workedByUserId}
                                    fullName={fullName}
                                    surveyType={surveyType}
                                    asset={asset}
                                    regAbbreviation={regAbbreviation}
                                    selectedTabIndex={selectedTabIndex}
                                />
                            )}

                            {activeTab === 'Policy Details' && (
                                <PolicyDetailsTab
                                    showToast={showToast}
                                    onNext={() => navigateToTab('Vehicle Particulars')}
                                    onPrev={() => navigateToTab('Damage Details')}
                                    policyForm={surveyWizardData?.policyForm}
                                    userSurveyorBasicDetails={surveyWizardData?.userSurveyorBasicDetails}
                                    companyGenId={companyGenId}
                                    insurenceGenId={insurenceGenId}
                                    referenceNo={referenceNo}
                                    userName={userName}
                                    workedByUserId={workedByUserId}
                                    fullName={fullName}
                                    surveyType={surveyType}
                                    asset={asset}
                                    regAbbreviation={regAbbreviation}
                                    selectedTabIndex={selectedTabIndex}
                                />
                            )}

                            {activeTab === 'Vehicle Particulars' && (
                                <VehicleDetailsTab
                                    showToast={showToast}
                                    onNext={() => navigateToTab('Driver Particulars')}
                                    onPrev={() => navigateToTab('Policy Details')}
                                    vehicleForm={surveyWizardData?.vehicleForm}
                                    userSurveyorBasicDetails={surveyWizardData?.userSurveyorBasicDetails}
                                    companyGenId={companyGenId}
                                    insurenceGenId={insurenceGenId}
                                    referenceNo={referenceNo}
                                    userName={userName}
                                    workedByUserId={workedByUserId}
                                    fullName={fullName}
                                    surveyType={surveyType}
                                    asset={asset}
                                    regAbbreviation={regAbbreviation}
                                    selectedTabIndex={selectedTabIndex}
                                />
                            )}

                            {activeTab === 'Driver Particulars' && (
                                <DriverDetailsTab
                                    showToast={showToast}
                                    onNext={() => navigateToTab('Parts & Labour')}
                                    onPrev={() => navigateToTab('Vehicle Particulars')}
                                    driverParticularsForm={surveyWizardData?.driverParticularsForm}
                                    companyGenId={companyGenId}
                                    insurenceGenId={insurenceGenId}
                                    referenceNo={referenceNo}
                                    userName={userName}
                                    workedByUserId={workedByUserId}
                                    fullName={fullName}
                                    surveyType={surveyType}
                                    asset={asset}
                                    regAbbreviation={regAbbreviation}
                                    selectedTabIndex={selectedTabIndex}
                                />
                            )}
                        </div>

                        {/* Right Sidebar - Show on Intimation page */}
                        {activeTab === 'Intimation' && <RightSidebar />}

                        {/* Policy Checks Sidebar - Show on Policy Details page */}
                        {/* {activeTab === 'Policy Details' && <PolicyChecksSidebar />} */}
                    </div>
                </div>

                {/* Parts & Labour and other tabs without sidebar */}
                <div className="max-w-full mx-auto">
                    {activeTab === 'Parts & Labour' && (
                        <PartsAndLabourTab
                            showToast={showToast}
                            onNext={() => navigateToTab('Assessment-SM')}
                            onPrev={() => navigateToTab('Driver Particulars')}
                            labourForm={surveyWizardData?.labourForm}
                            assemblyForm={surveyWizardData?.assemblyForm}
                        />
                    )}

                    {activeTab === 'Assessment-SM' && (
                        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 shadow-md">
                            <Conclusion showToast={showToast} />

                            {/* Navigation for Assessment-SM */}
                            <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => navigateToTab('Parts & Labour')}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
                                >
                                    <svg className="h-4 w-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                    Back to Parts & Labour
                                </button>
                                <button
                                    onClick={() => navigateToTab('Commercial Summary')}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                                >
                                    Next: Commercial Summary
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Commercial Summary' && (
                        <CommercialSummaryTab
                            showToast={showToast}
                            onNext={() => navigateToTab('Conclusion')}
                            onPrev={() => navigateToTab('Assessment-SM')}
                            companyGenId={companyGenId}
                            insurenceGenId={insurenceGenId}
                        />
                    )}

                    {activeTab === 'Conclusion' && (
                        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md">
                            <ConclusionReport showToast={showToast} />

                            {/* Navigation for Conclusion */}
                            <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-200 dark:border-gray-700 px-4 pb-4">
                                <button
                                    onClick={() => navigateToTab('Commercial Summary')}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
                                >
                                    <svg className="h-4 w-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                    Back to Commercial Summary
                                </button>
                                <button
                                    onClick={() => navigateToTab('RI Report')}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                                >
                                    Next: RI Report
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'RI Report' && (
                        <div className="bg-white dark:bg-gray-900 rounded-lg shadow-md">
                            <RIReport showToast={showToast} surveyWizardData={surveyWizardData} />

                            {/* Navigation for RI Report */}
                            <div className="flex justify-between items-center pt-4 mt-4 border-t border-gray-200 dark:border-gray-700 px-4 pb-4">
                                <button
                                    onClick={() => navigateToTab('Conclusion')}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
                                >
                                    <svg className="h-4 w-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                    Back to Conclusion
                                </button>
                                <button
                                    onClick={onBackToDashboard}
                                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                                >
                                    Complete Survey
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Media FAB Button */}
            <button
                onClick={() => {
                    console.log('[MotorSurveyPage] Media button clicked, opening Survey Wizard Modal');
                    setIsSurveyWizardModalOpen(true);
                }}
                className="fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                aria-label="Open Survey Wizard"
            >
                <Media className="h-6 w-6" />
            </button>

            {/* Survey Wizard Modal */}
            <SurveyWizardModal 
                isOpen={isSurveyWizardModalOpen}
                onClose={() => {
                    console.log('[MotorSurveyPage] Closing Survey Wizard Modal');
                    setIsSurveyWizardModalOpen(false);
                }}
            />
        </>
    );
}