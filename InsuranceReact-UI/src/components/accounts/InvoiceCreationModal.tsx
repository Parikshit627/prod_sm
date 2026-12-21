import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { miscDashboardService, CattleDashboardCase } from '../../MiscModule/services/misc-dashboard-service';
import { toast } from 'sonner@2.0.3';
import { miscInspectionService } from '../../MiscModule/services/misc-inspection-service';
interface InvoiceCreationModalProps {
  onClose: () => void;
  onNavigateToBilling: (caseData: CaseData, formData: any) => void;
}

interface CaseData {
  id: number;
  refNo: string;
  policyNo: string;
  claimNo: string;
  insuredName: string;
  assetDetail: string;
  dateOfIntimation: string;
  assetDetails: string;
  surveyor: string;
  companyName: string;
  officeName: string;
  gstnNo: string;
  state: string;
  cattleIntimationGenId: number;
  inspectionGenId?: number;
}

export function InvoiceCreationModal({ onClose, onNavigateToBilling }: InvoiceCreationModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [caseSearch, setCaseSearch] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);
  const [caseResults, setCaseResults] = useState<CaseData[]>([]);
  const [allCases, setAllCases] = useState<CaseData[]>([]);
  const [loading, setLoading] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    companyName: '',
    officeName: '',
    gstnNo: '',
    state: 'Haryana',
  });

  // Fetch cattle dashboard data on mount
  useEffect(() => {
    console.log('[InvoiceCreationModal] Component mounted, fetching cattle dashboard data');
    fetchCattleDashboardData();
  }, []);

  const fetchCattleDashboardData = async () => {
    console.log('[InvoiceCreationModal] fetchCattleDashboardData called');
    setLoading(true);
    try {
      // Get user data from localStorage
      const userSurveyorLoginId = localStorage.getItem("userName") || "";
      const companyGenId = localStorage.getItem("companyGenId") || "";
      const roleId = localStorage.getItem("roleId") || "";
      
      console.log('[InvoiceCreationModal] User data - userSurveyorLoginId:', userSurveyorLoginId, 'companyGenId:', companyGenId, 'roleId:', roleId);

      if (!userSurveyorLoginId || !companyGenId) {
        console.error('[InvoiceCreationModal] Missing required user data in localStorage');
        toast.error('User data not found. Please login again.');
        setLoading(false);
        return;
      }

      const params = {
        userSurveyorLoginId: userSurveyorLoginId,
        companyRegGenId: companyGenId,
        roleId: roleId || '002,001',
        page: 0,
        size: 100, 
      };

      console.log('[InvoiceCreationModal] Fetching cattle dashboard data with params:', params);
      const response = await miscDashboardService.getCattleDashboardData(params);
      console.log('[InvoiceCreationModal] Cattle dashboard response:', response);

      if (response.httpStatus === 'OK' && response.data.requests) {
        const filteredCases = response.data.requests.filter((item: CattleDashboardCase) => {
          console.log(`[InvoiceCreationModal] Case ${item.referenceNo} - currentStatus: ${item.currentStatus}, currentStatusDes: ${item.currentStatusDes}`);
             return [34, 36, 37, 38].includes(Number(item.currentStatus));
        });

        console.log('[InvoiceCreationModal] Filtered cases with currentStatus === 34:', filteredCases.length);

        const mappedCases: CaseData[] = filteredCases.map((item: CattleDashboardCase, index: number) => ({
          id: item.cattleIntimationGenId || index,
          refNo: item.referenceNo || '',
          policyNo: item.policyNo || '',
          claimNo: item.claimNo || '',
          insuredName: item.insurerName || '',
          assetDetail: item.assetDetail || '',
          dateOfIntimation: item.dateIntimation || '',
          assetDetails: item.assetDetail || '',
          surveyor: item.surveyor || '',
          companyName: item.insurerName || '',
          officeName: item.branch || '',
          gstnNo: '',
          state: 'Haryana',
          cattleIntimationGenId: item.cattleIntimationGenId || 0,
        }));

        //kishore start 09-12-2026
        let mappedPiCases: CaseData[] = [];
        try {
          const piResponse = await miscInspectionService.getInspectionDashboardData({
            companyRegGenId: companyGenId,
            page: 0,
            size: 100,
          });

          if (piResponse?.httpStatus === 'OK' && piResponse?.data?.requests) {
            const filteredPiCases = piResponse.data.requests.filter((item: any) =>
              [40, 41].includes(Number(item.currentStatus))
            );

            mappedPiCases = filteredPiCases.map((item: any, index: number) => ({
  id: Number(`90000${item.inspectionGenId || index}`),
  refNo: item.referenceNo || '',
  policyNo: item.policyNo || '-',
  claimNo: item.claimNo || '-',
  insuredName: item.assigningBankName || item.ownerName || '',
  assetDetail: item.registrationNumber || '',
  dateOfIntimation: item.assignmentDate || item.createdDtm || '',
  assetDetails: `${item.make || ''} ${item.model || ''} (${item.registrationNumber || ''})`.trim(),
  surveyor: item.surveyor || '',
  companyName: item.assigningBankName || '',
  officeName: item.branch || '',
  gstnNo: '',
  state: 'Haryana',
  cattleIntimationGenId: 0,
  inspectionGenId: item.inspectionGenId || 0,
}));
          }
        } catch (piError) {
          console.error('[InvoiceCreationModal] Error fetching PI & Valuation cases:', piError);
        }

        const combinedCases = [...mappedCases, ...mappedPiCases];
        setAllCases(combinedCases);
        setCaseResults(combinedCases);
        toast.success(`Loaded ${combinedCases.length} billable case(s)`);
        //kishore end 09-12-2026

        console.log('[InvoiceCreationModal] Mapped cases:', mappedCases);
        //setAllCases(mappedCases);
        //setCaseResults(mappedCases); // Show all cases initially
        //toast.success(`Loaded ${mappedCases.length} cases with status 'Cattle Conclusion || preliminary(claim , about , loss) Uploaded'`);
      } else {
        console.error('[InvoiceCreationModal] Invalid response:', response);
        toast.error('Failed to load cases');
      }
    } catch (error) {
      console.error('[InvoiceCreationModal] Error fetching cattle dashboard data:', error);
      toast.error('Error loading cases. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const searchCases = () => {
    console.log('[InvoiceCreationModal] searchCases called with query:', caseSearch);
    
    if (!caseSearch) {
      setCaseResults(allCases);
      return;
    }

    const lowerQuery = caseSearch.toLowerCase();
    const results = allCases.filter(
      (caseItem) =>
        caseItem.refNo.toLowerCase().includes(lowerQuery) ||
        caseItem.policyNo.toLowerCase().includes(lowerQuery) ||
        caseItem.claimNo.toLowerCase().includes(lowerQuery) ||
        caseItem.assetDetail.toLowerCase().includes(lowerQuery) ||
        caseItem.dateOfIntimation.includes(lowerQuery) ||
        caseItem.insuredName.toLowerCase().includes(lowerQuery)
    );

    console.log('[InvoiceCreationModal] Search results:', results);
    setCaseResults(results);
  };

  const selectCase = (caseData: CaseData) => {
    console.log('[InvoiceCreationModal] selectCase called with:', caseData);
    setSelectedCase(caseData);
    setFormData({
      companyName: caseData.companyName,
      officeName: caseData.officeName,
      gstnNo: caseData.gstnNo,
      state: caseData.state,
    });
    setCurrentStep(2);
  };

  const handleNext = () => {
    console.log('[InvoiceCreationModal] handleNext called, currentStep:', currentStep);
    
    if (currentStep === 2 && selectedCase) {
      console.log('[InvoiceCreationModal] Proceeding to billing with case:', selectedCase);
      // Navigate to billing page with URI encoded parameters
      const refNo = encodeURIComponent(selectedCase.refNo);
      const assetDetail = encodeURIComponent(selectedCase.assetDetail);
      const cattleIntimationGenId = selectedCase.cattleIntimationGenId;
      
      console.log('[InvoiceCreationModal] Encoded params - refNo:', refNo, 'assetDetail:', assetDetail, 'cattleIntimationGenId:', cattleIntimationGenId);
      
      // Store data in localStorage for billing page to access
      localStorage.setItem('surveymaster_billing_case', JSON.stringify(selectedCase));
      localStorage.setItem('surveymaster_billing_form', JSON.stringify(formData));
      
      // Navigate using the parent callback
      onNavigateToBilling(selectedCase, formData);
      onClose();
    } else if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCancel = () => {
    setCurrentStep(1);
    setSelectedCase(null);
    setCaseSearch('');
    setCaseResults([]);
    setFormData({
      companyName: '',
      officeName: '',
      gstnNo: '',
      state: 'Haryana',
    });
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={handleCancel}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Invoice</DialogTitle>
          <DialogDescription>Select a case and review details to proceed with billing.</DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex justify-center mb-6">
          <div className="flex gap-8">
            {[1, 2].map((step) => (
              <div key={step} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold mb-2 ${
                    currentStep === step
                      ? 'bg-purple-600 text-white'
                      : currentStep > step
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {currentStep > step ? <i className="fas fa-check"></i> : step}
                </div>
                <div
                  className={`text-sm ${
                    currentStep === step ? 'text-purple-600 font-semibold' : 'text-muted-foreground'
                  }`}
                >
                  {step === 1 ? 'Select Case' : 'Review Details'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Case Selection */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="caseSearch">Search Case</Label>
              <div className="flex gap-2">
                <Input
                  id="caseSearch"
                  placeholder="Search by Reference No, Policy No, Claim No, Vehicle No, or Date of Loss"
                  value={caseSearch}
                  onChange={(e) => setCaseSearch(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && searchCases()}
                />
                <Button onClick={searchCases}>
                  <i className="fas fa-search mr-2"></i>
                  Search
                </Button>
              </div>
            </div>

            <div className="border rounded-lg max-h-[400px] overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-muted-foreground">
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Loading cases...
                </div>
              ) : caseResults.length === 0 && !caseSearch ? (
                <div className="p-4 text-center text-muted-foreground">
                  {allCases.length > 0 ? 'Click search to view all cases or enter search criteria' : 'No cases available'}
                </div>
              ) : caseResults.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">No cases found</div>
              ) : (
                caseResults.map((caseItem) => (
                  <div
                    key={caseItem.id}
                    className="p-4 border-b hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => selectCase(caseItem)}
                  >
                    <div className="font-semibold text-primary mb-2">{caseItem.refNo}</div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Policy No:</span> {caseItem.policyNo}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Insured:</span> {caseItem.insuredName}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Asset:</span> {caseItem.assetDetail}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Intimation Date:</span> {caseItem.dateOfIntimation}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Step 2: Review Details */}
        {currentStep === 2 && selectedCase && (
          <div className="space-y-6">
            <div className="bg-accent rounded-lg p-4">
              <h3 className="font-semibold mb-3">Case Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground">Reference No</div>
                  <div className="font-semibold">{selectedCase.refNo}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Policy No</div>
                  <div className="font-semibold">{selectedCase.policyNo}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Claim No</div>
                  <div className="font-semibold">{selectedCase.claimNo}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Insured Name</div>
                  <div className="font-semibold">{selectedCase.insuredName}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Asset</div>
                  <div className="font-semibold">{selectedCase.assetDetail}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Intimation Date</div>
                  <div className="font-semibold">{selectedCase.dateOfIntimation}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-muted-foreground">Asset Details</div>
                  <div className="font-semibold">{selectedCase.assetDetails}</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Surveyor</div>
                  <div className="font-semibold">{selectedCase.surveyor}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="companyName">Company/Customer Name *</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="officeName">Office Name *</Label>
                <Input
                  id="officeName"
                  value={formData.officeName}
                  onChange={(e) => setFormData({ ...formData, officeName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="gstnNo">GSTN No *</Label>
                <Input
                  id="gstnNo"
                  value={formData.gstnNo}
                  onChange={(e) => setFormData({ ...formData, gstnNo: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="state">State *</Label>
                <select
                  id="state"
                  className="w-full px-3 py-2 bg-input-background dark:bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                >
                  <option value="Haryana">Haryana</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button onClick={handleCancel} variant="secondary">
            Cancel
          </Button>
          {currentStep > 1 && (
            <Button onClick={handleBack} variant="secondary">
              Back
            </Button>
          )}
          <Button onClick={handleNext} className="bg-purple-600 hover:bg-purple-700">
            {currentStep === 2 ? 'Proceed to Billing' : 'Next'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}