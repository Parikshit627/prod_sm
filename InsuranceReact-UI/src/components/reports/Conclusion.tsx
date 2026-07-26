import React, { useEffect, useState, useMemo } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent } from '../ui/card';
import { assessmentConclusionService } from '../../services/assessment-conclusion-service';

console.log('[Conclusion] Component initialized');

// Interfaces
interface LabourAssessmentData {
    totalPaint25Part: number;
    totalGstPaint25Part: number;
    totalEstimated: number;
    totalEstimateGst: number;
    totalAllowedLabourT: number;
    totalLabourGstT: number;
    totalPaint75Labour: number;
    totalGstPaint75Labour: number;
    totalPaintEstimate?: number;
    totalPaintEstimateGst?: number;
    paintMaterial25Depreciation: number;
    accidentalLabourDepreciation: number;
    paintLabour75Depreciation: number;
    paintMaterial25ActualAllowed: number;
    accidentalLabourActualAllowed: number;
    paintLabour75ActualAllowed: number;
}

interface TotalAssessmentData {
    totalEstimated: number;
    totalExTax: number;
    totalAllowed: number;
    totalExDep: number;
    totalExAllowed: number;
    totalAssessed: number;
    totalTaxPaid: number;
    totalMetalParts: number;
    totalMetalGst: number;
    totalGst?: number;
    policyType: 'Normal' | 'NonNormal';
}

interface ConclusionProps {
    showToast: (message: string, duration?: number) => void;
}

export function Conclusion({ showToast }: ConclusionProps) {
    console.log('[Conclusion] Component rendered');

    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);

    // Data States
    const [labourAssessmentData, setLabourAssessmentData] = useState<LabourAssessmentData>({
        totalPaint25Part: 0,
        totalGstPaint25Part: 0,
        totalEstimated: 0,
        totalEstimateGst: 0,
        totalAllowedLabourT: 0,
        totalLabourGstT: 0,
        totalPaint75Labour: 0,
        totalGstPaint75Labour: 0,
        paintMaterial25Depreciation: 0,
        accidentalLabourDepreciation: 0,
        paintLabour75Depreciation: 0,
        paintMaterial25ActualAllowed: 0,
        accidentalLabourActualAllowed: 0,
        paintLabour75ActualAllowed: 0,
    });

    const [totalAssessmentData, setTotalAssessmentData] = useState<TotalAssessmentData>({
        totalEstimated: 0,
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

    // Input States
    const [metalRate, setMetalRate] = useState(0);
    const [assessmentRate, setAssessmentRate] = useState(0);
    const [towingCharges, setTowingCharges] = useState(0);
    const [averageClause, setAverageClause] = useState(0);
    const [salvageCharges, setSalvageCharges] = useState(0);
    const [finaltowingCharges, setFinaltowingCharges] = useState(0);
    const [voluntaryExcess, setVoluntaryExcess] = useState(0);
    const [compulsoryExcess, setCompulsoryExcess] = useState(0);
    const [cashlessStatus, setCashlessStatus] = useState('Yes');

    // Text Fields
    const [observation, setObservation] = useState('');
    const [surveyDetailsContent, setSurveyDetailsContent] = useState('');
    const [notesContent, setNotesContent] = useState('');
    const [concludingRemarkContent, setConcludingRemarkContent] = useState('');

    const companyGenId = localStorage.getItem('companyGenId') || "admin@allied.co.in";
    const insurenceGenId = localStorage.getItem('insurenceGenId') || "1466";

    /**
     * Calculate Grand Total
     */
    const grandTotal = useMemo(() => {
        console.log('[Conclusion] Calculating grandTotal');
        return (
            (totalAssessmentData.totalEstimated || 0) +
            (totalAssessmentData.totalGst || 0) +
            ((labourAssessmentData.totalPaintEstimate || 0) + (labourAssessmentData.totalPaintEstimateGst || 0)) * 0.25 +
            ((labourAssessmentData.totalEstimated || 0) + (labourAssessmentData.totalEstimateGst || 0)) +
            ((labourAssessmentData.totalPaintEstimate || 0) + (labourAssessmentData.totalPaintEstimateGst || 0)) * 0.75 +
            (towingCharges || 0)
        );
    }, [totalAssessmentData, labourAssessmentData, towingCharges]);

    /**
     * Calculate Sub Total
     */
    const subTotal = useMemo(() => {
        console.log('[Conclusion] Calculating subTotal');
        return (
            (totalAssessmentData.totalAssessed || 0) +
            (labourAssessmentData.paintMaterial25ActualAllowed || 0) +
            (labourAssessmentData.totalGstPaint25Part || 0) +
            (labourAssessmentData.accidentalLabourActualAllowed || 0) +
            (labourAssessmentData.totalLabourGstT || 0) +
            (labourAssessmentData.paintLabour75ActualAllowed || 0) +
            (labourAssessmentData.totalGstPaint75Labour || 0) +
            (finaltowingCharges || 0)
        ) - (
                (salvageCharges || 0) +
                ((totalAssessmentData.totalTaxPaid || 0) +
                    (labourAssessmentData.totalPaint25Part || 0) +
                    (labourAssessmentData.totalGstPaint25Part || 0) +
                    (labourAssessmentData.totalPaint75Labour || 0) +
                    (labourAssessmentData.totalGstPaint75Labour || 0)) / 2
            );
    }, [totalAssessmentData, labourAssessmentData, finaltowingCharges, salvageCharges]);

    /**
     * Calculate Net Loss Assessed
     */
    const netLossAssessed = useMemo(() => {
        console.log('[Conclusion] Calculating netLossAssessed');
        return (
            subTotal -
            (averageClause || 0) -
            (compulsoryExcess || 0) -
            (voluntaryExcess || 0)
        );
    }, [subTotal, averageClause, compulsoryExcess, voluntaryExcess]);

    /**
     * Update Salvage Charges when Metal Rate changes
     */
    useEffect(() => {
        console.log('[Conclusion] Updating salvage charges based on metal rate');
        const metalParts = totalAssessmentData.totalMetalParts || 0;
        const metalGst = totalAssessmentData.totalMetalGst || 0;
        setSalvageCharges(((metalParts + metalGst) * (metalRate || 0)) / 100);
    }, [metalRate, totalAssessmentData.totalMetalParts, totalAssessmentData.totalMetalGst]);

    /**
     * Update Average Clause when Assessment Rate changes
     */
    useEffect(() => {
        console.log('[Conclusion] Updating average clause based on assessment rate');
        setAverageClause((subTotal * (assessmentRate || 0)) / 100);
    }, [assessmentRate, subTotal]);

    /**
     * Fetch Labour Assessment Data
     */
    const fetchLabourAssessment = async () => {
        console.log('[Conclusion] Fetching labour assessment data');
        try {
            const response = await assessmentConclusionService.getCalculationLabourTotal({
                companyGenId,
                insurenceGenId,
            });

            console.log('[Conclusion] ✅ Labour assessment data:', response.data);
            if (response.data) {
                setLabourAssessmentData(prev => ({ ...prev, ...response.data }));
            }
        } catch (error) {
            console.error('[Conclusion] ❌ Error fetching labour assessment:', error);
            showToast('Failed to load labour assessment data');
        }
    };

    /**
     * Fetch Total Assessment Data
     */
    const fetchTotalAssessment = async () => {
        console.log('[Conclusion] Fetching total assessment data');
        try {
            const response = await assessmentConclusionService.getFindCalculationTotal({
                companyGenId,
                insurenceGenId,
            });

            console.log('[Conclusion] ✅ Total assessment data:', response.data);
            if (response.data) {
                setTotalAssessmentData(prev => ({ ...prev, ...response.data }));
            }
        } catch (error) {
            console.error('[Conclusion] ❌ Error fetching total assessment:', error);
            showToast('Failed to load total assessment data');
        }
    };

    /**
     * Fetch Assessment Conclusion View Data
     */
    const fetchAssessmentConclusion = async () => {
        console.log('[Conclusion] Fetching assessment conclusion view');
        try {
            const response = await assessmentConclusionService.getConclusionView({
                companyGenId,
                insurenceGenId,
            });

            console.log('[Conclusion] ✅ Conclusion view data:', response.data);
            if (response.data) {
                const data = response.data;

                // Set text fields (strip HTML tags)
                setObservation(data.observation?.replace(/<[^>]*>/g, '') || '');
                setSurveyDetailsContent(data.surveyInspectionDetails?.replace(/<[^>]*>/g, '') || '');
                setNotesContent(data.notes?.replace(/<[^>]*>/g, '') || '');
                setConcludingRemarkContent(data.concludingRemark?.replace(/<[^>]*>/g, '') || '');

                // Set numeric fields
                setTowingCharges(Number(data.towingCharges) || 0);
                setFinaltowingCharges(Number(data.towingChargesFinal) || 0);
                setSalvageCharges(Number(data.salvageCharges) || 0);
                setAverageClause(Number(data.averageClause) || 0);
                setCompulsoryExcess(Number(data.compulsoryExcess) || 0);
                setVoluntaryExcess(Number(data.voluntaryImposedExcess) || 0);
                setMetalRate(Number(data.metalPartPercent) || 0);
                setAssessmentRate(Number(data.assessmentpercent) || 0);
                setCashlessStatus(data.cashlessStatus || 'Yes');

                setIsSaved(true);
            }
        } catch (error) {
            console.error('[Conclusion] ❌ Error fetching assessment conclusion:', error);
            showToast('Failed to load saved conclusion data');
        }
    };

    /**
     * Save Assessment Conclusion
     */
    const saveAssessmentConclusion = async () => {
        console.log('[Conclusion] Saving assessment conclusion');
        try {
            setLoading(true);

            // Calculate all required fields
            const totalEstParts = (totalAssessmentData.totalEstimated || 0) + (totalAssessmentData.totalGst || 0);
            const paintMaterial25 = ((labourAssessmentData.totalPaintEstimate || 0) + (labourAssessmentData.totalPaintEstimateGst || 0)) * 0.25;
            const accidentalLabour = (labourAssessmentData.totalEstimated || 0) + (labourAssessmentData.totalEstimateGst || 0);
            const paintLabour75 = ((labourAssessmentData.totalPaintEstimate || 0) + (labourAssessmentData.totalPaintEstimateGst || 0)) * 0.75;
            const totalEstimate = totalEstParts + paintMaterial25 + accidentalLabour + paintLabour75;

            const paintMaterial25Depreciation = totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalPaint25Part || 0) / 2 : 0;
            const paintMaterial25ActualAllowed = (labourAssessmentData.totalPaint25Part || 0) - paintMaterial25Depreciation;
            const paintMaterial25GST = totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalGstPaint25Part || 0) / 2 : (labourAssessmentData.totalGstPaint25Part || 0);
            const paintMaterial25Assessed = (labourAssessmentData.totalPaint25Part || 0) + paintMaterial25GST;

            const accidentalLabourAssessed = (labourAssessmentData.totalAllowedLabourT || 0) + (labourAssessmentData.totalLabourGstT || 0);
            const paintLabour75Assessed = (labourAssessmentData.totalPaint75Labour || 0) + (labourAssessmentData.totalGstPaint75Labour || 0);

            const grossLossAssesedGrossAllowed = (totalAssessmentData.totalAllowed || 0) +
                (labourAssessmentData.totalPaint25Part || 0) +
                (labourAssessmentData.totalAllowedLabourT || 0) +
                (labourAssessmentData.totalPaint75Labour || 0);
            const grossLossAssesedDepreciation = (totalAssessmentData.totalExDep || 0) + paintMaterial25Depreciation;
            const grossLossAssesedActualAllowed = (totalAssessmentData.totalExAllowed || 0) +
                paintMaterial25ActualAllowed +
                (labourAssessmentData.totalAllowedLabourT || 0) +
                (labourAssessmentData.totalPaint75Labour || 0);
            const grossLossAssesedAppliedGST = (totalAssessmentData.totalExTax || 0) +
                paintMaterial25GST +
                (labourAssessmentData.totalLabourGstT || 0) +
                (labourAssessmentData.totalGstPaint75Labour || 0);
            const grossLossAssesedAssessed = (totalAssessmentData.totalAssessed || 0) +
                paintMaterial25Assessed +
                accidentalLabourAssessed +
                paintLabour75Assessed;

            const imt23Deduction = ((totalAssessmentData.totalTaxPaid || 0) +
                (labourAssessmentData.totalPaint25Part || 0) +
                (labourAssessmentData.totalGstPaint25Part || 0) +
                (labourAssessmentData.totalPaint75Labour || 0) +
                (labourAssessmentData.totalGstPaint75Labour || 0)) / 2;

            const payload = {
                // Estimate Details
                totalEstParts: totalEstParts,
                paintMaterial25: paintMaterial25,
                accidentalLabour: accidentalLabour,
                paintLabour75: paintLabour75,
                totalEstimate: totalEstimate,
                towingCharges: towingCharges || 0,
                grandTotal: grandTotal,

                // Assessment Summary
                totalEstPartsGrossAllowed: totalAssessmentData.totalAllowed || 0,
                totalEstPartsDepreciation: totalAssessmentData.totalExDep || 0,
                totalEstPartsActualAllowed: totalAssessmentData.totalExAllowed || 0,
                totalEstPartsGST: totalAssessmentData.totalExTax || 0,
                totalEstPartsAssessed: totalAssessmentData.totalAssessed || 0,

                paintMaterial25GrossAllowed: labourAssessmentData.totalPaint25Part || 0,
                paintMaterial25Depreciation: paintMaterial25Depreciation,
                paintMaterial25ActualAllowed: paintMaterial25ActualAllowed,
                paintMaterial25GST: paintMaterial25GST,
                paintMaterial25Assessed: paintMaterial25Assessed,

                accidentalLabourGrossAllowed: labourAssessmentData.totalAllowedLabourT || 0,
                accidentalLabourDepreciation: 0,
                accidentalLabourActualAllowed: labourAssessmentData.totalAllowedLabourT || 0,
                accidentalLabourGST: labourAssessmentData.totalLabourGstT || 0,
                accidentalLabourAssessed: accidentalLabourAssessed,

                paintLabour75GrossAllowed: labourAssessmentData.totalPaint75Labour || 0,
                paintLabour75Depreciation: 0,
                paintLabour75ActualAllowed: labourAssessmentData.totalPaint75Labour || 0,
                paintLabour75GST: labourAssessmentData.totalGstPaint75Labour || 0,
                paintLabour75Assessed: paintLabour75Assessed,

                // Gross Loss Assessed
                grossLossAssesedGrossAllowed: grossLossAssesedGrossAllowed,
                grossLossAssesedDepreciation: grossLossAssesedDepreciation,
                grossLossAssesedActualAllowed: grossLossAssesedActualAllowed,
                grossLossAssesedAppliedGST: grossLossAssesedAppliedGST,
                grossLossAssesedAssessed: grossLossAssesedAssessed,

                // Additional Fields
                towingChargesFinal: finaltowingCharges || 0,
                imt23Deduction: imt23Deduction,
                salvageCharges: salvageCharges || 0,
                subTotal: subTotal,
                averageClause: averageClause || 0,
                compulsoryExcess: compulsoryExcess || 0,
                voluntaryImposedExcess: voluntaryExcess || 0,
                netLossAssessed: netLossAssessed,
                cashlessStatus: cashlessStatus,
                metalPartPercent: metalRate || 0,
                assessmentpercent: assessmentRate || 0,

                // IMT-21 Components
                halfIMT21I: totalAssessmentData.totalTaxPaid || 0,
                halfIMT21II: (labourAssessmentData.totalPaint25Part || 0) +
                    (labourAssessmentData.totalGstPaint25Part || 0) +
                    (labourAssessmentData.totalPaint75Labour || 0) +
                    (labourAssessmentData.totalGstPaint75Labour || 0),

                // Text Fields (formatted as HTML)
                observation: `<p>${observation}</p>`,
                surveyInspectionDetails: `<p>${surveyDetailsContent}</p>`,
                notes: `<p>${notesContent}</p>`,
                concludingRemark: `<p>${concludingRemarkContent}</p>`,

                // Identifiers
                companyGenId: companyGenId,
                insurenceGenId: insurenceGenId,
            };

            console.log('[Conclusion] Save payload:', payload);

            const response = await assessmentConclusionService.saveConclusionAssessment(payload);

            console.log('[Conclusion] ✅ Save response:', response);
            if (response.status === 'success' || response.statusCode === 200) {
                setIsSaved(true);
                showToast('Assessment data saved successfully!');
            }
        } catch (error) {
            console.error('[Conclusion] ❌ Error saving assessment conclusion:', error);
            showToast('Failed to save assessment data');
        } finally {
            setLoading(false);
        }
    };

    // Fetch all data on mount
    useEffect(() => {
        console.log('[Conclusion] Component mounted, fetching data');
        if (companyGenId && insurenceGenId) {
            Promise.all([
                fetchLabourAssessment(),
                fetchTotalAssessment(),
                fetchAssessmentConclusion(),
            ]).then(() => {
                console.log('[Conclusion] ✅ All data fetched successfully');
                setLoading(false);
            }).catch(() => {
                console.error('[Conclusion] ❌ Error fetching data');
                setLoading(false);
            });
        }
    }, [companyGenId, insurenceGenId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading assessment data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6 bg-slate-50 dark:bg-slate-900">
            {/* Estimate Details Table */}
            <Card>
                <CardContent className="p-0">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-blue-600 text-white">
                                <th colSpan={2} className="p-4 text-xl">ESTIMATE DETAILS</th>
                            </tr>
                            <tr className="bg-gray-100 dark:bg-gray-800">
                                <th className="p-3 border border-gray-300 dark:border-gray-700 text-left">Description</th>
                                <th className="p-3 border border-gray-300 dark:border-gray-700 text-right">Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900">
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Total Est. Parts</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.totalEstimated + (totalAssessmentData.totalGst || 0)).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Paint Material (25%)</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(((labourAssessmentData.totalPaintEstimate || 0) + (labourAssessmentData.totalPaintEstimateGst || 0)) * 0.25).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Accidental Labour</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{((labourAssessmentData.totalEstimated || 0) + (labourAssessmentData.totalEstimateGst || 0)).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Paint Labour (75%)</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(((labourAssessmentData.totalPaintEstimate || 0) + (labourAssessmentData.totalPaintEstimateGst || 0)) * 0.75).toFixed(2)}</td>
                            </tr>
                            <tr className="bg-yellow-100 dark:bg-yellow-900/20 font-bold">
                                <td className="p-3 border border-gray-300 dark:border-gray-700">TOTAL ESTIMATE</td>
                                <td className="p-3 border border-gray-300 dark:border-gray-700 text-right font-mono">{grandTotal.toFixed(2)}</td>
                            </tr>
                            <tr className="bg-yellow-50 dark:bg-yellow-900/10">
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Towing Charges</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right">
                                    <Input
                                        type="number"
                                        value={towingCharges}
                                        onChange={(e) => setTowingCharges(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        className="w-full text-right bg-blue-50 dark:bg-blue-900/20 font-mono"
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            {/* Assessment Summary Table */}
            <Card>
                <CardContent className="p-0">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-blue-600 text-white">
                                <th colSpan={6} className="p-4 text-xl">ASSESSMENT SUMMARY</th>
                            </tr>
                            <tr className="bg-gray-100 dark:bg-gray-800">
                                <th className="p-3 border border-gray-300 dark:border-gray-700">Description</th>
                                <th className="p-3 border border-gray-300 dark:border-gray-700">Gross Allowed (₹)</th>
                                <th className="p-3 border border-gray-300 dark:border-gray-700">Depreciation (₹)</th>
                                <th className="p-3 border border-gray-300 dark:border-gray-700">Actual Allowed (₹)</th>
                                <th className="p-3 border border-gray-300 dark:border-gray-700">Applied GST (₹)</th>
                                <th className="p-3 border border-gray-300 dark:border-gray-700">Assessed (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900">
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Total Parts Allowed [A]</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.totalAllowed || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.totalExDep || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.totalExAllowed || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.totalExTax || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.totalAssessed || 0).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Paint Material (25%)</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalPaint25Part || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalPaint25Part / 2) : 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{((labourAssessmentData.totalPaint25Part || 0) - (totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalPaint25Part / 2) : 0)).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalGstPaint25Part / 2) : (labourAssessmentData.totalGstPaint25Part || 0)).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{((labourAssessmentData.totalPaint25Part || 0) + (totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalGstPaint25Part / 2) : (labourAssessmentData.totalGstPaint25Part || 0))).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Total Accidental Lab [B]</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalAllowedLabourT || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">0.00</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalAllowedLabourT || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalLabourGstT || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{((labourAssessmentData.totalAllowedLabourT || 0) + (labourAssessmentData.totalLabourGstT || 0)).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Paint Labour (75%)</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalPaint75Labour || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">0.00</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalPaint75Labour || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(labourAssessmentData.totalGstPaint75Labour || 0).toFixed(2)}</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{((labourAssessmentData.totalPaint75Labour || 0) + (labourAssessmentData.totalGstPaint75Labour || 0)).toFixed(2)}</td>
                            </tr>
                            <tr className="bg-yellow-100 dark:bg-yellow-900/20 font-bold">
                                <td className="p-3 border border-gray-300 dark:border-gray-700">Gross loss Assessed</td>
                                <td className="p-3 border border-gray-300 dark:border-gray-700 text-right font-mono">₹ {((totalAssessmentData.totalAllowed || 0) + (labourAssessmentData.totalPaint25Part || 0) + (labourAssessmentData.totalAllowedLabourT || 0) + (labourAssessmentData.totalPaint75Labour || 0)).toFixed(2)}</td>
                                <td className="p-3 border border-gray-300 dark:border-gray-700 text-right font-mono">₹ {((totalAssessmentData.totalExDep || 0) + (totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalPaint25Part / 2) : 0)).toFixed(2)}</td>
                                <td className="p-3 border border-gray-300 dark:border-gray-700 text-right font-mono">₹ {((totalAssessmentData.totalExAllowed || 0) + ((labourAssessmentData.totalPaint25Part || 0) - (totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalPaint25Part / 2) : 0)) + (labourAssessmentData.totalAllowedLabourT || 0) + (labourAssessmentData.totalPaint75Labour || 0)).toFixed(2)}</td>
                                <td className="p-3 border border-gray-300 dark:border-gray-700 text-right font-mono">₹ {((totalAssessmentData.totalExTax || 0) + (totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalGstPaint25Part / 2) : (labourAssessmentData.totalGstPaint25Part || 0)) + (labourAssessmentData.totalLabourGstT || 0) + (labourAssessmentData.totalGstPaint75Labour || 0)).toFixed(2)}</td>
                                <td className="p-3 border border-gray-300 dark:border-gray-700 text-right font-mono">₹ {((totalAssessmentData.totalAssessed || 0) + (labourAssessmentData.totalPaint25Part || 0) + (totalAssessmentData.policyType === 'Normal' ? (labourAssessmentData.totalGstPaint25Part / 2) : (labourAssessmentData.totalGstPaint25Part || 0)) + (labourAssessmentData.totalAllowedLabourT || 0) + (labourAssessmentData.totalLabourGstT || 0) + (labourAssessmentData.totalPaint75Labour || 0) + (labourAssessmentData.totalGstPaint75Labour || 0)).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td colSpan={4}></td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Add: Towing Charges</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right bg-yellow-50 dark:bg-yellow-900/10">
                                    <Input
                                        type="number"
                                        value={finaltowingCharges}
                                        onChange={(e) => setFinaltowingCharges(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        className="w-full text-right font-mono"
                                    />
                                </td>
                            </tr>
                            <tr>
                                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-700 text-sm">Half of IMT-21 Parts [{(totalAssessmentData.totalTaxPaid || 0).toFixed(2)}] + [{((labourAssessmentData.totalPaint25Part || 0) + (labourAssessmentData.totalGstPaint25Part || 0) + (labourAssessmentData.totalPaint75Labour || 0) + (labourAssessmentData.totalGstPaint75Labour || 0)).toFixed(2)}]</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Less: IMT-23 Deduction</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{(((totalAssessmentData.totalTaxPaid || 0) + (labourAssessmentData.totalPaint25Part || 0) + (labourAssessmentData.totalGstPaint25Part || 0) + (labourAssessmentData.totalPaint75Labour || 0) + (labourAssessmentData.totalGstPaint75Labour || 0)) / 2).toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-700 text-center">
                                    Remark: only for metal parts @{' '}
                                    <Input
                                        type="number"
                                        value={metalRate}
                                        onChange={(e) => setMetalRate(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        className="w-16 inline-block mx-1 text-right bg-orange-100 dark:bg-orange-900/20 font-bold"
                                    />
                                    %
                                </td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Less: Salvage Charges</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right bg-yellow-50 dark:bg-yellow-900/10">
                                    <Input
                                        type="number"
                                        value={salvageCharges}
                                        onChange={(e) => setSalvageCharges(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        className="w-full text-right font-mono"
                                    />
                                </td>
                            </tr>
                            <tr>
                                <td colSpan={4}></td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Sub-Total (after above)</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right font-mono">{subTotal.toFixed(2)}</td>
                            </tr>
                            <tr>
                                <td colSpan={4} className="p-2 border border-gray-300 dark:border-gray-700 text-center">
                                    Remark: of the assessment @{' '}
                                    <Input
                                        type="number"
                                        value={assessmentRate}
                                        onChange={(e) => setAssessmentRate(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        min="0"
                                        max="100"
                                        className="w-16 inline-block mx-1 text-right bg-orange-100 dark:bg-orange-900/20 font-bold"
                                    />
                                    %
                                </td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Less: Average Clause (if any)</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right bg-yellow-50 dark:bg-yellow-900/10">
                                    <Input
                                        type="number"
                                        value={averageClause}
                                        onChange={(e) => setAverageClause(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        className="w-full text-right font-mono"
                                    />
                                </td>
                            </tr>
                            <tr>
                                <td colSpan={4}></td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Less: Compulsory Excess</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right bg-red-50 dark:bg-red-900/10">
                                    <Input
                                        type="number"
                                        value={compulsoryExcess}
                                        onChange={(e) => setCompulsoryExcess(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        className="w-full text-right font-mono"
                                    />
                                </td>
                            </tr>
                            <tr>
                                <td colSpan={4}></td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700">Less: Voluntary / Imposed Excess</td>
                                <td className="p-2 border border-gray-300 dark:border-gray-700 text-right bg-red-50 dark:bg-red-900/10">
                                    <Input
                                        type="number"
                                        value={voluntaryExcess}
                                        onChange={(e) => setVoluntaryExcess(parseFloat(e.target.value) || 0)}
                                        step="0.01"
                                        className="w-full text-right font-mono"
                                    />
                                </td>
                            </tr>
                            <tr className="bg-green-100 dark:bg-green-900/20 font-bold text-lg">
                                <td colSpan={4} className="p-3 border border-gray-300 dark:border-gray-700">Cashless Status: {cashlessStatus}</td>
                                <td colSpan={2} className="p-3 border border-gray-300 dark:border-gray-700 text-right">NET LOSS ASSESSED: ₹ {netLossAssessed.toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            {/* Text Editor Sections */}
            <div className="grid grid-cols-1 gap-6">
                <Card>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b">OBSERVATION & FINDINGS</h2>
                        <textarea
                            value={observation}
                            onChange={(e) => setObservation(e.target.value)}
                            className="w-full h-32 px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            placeholder="Enter observation..."
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b">SURVEY / INSPECTION DETAILS</h2>
                        <textarea
                            value={surveyDetailsContent}
                            onChange={(e) => setSurveyDetailsContent(e.target.value)}
                            className="w-full h-32 px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            placeholder="Enter survey details..."
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b">NOTES</h2>
                        <textarea
                            value={notesContent}
                            onChange={(e) => setNotesContent(e.target.value)}
                            className="w-full h-32 px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            placeholder="Enter notes..."
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b">CONCLUDING REMARK</h2>
                        <textarea
                            value={concludingRemarkContent}
                            onChange={(e) => setConcludingRemarkContent(e.target.value)}
                            className="w-full h-32 px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                            placeholder="Enter concluding remarks..."
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center gap-4 mt-6">
                <Button
                    onClick={saveAssessmentConclusion}
                    disabled={loading}
                    className="px-8 py-3 bg-blue-600 text-white font-bold text-lg rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {loading ? 'Saving...' : 'Submit Assessment'}
                </Button>
            </div>

            {isSaved && (
                <div className="mt-4 text-center text-green-600 dark:text-green-400 font-medium">
                    ✓ Assessment Conclusion Saved
                </div>
            )}
        </div>
    );
}
