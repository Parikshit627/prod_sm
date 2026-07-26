import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner@2.0.3';
import { Save } from 'lucide-react';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { RichTextEditor } from '../ui/rich-text-editor';
import {
  assessmentConclusionService,
  CalculationLabourTotalData,
  FindCalculationTotalData,
  ConclusionViewData,
} from '../../services/assessment-conclusion-service';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

interface CommercialSummaryTabProps {
  showToast?: (message: string, duration?: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
  companyGenId?: string;
  insurenceGenId?: string;
}

// ============================================================================
// Commercial Summary Tab Component
// ============================================================================

export function CommercialSummaryTab({
  showToast,
  onNext,
  onPrev,
  companyGenId: propCompanyGenId,
  insurenceGenId: propInsurenceGenId,
}: CommercialSummaryTabProps) {
  console.log('[CommercialSummaryTab] Component rendered');

  // Get IDs from props or localStorage
  const companyGenId = propCompanyGenId || localStorage.getItem('companyGenId') || 'admin@allied.co.in';
  const insurenceGenId = propInsurenceGenId || localStorage.getItem('insurenceGenId') || '1466';

  console.log('[CommercialSummaryTab] Using IDs:', { companyGenId, insurenceGenId });

  // ============================================================================
  // State
  // ============================================================================

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Assessment Data - Matching Angular component structure
  const [labourAssessmentData, setLabourAssessmentData] = useState<Partial<CalculationLabourTotalData>>({
    totalPaint25Part: 0,
    totalGstPaint25Part: 0,
    totalEstimated: 0,
    totalEstimateGst: 0,
    totalAllowedLabourT: 0,
    totalLabourGstT: 0,
    totalPaint75Labour: 0,
    totalGstPaint75Labour: 0,
    totalPaintEstimate: 0,
    totalPaintEstimateGst: 0,
  });

  const [totalAssessmentData, setTotalAssessmentData] = useState<Partial<FindCalculationTotalData>>({
    totalEstimated: 0,
    totalGst: 0,
    totalExTax: 0,
    totalAllowed: 0,
    totalExDep: 0,
    totalExAllowed: 0,
    totalAssessed: 0,
    totalTaxPaid: 0,
    totalMetalParts: 0,
    totalMetalGst: 0,
    policyType: 'Normal',
  });

  const [assessmentconclusionViewData, setAssessmentconclusionViewData] = useState<Partial<ConclusionViewData>>({});

  // Form Fields - Matching Angular component
  const [towingCharges, setTowingCharges] = useState(0);
  const [finaltowingCharges, setFinaltowingCharges] = useState(0);
  const [salvageCharges, setSalvageCharges] = useState(0);
  const [averageClause, setAverageClause] = useState(0);
  const [Compulsory, setCompulsory] = useState(0);
  const [Voluntary, setVoluntary] = useState(0);
  const [metalRate, setMetalRate] = useState(0);
  const [assessmentRate, setAssessmentRate] = useState(0);

  // Text Fields
  const [observation, setObservation] = useState('');
  const [surveyDetailsContent, setSurveyDetailsContent] = useState('');
  const [notesContent, setNotesContent] = useState('');
  const [concludingRemarkContent, setConcludingRemarkContent] = useState('');

  // ============================================================================
  // Computed Values (Exact Angular Logic)
  // ============================================================================

  // Grand Total - Exact match to Angular getter
  const grandTotal = useMemo(() => {
    console.log('[CommercialSummaryTab] Calculating grandTotal...');
    const total =
      (totalAssessmentData?.totalEstimated || 0) +
      (totalAssessmentData?.totalGst || 0) +
      ((labourAssessmentData?.totalPaintEstimate || 0) + (labourAssessmentData?.totalPaintEstimateGst || 0)) * 0.25 +
      (labourAssessmentData?.totalEstimated || 0) +
      (labourAssessmentData?.totalEstimateGst || 0) +
      ((labourAssessmentData?.totalPaintEstimate || 0) + (labourAssessmentData?.totalPaintEstimateGst || 0)) * 0.75 +
      (towingCharges || 0);
    console.log('[CommercialSummaryTab] grandTotal:', total);
    return total;
  }, [totalAssessmentData, labourAssessmentData, towingCharges]);

  // Subtotal - Exact match to Angular getter
  const subTotal = useMemo(() => {
    console.log('[CommercialSummaryTab] Calculating subTotal...');
    const total =
      (totalAssessmentData?.totalAssessed || 0) +
      (labourAssessmentData?.totalPaint25Part || 0) +
      (totalAssessmentData?.policyType === 'Normal'
        ? (labourAssessmentData?.totalGstPaint25Part || 0) / 2
        : labourAssessmentData?.totalGstPaint25Part || 0) +
      (labourAssessmentData?.totalAllowedLabourT || 0) +
      (labourAssessmentData?.totalLabourGstT || 0) +
      (labourAssessmentData?.totalPaint75Labour || 0) +
      (labourAssessmentData?.totalGstPaint75Labour || 0) +
      (finaltowingCharges || 0) -
      (salvageCharges || 0) -
      ((totalAssessmentData?.totalTaxPaid || 0) +
        (labourAssessmentData?.totalPaint25Part || 0) +
        (labourAssessmentData?.totalGstPaint25Part || 0) +
        (labourAssessmentData?.totalPaint75Labour || 0) +
        (labourAssessmentData?.totalGstPaint75Labour || 0)) /
        2;
    console.log('[CommercialSummaryTab] subTotal:', total);
    return total;
  }, [totalAssessmentData, labourAssessmentData, finaltowingCharges, salvageCharges]);

  // Net Loss Assessed - Exact match to Angular getter
  const netLossAssessed = useMemo(() => {
    console.log('[CommercialSummaryTab] Calculating netLossAssessed...');
    const total = subTotal - (averageClause || 0) - (Compulsory || 0) - (Voluntary || 0);
    console.log('[CommercialSummaryTab] netLossAssessed:', total);
    return total;
  }, [subTotal, averageClause, Compulsory, Voluntary]);

  // ============================================================================
  // Load Data on Mount - Matching Angular ngOnInit
  // ============================================================================

  useEffect(() => {
    console.log('[CommercialSummaryTab] Loading assessment data...');
    Promise.all([fetchLabourAssessment(), fetchTotalAssessment(), fetchAssessmentPro()])
      .then(() => {
        console.log('[CommercialSummaryTab] All API calls completed');
        setLoading(false);
      })
      .catch((err) => {
        console.error('[CommercialSummaryTab] Error fetching data:', err);
        setLoading(false);
        toast.error('Failed to load assessment data');
      });
  }, [companyGenId, insurenceGenId]);

  // ============================================================================
  // API Calls - Matching Angular methods
  // ============================================================================

  const fetchLabourAssessment = async (): Promise<void> => {
    console.log('[CommercialSummaryTab] fetchLabourAssessment called');
    try {
      const response = await assessmentConclusionService.getCalculationLabourTotal({
        companyGenId,
        insurenceGenId,
      });

      console.log('[CommercialSummaryTab] Labour Assessment API Response:', JSON.stringify(response, null, 2));

      if (!response.data) {
        console.warn('[CommercialSummaryTab] API returned no data:', response);
        return;
      }

      setLabourAssessmentData((prev) => ({ ...prev, ...response.data }));
      console.log('[CommercialSummaryTab] Labour assessment data updated');
    } catch (error) {
      console.error('[CommercialSummaryTab] Error fetching labour assessment:', error);
      throw error;
    }
  };

  const fetchTotalAssessment = async (): Promise<void> => {
    console.log('[CommercialSummaryTab] fetchTotalAssessment called');
    try {
      const response = await assessmentConclusionService.getFindCalculationTotal({
        companyGenId,
        insurenceGenId,
      });

      console.log('[CommercialSummaryTab] Total Assessment API Response:', JSON.stringify(response, null, 2));

      if (!response.data) {
        console.warn('[CommercialSummaryTab] API returned no data:', response);
        return;
      }

      setTotalAssessmentData((prev) => ({ ...prev, ...response.data }));
      console.log('[CommercialSummaryTab] Total assessment data updated');
    } catch (error) {
      console.error('[CommercialSummaryTab] Error fetching total assessment:', error);
      throw error;
    }
  };

  const fetchAssessmentPro = async (): Promise<void> => {
    console.log('[CommercialSummaryTab] fetchAssessmentPro called');
    try {
      const response = await assessmentConclusionService.getConclusionView({
        companyGenId,
        insurenceGenId,
      });

      console.log('[CommercialSummaryTab] Assessment Conclusion View API Response:', JSON.stringify(response, null, 2));

      if (!response.data) {
        console.warn('[CommercialSummaryTab] API returned no data:', response);
        return;
      }

      const data = response.data;
      setAssessmentconclusionViewData(data);
      setAssessmentConclusionData(data);
      console.log('[CommercialSummaryTab] Assessment conclusion data populated');
    } catch (error) {
      console.error('[CommercialSummaryTab] Error fetching assessment conclusion:', error);
      throw error;
    }
  };

  // ============================================================================
  // Set Assessment Conclusion Data - Matching Angular method
  // ============================================================================

  const setAssessmentConclusionData = (data: Partial<ConclusionViewData>) => {
    console.log('[CommercialSummaryTab] setAssessmentConclusionData called');
    console.log('[CommercialSummaryTab] Assessment Conclusion Data:', JSON.stringify(data, null, 2));

    // Map from assessmentconclusionViewData
    setTowingCharges(Number(data.towingCharges) || 0);
    setFinaltowingCharges(Number(data.towingChargesFinal) || 0);
    setSalvageCharges(Number(data.salvageCharges) || 0);
    setAverageClause(Number(data.averageClause) || 0);
    setCompulsory(Number(data.compulsoryExcess) || 0);
    setVoluntary(Number(data.voluntaryImposedExcess) || 0);

    setObservation(data.observation || '');
    setSurveyDetailsContent(data.surveyInspectionDetails || '');
    setNotesContent(data.notes || '');
    setConcludingRemarkContent(data.concludingRemark || '');

    // Set metalRate and assessmentRate
    const newMetalRate = data.metalPartPercent != null ? Number(data.metalPartPercent) : 0;
    const newAssessmentRate = data.assessmentpercent != null ? Number(data.assessmentpercent) : 0;

    setMetalRate(newMetalRate);
    setAssessmentRate(newAssessmentRate);

    console.log('[CommercialSummaryTab] Populated Rates:', {
      metalRate: newMetalRate,
      assessmentRate: newAssessmentRate,
      apiMetalPartPercent: data.metalPartPercent,
      apiAssessmentpercent: data.assessmentpercent,
    });

    console.log('[CommercialSummaryTab] Populated Data:', {
      towingCharges: Number(data.towingCharges) || 0,
      finaltowingCharges: Number(data.towingChargesFinal) || 0,
      salvageCharges: Number(data.salvageCharges) || 0,
      averageClause: Number(data.averageClause) || 0,
      Compulsory: Number(data.compulsoryExcess) || 0,
      Voluntary: Number(data.voluntaryImposedExcess) || 0,
      metalRate: newMetalRate,
      assessmentRate: newAssessmentRate,
    });
  };

  // ============================================================================
  // Update Functions - Matching Angular methods
  // ============================================================================

  const updateSalvageCharges = () => {
    console.log('[CommercialSummaryTab] updateSalvageCharges called');
    const metalParts = totalAssessmentData?.totalMetalParts || 0;
    const metalGst = totalAssessmentData?.totalMetalGst || 0;
    const newSalvageCharges = ((metalParts + metalGst) * (metalRate || 0)) / 100;
    setSalvageCharges(newSalvageCharges);
    console.log('[CommercialSummaryTab] Updated salvageCharges:', newSalvageCharges, 'metalRate:', metalRate);
  };

  const updateAverageClause = () => {
    console.log('[CommercialSummaryTab] updateAverageClause called');
    const newAverageClause = (subTotal * (assessmentRate || 0)) / 100;
    setAverageClause(newAverageClause);
    console.log('[CommercialSummaryTab] Updated averageClause:', newAverageClause, 'assessmentRate:', assessmentRate);
  };

  // ============================================================================
  // Save Function - Matching Angular logDataAsJson method
  // ============================================================================

  const formatAsHtmlList = (content: string): string => {
    if (!content) return '<p></p>';
    const items = content
      .split(/[\n.]+/)
      .map((item) => item.trim())
      .filter((item) => item);
    return `<p>${items}</p>`;
  };

  const logDataAsJson = async () => {
    console.log('[CommercialSummaryTab] logDataAsJson called');
    setSaving(true);

    try {
      // Format text fields as HTML lists
      const observationHtml = formatAsHtmlList(observation);
      const surveyDetailsHtml = formatAsHtmlList(surveyDetailsContent);
      const notesHtml = formatAsHtmlList(notesContent);
      const concludingRemarkHtml = formatAsHtmlList(concludingRemarkContent);

      // Estimate Details Calculations (aligned with HTML)
      const totalEstParts = (totalAssessmentData?.totalEstimated || 0) + (totalAssessmentData?.totalGst || 0);
      const paintMaterial25 =
        ((labourAssessmentData?.totalPaintEstimate || 0) + (labourAssessmentData?.totalPaintEstimateGst || 0)) *
        (25 / 100);
      const accidentalLabour = (labourAssessmentData?.totalEstimated || 0) + (labourAssessmentData?.totalEstimateGst || 0);
      const paintLabour75 =
        ((labourAssessmentData?.totalPaintEstimate || 0) + (labourAssessmentData?.totalPaintEstimateGst || 0)) *
        (75 / 100);
      const totalEstimate = totalEstParts + paintMaterial25 + accidentalLabour + paintLabour75;

      // Assessment Summary Calculations (aligned with HTML)
      const paintMaterial25Depreciation =
        totalAssessmentData?.policyType === 'Normal' ? (labourAssessmentData?.totalPaint25Part || 0) / 2 : 0;
      const paintMaterial25ActualAllowed = (labourAssessmentData?.totalPaint25Part || 0) - paintMaterial25Depreciation;
      const paintMaterial25GST =
        totalAssessmentData?.policyType === 'Normal'
          ? (labourAssessmentData?.totalGstPaint25Part || 0) / 2
          : labourAssessmentData?.totalGstPaint25Part || 0;
      const paintMaterial25Assessed = (labourAssessmentData?.totalPaint25Part || 0) + paintMaterial25GST;

      const accidentalLabourAssessed =
        (labourAssessmentData?.totalAllowedLabourT || 0) + (labourAssessmentData?.totalLabourGstT || 0);
      const paintLabour75Assessed =
        (labourAssessmentData?.totalPaint75Labour || 0) + (labourAssessmentData?.totalGstPaint75Labour || 0);

      const grossLossAssesedGrossAllowed =
        (totalAssessmentData?.totalAllowed || 0) +
        (labourAssessmentData?.totalPaint25Part || 0) +
        (labourAssessmentData?.totalAllowedLabourT || 0) +
        (labourAssessmentData?.totalPaint75Labour || 0);
      const grossLossAssesedDepreciation = (totalAssessmentData?.totalExDep || 0) + paintMaterial25Depreciation;
      const grossLossAssesedActualAllowed =
        (totalAssessmentData?.totalExAllowed || 0) +
        paintMaterial25ActualAllowed +
        (labourAssessmentData?.totalAllowedLabourT || 0) +
        (labourAssessmentData?.totalPaint75Labour || 0);
      const grossLossAssesedAppliedGST =
        (totalAssessmentData?.totalExTax || 0) +
        paintMaterial25GST +
        (labourAssessmentData?.totalLabourGstT || 0) +
        (labourAssessmentData?.totalGstPaint75Labour || 0);
      const grossLossAssesedAssessed =
        (totalAssessmentData?.totalAssessed || 0) +
        paintMaterial25Assessed +
        accidentalLabourAssessed +
        paintLabour75Assessed;

      const imt23Deduction =
        ((totalAssessmentData?.totalTaxPaid || 0) +
          (labourAssessmentData?.totalPaint25Part || 0) +
          (labourAssessmentData?.totalGstPaint25Part || 0) +
          (labourAssessmentData?.totalPaint75Labour || 0) +
          (labourAssessmentData?.totalGstPaint75Labour || 0)) /
        2;

      // Construct JSON object with original field names
      const inspectionData = {
        // Estimate Details
        totalEstParts,
        paintMaterial25,
        accidentalLabour,
        paintLabour75,
        totalEstimate,
        towingCharges: towingCharges || 0,
        grandTotal,

        // Assessment Summary
        totalEstPartsGrossAllowed: totalAssessmentData?.totalAllowed || 0,
        totalEstPartsDepreciation: totalAssessmentData?.totalExDep || 0,
        totalEstPartsActualAllowed: totalAssessmentData?.totalExAllowed || 0,
        totalEstPartsGST: totalAssessmentData?.totalExTax || 0,
        totalEstPartsAssessed: totalAssessmentData?.totalAssessed || 0,

        paintMaterial25GrossAllowed: labourAssessmentData?.totalPaint25Part || 0,
        paintMaterial25Depreciation,
        paintMaterial25ActualAllowed,
        paintMaterial25GST,
        paintMaterial25Assessed,

        accidentalLabourGrossAllowed: labourAssessmentData?.totalAllowedLabourT || 0,
        accidentalLabourDepreciation: 0,
        accidentalLabourActualAllowed: labourAssessmentData?.totalAllowedLabourT || 0,
        accidentalLabourGST: labourAssessmentData?.totalLabourGstT || 0,
        accidentalLabourAssessed,

        paintLabour75GrossAllowed: labourAssessmentData?.totalPaint75Labour || 0,
        paintLabour75Depreciation: 0,
        paintLabour75ActualAllowed: labourAssessmentData?.totalPaint75Labour || 0,
        paintLabour75GST: labourAssessmentData?.totalGstPaint75Labour || 0,
        paintLabour75Assessed,

        // Gross Loss Assessed
        grossLossAssesedGrossAllowed,
        grossLossAssesedDepreciation,
        grossLossAssesedActualAllowed,
        grossLossAssesedAppliedGST,
        grossLossAssesedAssessed,

        // Additional Fields
        towingChargesFinal: finaltowingCharges || 0,
        imt23Deduction,
        salvageCharges: salvageCharges || 0,
        subTotal,
        averageClause: averageClause || 0,
        compulsoryExcess: Compulsory || 0,
        voluntaryImposedExcess: Voluntary || 0,
        netLossAssessed,
        cashlessStatus: assessmentconclusionViewData.cashlessStatus || 'Yes',
        metalPartPercent: metalRate || 0,
        assessmentpercent: assessmentRate || 0,

        // IMT-21 Components
        halfIMT21I: totalAssessmentData?.totalTaxPaid || 0,
        halfIMT21II:
          (labourAssessmentData?.totalPaint25Part || 0) +
          (labourAssessmentData?.totalGstPaint25Part || 0) +
          (labourAssessmentData?.totalPaint75Labour || 0) +
          (labourAssessmentData?.totalGstPaint75Labour || 0),

        // Text Fields
        observation: observationHtml,
        surveyInspectionDetails: surveyDetailsHtml,
        notes: notesHtml,
        concludingRemark: concludingRemarkHtml,

        // Identifiers
        companyGenId,
        insurenceGenId,
      };

      console.log('[CommercialSummaryTab] --- Inspection Form Data (Structured JSON) ---');
      console.log(JSON.stringify(inspectionData, null, 2));

      // Save the data
      await saveAssessmentData(inspectionData);
    } catch (error) {
      console.error('[CommercialSummaryTab] Error in logDataAsJson:', error);
      toast.error('Error saving assessment data. Check console for details.');
    } finally {
      setSaving(false);
    }
  };

  const saveAssessmentData = async (data: any) => {
    console.log('[CommercialSummaryTab] saveAssessmentData called');
    try {
      const response = await assessmentConclusionService.saveConclusionAssessment(data);
      console.log('[CommercialSummaryTab] Save Assessment API Response:', response);

      if (response.httpStatus === 'SUCCESS') {
        toast.success('Assessment data saved successfully!');
        if (showToast) showToast('Assessment data saved successfully!');
      } else {
        toast.error('Failed to save assessment data');
      }
    } catch (error) {
      console.error('[CommercialSummaryTab] Error saving assessment data:', error);
      toast.error('Failed to save assessment data. Check console for details.');
      throw error;
    }
  };

  // ============================================================================
  // Render
  // ============================================================================

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mainassesment pb-8">
      {/* Container matching Angular layout */}
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* ======================================================================
              ESTIMATE DETAILS TABLE
              ====================================================================== */}
          <table className="estimate border-collapse w-full text-sm">
            <thead>
              <tr className="estimate-header bg-purple-600 text-white">
                <th colSpan={2} className="p-3 text-center">
                  <h2 className="text-lg">ESTIMATE DETAILS</h2>
                </th>
              </tr>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="p-2 text-left border border-gray-300 dark:border-gray-600">Description</th>
                <th className="p-2 text-right border border-gray-300 dark:border-gray-600">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Total Est. Parts</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {((totalAssessmentData?.totalEstimated || 0) + (totalAssessmentData?.totalGst || 0)).toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Paint Material (25%)</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    ((labourAssessmentData?.totalPaintEstimate || 0) +
                      (labourAssessmentData?.totalPaintEstimateGst || 0)) *
                    (25 / 100)
                  ).toFixed(2)}
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Accidental Labour</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {((labourAssessmentData?.totalEstimated || 0) + (labourAssessmentData?.totalEstimateGst || 0)).toFixed(
                    2
                  )}
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Paint Labour (75%)</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    ((labourAssessmentData?.totalPaintEstimate || 0) +
                      (labourAssessmentData?.totalPaintEstimateGst || 0)) *
                    (75 / 100)
                  ).toFixed(2)}
                </td>
              </tr>
              <tr className="total-estimate bg-yellow-100 dark:bg-yellow-900">
                <td className="p-2 border border-gray-300 dark:border-gray-600">
                  <strong>TOTAL ESTIMATE</strong>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>
                    {(
                      (totalAssessmentData?.totalEstimated || 0) +
                      (totalAssessmentData?.totalGst || 0) +
                      ((labourAssessmentData?.totalPaintEstimate || 0) +
                        (labourAssessmentData?.totalPaintEstimateGst || 0)) *
                        (25 / 100) +
                      (labourAssessmentData?.totalEstimated || 0) +
                      (labourAssessmentData?.totalEstimateGst || 0) +
                      ((labourAssessmentData?.totalPaintEstimate || 0) +
                        (labourAssessmentData?.totalPaintEstimateGst || 0)) *
                        (75 / 100)
                    ).toFixed(2)}
                  </strong>
                </td>
              </tr>
              <tr className="highlight-yellow bg-yellow-200 dark:bg-yellow-800">
                <td className="p-2 border border-gray-300 dark:border-gray-600">Towing Charges</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <input
                    type="number"
                    value={towingCharges}
                    onChange={(e) => setTowingCharges(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right bg-transparent border-0"
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="border border-gray-300 dark:border-gray-600" style={{ height: '200px' }}>
                  {/* Empty space */}
                </td>
              </tr>
              <tr>
                <td
                  colSpan={2}
                  className="p-2 text-right border border-gray-300 dark:border-gray-600 bg-gray-200 dark:bg-gray-700"
                >
                  <strong className="text-lg">{grandTotal.toFixed(2)}</strong>
                </td>
              </tr>
            </tbody>
          </table>

          {/* ======================================================================
              ASSESSMENT SUMMARY TABLE
              ====================================================================== */}
          <table className="assessment border-collapse w-full text-xs">
            <thead>
              <tr className="assessment-header bg-purple-600 text-white">
                <th colSpan={6} className="p-3 text-center">
                  <h2 className="text-lg">ASSESSMENT SUMMARY</h2>
                </th>
              </tr>
              <tr className="assessment-header bg-purple-700 text-white">
                <th className="p-2 text-left border border-gray-400">Description</th>
                <th className="p-2 text-right border border-gray-400">Gross Allowed (₹)</th>
                <th className="p-2 text-right border border-gray-400">Depreciation (₹)</th>
                <th className="p-2 text-right border border-gray-400">Actual Allowed (₹)</th>
                <th className="p-2 text-right border border-gray-400">Applied GST (₹)</th>
                <th className="p-2 text-right border border-gray-400">Assessed (₹)</th>
              </tr>
            </thead>
            <tbody>
              {/* Total Parts Allowed [A] */}
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Total Parts Allowed [A]</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.totalAllowed || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.totalExDep || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.totalExAllowed || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.totalExTax || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.totalAssessed || 0).toFixed(2)}
                </td>
              </tr>

              {/* Paint Material (25%) */}
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Paint Material (25%)</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalPaint25Part || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.policyType === 'Normal'
                    ? (labourAssessmentData?.totalPaint25Part || 0) / 2
                    : 0
                  ).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    (labourAssessmentData?.totalPaint25Part || 0) -
                    (totalAssessmentData?.policyType === 'Normal'
                      ? (labourAssessmentData?.totalPaint25Part || 0) / 2
                      : 0)
                  ).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(totalAssessmentData?.policyType === 'Normal'
                    ? (labourAssessmentData?.totalGstPaint25Part || 0) / 2
                    : labourAssessmentData?.totalGstPaint25Part || 0
                  ).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    (labourAssessmentData?.totalPaint25Part || 0) +
                    (totalAssessmentData?.policyType === 'Normal'
                      ? (labourAssessmentData?.totalGstPaint25Part || 0) / 2
                      : labourAssessmentData?.totalGstPaint25Part || 0)
                  ).toFixed(2)}
                </td>
              </tr>

              {/* Total Accidental Lab [B] */}
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Total Accidental Lab [B]</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalAllowedLabourT || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">{(0).toFixed(2)}</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalAllowedLabourT || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalLabourGstT || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    (labourAssessmentData?.totalAllowedLabourT || 0) + (labourAssessmentData?.totalLabourGstT || 0)
                  ).toFixed(2)}
                </td>
              </tr>

              {/* Paint Labour (75%) */}
              <tr>
                <td className="p-2 border border-gray-300 dark:border-gray-600">Paint Labour (75%)</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalPaint75Labour || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">{(0).toFixed(2)}</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalPaint75Labour || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(labourAssessmentData?.totalGstPaint75Labour || 0).toFixed(2)}
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    (labourAssessmentData?.totalPaint75Labour || 0) + (labourAssessmentData?.totalGstPaint75Labour || 0)
                  ).toFixed(2)}
                </td>
              </tr>

              {/* Gross Loss Assessed */}
              <tr className="total-estimate bg-yellow-100 dark:bg-yellow-900">
                <td className="p-2 border border-gray-300 dark:border-gray-600">
                  <strong>Gross loss Assessed</strong>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>
                    ₹{' '}
                    {(
                      (totalAssessmentData?.totalAllowed || 0) +
                      (labourAssessmentData?.totalPaint25Part || 0) +
                      (labourAssessmentData?.totalAllowedLabourT || 0) +
                      (labourAssessmentData?.totalPaint75Labour || 0)
                    ).toFixed(2)}
                  </strong>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>
                    ₹{' '}
                    {(
                      (totalAssessmentData?.totalExDep || 0) +
                      (totalAssessmentData?.policyType === 'Normal'
                        ? (labourAssessmentData?.totalPaint25Part || 0) / 2
                        : 0)
                    ).toFixed(2)}
                  </strong>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>
                    ₹{' '}
                    {(
                      (totalAssessmentData?.totalExAllowed || 0) +
                      ((labourAssessmentData?.totalPaint25Part || 0) -
                        (totalAssessmentData?.policyType === 'Normal'
                          ? (labourAssessmentData?.totalPaint25Part || 0) / 2
                          : 0)) +
                      (labourAssessmentData?.totalAllowedLabourT || 0) +
                      (labourAssessmentData?.totalPaint75Labour || 0)
                    ).toFixed(2)}
                  </strong>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>
                    ₹{' '}
                    {(
                      (totalAssessmentData?.totalExTax || 0) +
                      (totalAssessmentData?.policyType === 'Normal'
                        ? (labourAssessmentData?.totalGstPaint25Part || 0) / 2
                        : labourAssessmentData?.totalGstPaint25Part || 0) +
                      (labourAssessmentData?.totalLabourGstT || 0) +
                      (labourAssessmentData?.totalGstPaint75Labour || 0)
                    ).toFixed(2)}
                  </strong>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>
                    ₹{' '}
                    {(
                      (totalAssessmentData?.totalAssessed || 0) +
                      (labourAssessmentData?.totalPaint25Part || 0) +
                      (totalAssessmentData?.policyType === 'Normal'
                        ? (labourAssessmentData?.totalGstPaint25Part || 0) / 2
                        : labourAssessmentData?.totalGstPaint25Part || 0) +
                      (labourAssessmentData?.totalAllowedLabourT || 0) +
                      (labourAssessmentData?.totalLabourGstT || 0) +
                      (labourAssessmentData?.totalPaint75Labour || 0) +
                      (labourAssessmentData?.totalGstPaint75Labour || 0)
                    ).toFixed(2)}
                  </strong>
                </td>
              </tr>

              {/* Add: Towing Charges */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600"></td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">Add: Towing Charges</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600 highlight-yellow bg-yellow-200 dark:bg-yellow-800">
                  <input
                    type="number"
                    value={finaltowingCharges}
                    onChange={(e) => setFinaltowingCharges(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right bg-transparent border-0"
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
              </tr>

              {/* Less: IMT-23 Deduction */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600 text-xs">
                  Half of IMT-21 Parts [{(totalAssessmentData?.totalTaxPaid || 0).toFixed(2)}] + [
                  {(
                    (labourAssessmentData?.totalPaint25Part || 0) +
                    (labourAssessmentData?.totalGstPaint25Part || 0) +
                    (labourAssessmentData?.totalPaint75Labour || 0) +
                    (labourAssessmentData?.totalGstPaint75Labour || 0)
                  ).toFixed(2)}
                  ]
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">Less: IMT-23 Deduction</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {(
                    ((totalAssessmentData?.totalTaxPaid || 0) +
                      (labourAssessmentData?.totalPaint25Part || 0) +
                      (labourAssessmentData?.totalGstPaint25Part || 0) +
                      (labourAssessmentData?.totalPaint75Labour || 0) +
                      (labourAssessmentData?.totalGstPaint75Labour || 0)) /
                    2
                  ).toFixed(2)}
                </td>
              </tr>

              {/* Less: Salvage */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600 text-center text-xs">
                  <div className="flex items-center justify-center gap-2">
                    <span>Remark: only for metal parts @</span>
                    <input
                      type="number"
                      value={metalRate}
                      onChange={(e) => {
                        setMetalRate(parseFloat(e.target.value) || 0);
                        updateSalvageCharges();
                      }}
                      className="w-20 px-2 py-1 text-right border border-gray-300 bg-orange-100 dark:bg-orange-900"
                      step="0.01"
                      min="0"
                      max="100"
                    />
                    <span>%</span>
                  </div>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">Less: Salvage Charges</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600 highlight-yellow bg-yellow-200 dark:bg-yellow-800">
                  <input
                    type="number"
                    value={salvageCharges}
                    onChange={(e) => setSalvageCharges(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right bg-transparent border-0"
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
              </tr>

              {/* Sub Total */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600"></td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">Sub-Total (after above)</td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  {subTotal.toFixed(2)}
                </td>
              </tr>

              {/* Less: Average Clause */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600 text-center text-xs">
                  <div className="flex items-center justify-center gap-2">
                    <span>Remark: of the assessment @</span>
                    <input
                      type="number"
                      value={assessmentRate}
                      onChange={(e) => {
                        setAssessmentRate(parseFloat(e.target.value) || 0);
                        updateAverageClause();
                      }}
                      className="w-20 px-2 py-1 text-right border border-gray-300 bg-orange-100 dark:bg-orange-900"
                      step="0.01"
                      min="0"
                      max="100"
                    />
                    <span>%</span>
                  </div>
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  Less: Average Clause (if any)
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600 highlight-yellow bg-yellow-200 dark:bg-yellow-800">
                  <input
                    type="number"
                    value={averageClause}
                    onChange={(e) => setAverageClause(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right bg-transparent border-0"
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
              </tr>

              {/* Less: Compulsory Excess */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600"></td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  Less: Compulsory Excess
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600 highlight-pink bg-pink-200 dark:bg-pink-900">
                  <input
                    type="number"
                    value={Compulsory}
                    onChange={(e) => setCompulsory(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right bg-transparent border-0"
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
              </tr>

              {/* Less: Voluntary / Imposed Excess */}
              <tr>
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600"></td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  Less: Voluntary / Imposed Excess
                </td>
                <td className="p-2 text-right border border-gray-300 dark:border-gray-600 highlight-pink bg-pink-200 dark:bg-pink-900">
                  <input
                    type="number"
                    value={Voluntary}
                    onChange={(e) => setVoluntary(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 text-right bg-transparent border-0"
                    placeholder="0.00"
                    step="0.01"
                  />
                </td>
              </tr>

              {/* Net Loss Assessed */}
              <tr className="net-loss bg-green-100 dark:bg-green-900">
                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-600 highlight-green">
                  <strong>Cashless Status: {assessmentconclusionViewData.cashlessStatus || 'Yes'}</strong>
                </td>
                <td colSpan={2} className="p-2 text-right border border-gray-300 dark:border-gray-600">
                  <strong>NET LOSS ASSESSED: ₹ {netLossAssessed.toFixed(2)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ======================================================================
          TEXT FIELDS SECTION - Matching Angular styling
          ====================================================================== */}
      <div className="w-full mx-auto p-6 bg-slate-50 dark:bg-slate-900 flex flex-col gap-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-6">
          <h1 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            OBSERVATION & FINDINGS
          </h1>
          <RichTextEditor
            content={observation}
            onChange={setObservation}
            placeholder="Enter observations and findings..."
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-6">
          <h1 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            SURVEY / INSPECTION DETAILS
          </h1>
          <RichTextEditor
            content={surveyDetailsContent}
            onChange={setSurveyDetailsContent}
            placeholder="Enter survey/inspection details..."
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-6">
          <h1 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            NOTES
          </h1>
          <RichTextEditor
            content={notesContent}
            onChange={setNotesContent}
            placeholder="Enter notes..."
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 p-6">
          <h1 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            CONCLUDING REMARK
          </h1>
          <RichTextEditor
            content={concludingRemarkContent}
            onChange={setConcludingRemarkContent}
            placeholder="Enter concluding remarks..."
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-6">
          <Button
            onClick={logDataAsJson}
            disabled={saving}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all hover:scale-105"
          >
            <Save className="w-5 h-5 mr-2" />
            {saving ? 'Submitting...' : 'Submit'}
          </Button>
        </div>
      </div>
    </div>
  );
}