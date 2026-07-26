import React, { useState, useEffect, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form@7.55.0';
import { ChevronDown, ChevronUp, Download, Settings, Wrench } from 'lucide-react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { PartsGrid } from '../grids/PartsGrid';
import { LabourGrid } from '../grids/LabourGrid';
import { partsAndLabourService } from '../../services/parts-and-labour-service';

// Interfaces
interface AssemblyRow {
    orderSr: string;
    sr: string;
    hsnCode: string;
    assemblyName: string;
    partType: string;
    depreciation: string;
    estimated: number | string;
    remarks: string;
    allowed: number | string;
    gst: string;
    billSr: string;
    withTaxwithTax: number;
    depreciated: number;
    assessed: number;
}

interface LabourRow {
    orderSr: string;
    sr: string;
    labourhsnCode: string;
    labourPartsName: string;
    remark: string;
    loaborEstimated: number | string;
    replace: number | string;
    repair: number | string;
    paintEstimate: number | string;
    allowed: number | string;
    less: number | string;
    comment: string;
    labGst: number;
}

interface MaterialTotals {
    metalAllowed: number;
    metalGST: number;
    metalDep: number;
    plasticAllowed: number;
    plasticGST: number;
    plasticDep: number;
    glassAllowed: number;
    glassGST: number;
    glassDep: number;
    iiHandAllowed: number;
    iiHandGST: number;
    iiHandDep: number;
    othersAllowed: number;
    othersGST: number;
    othersDep: number;
}

interface GSTSummary {
    '28': { allowed: number; gst: number; dep: number };
    '18': { allowed: number; gst: number; dep: number };
    other: { allowed: number; gst: number; dep: number };
}

interface PartsAndLabourTabProps {
    showToast: (message: string, duration?: number) => void;
    onNext: () => void;
    onPrev: () => void;
    labourForm?: any[];
    assemblyForm?: any[];
}

// Part types
const partTypes = ['Metal', 'Fiber', 'Rubber', 'Glass', 'Plastic', 'Others'];

export function PartsAndLabourTab({ showToast, onNext, onPrev, labourForm: initialLabourForm, assemblyForm: initialAssemblyForm }: PartsAndLabourTabProps) {
    console.log('[PartsAndLabourTab] Component rendered with data:', { 
        labourFormCount: initialLabourForm?.length, 
        assemblyFormCount: initialAssemblyForm?.length,
        labourForm: initialLabourForm,
        assemblyForm: initialAssemblyForm 
    });

    const [loading, setLoading] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [showPartsStatusPanel, setShowPartsStatusPanel] = React.useState(false);
    const [showLabourStatusPanel, setShowLabourStatusPanel] = React.useState(false);
    const [taxPaidStatus, setTaxPaidStatus] = useState<'Yes' | 'No'>('No');
    const [towingEstimate, setTowingEstimate] = useState<number>(0);
    const [towingAmount, setTowingAmount] = useState<number>(0);

    const companyGenId = localStorage.getItem('companyGenId') || "admin@allied.co.in";
    const insurenceGenId = localStorage.getItem('insurenceGenId') || "1466";
    const metalDep = localStorage.getItem('metalDep') || '50';

    /**
     * Create default assembly row
     */
    function createDefaultAssemblyRow(): AssemblyRow {
        return {
            orderSr: '',
            sr: '',
            hsnCode: '',
            assemblyName: '',
            partType: '',
            depreciation: metalDep,
            estimated: '',
            remarks: 'Not Allowed',
            allowed: '',
            gst: '18%',
            billSr: '',
            withTaxwithTax: 0,
            depreciated: 0,
            assessed: 0,
        };
    }

    /**
     * Create default labour row
     */
    function createDefaultLabourRow(): LabourRow {
        return {
            orderSr: '',
            sr: '',
            labourhsnCode: '',
            labourPartsName: '',
            remark: 'Not Allowed',
            loaborEstimated: '',
            replace: '',
            repair: '',
            paintEstimate: '',
            allowed: '',
            less: '',
            comment: '',
            labGst: 18,
        };
    }

    // Assembly Form
    const assemblyFormHook = useForm<{ assemblies: AssemblyRow[] }>({
        defaultValues: { 
            assemblies: initialAssemblyForm && initialAssemblyForm.length > 0 
                ? initialAssemblyForm 
                : [createDefaultAssemblyRow()] 
        },
    });

    const { fields: assemblyFields, append: appendAssembly, remove: removeAssembly } = useFieldArray({
        control: assemblyFormHook.control,
        name: 'assemblies',
    });

    // Labour Form
    const labourFormHook = useForm<{ labourList: LabourRow[] }>({
        defaultValues: { 
            labourList: initialLabourForm && initialLabourForm.length > 0 
                ? initialLabourForm 
                : [createDefaultLabourRow()] 
        },
    });

    const { fields: labourFields, append: appendLabour, remove: removeLabour } = useFieldArray({
        control: labourFormHook.control,
        name: 'labourList',
    });

    // Watch for reactive calculations
    const assemblies = assemblyFormHook.watch('assemblies');
    const labourList = labourFormHook.watch('labourList');

    // Initialize forms with data from props
    useEffect(() => {
        console.log('[PartsAndLabourTab] Initializing forms with props data');
        if (initialAssemblyForm && initialAssemblyForm.length > 0) {
            console.log('[PartsAndLabourTab] Setting assembly data:', initialAssemblyForm);
            assemblyFormHook.setValue('assemblies', initialAssemblyForm);
        }
        if (initialLabourForm && initialLabourForm.length > 0) {
            console.log('[PartsAndLabourTab] Setting labour data:', initialLabourForm);
            labourFormHook.setValue('labourList', initialLabourForm);
        }
    }, [initialAssemblyForm, initialLabourForm]);

    // === ASSEMBLY CALCULATIONS ===

    /**
     * Assembly Totals
     */
    const assemblySubTotal = assemblies.reduce((sum, row) => sum + (parseFloat(row.estimated as string) || 0), 0);
    const assemblyAllowedTotal = assemblies.reduce((sum, row) => sum + (parseFloat(row.allowed as string) || 0), 0);
    const assemblyWithTaxTotal = assemblies.reduce((sum, row) => sum + (row.withTaxwithTax || 0), 0);
    const assemblyDepreciatedTotal = assemblies.reduce((sum, row) => sum + (row.depreciated || 0), 0);
    const assemblyAssessedTotal = assemblies.reduce((sum, row) => sum + (row.assessed || 0), 0);

    const subTotal = assemblyAllowedTotal;
    const gstPortion = assemblyWithTaxTotal - assemblyAllowedTotal;
    const total = assemblyWithTaxTotal;

    /**
     * Material Breakdown by Type
     */
    const calculateMaterialTotals = useCallback((): MaterialTotals => {
        const totals: MaterialTotals = {
            metalAllowed: 0, metalGST: 0, metalDep: 0,
            plasticAllowed: 0, plasticGST: 0, plasticDep: 0,
            glassAllowed: 0, glassGST: 0, glassDep: 0,
            iiHandAllowed: 0, iiHandGST: 0, iiHandDep: 0,
            othersAllowed: 0, othersGST: 0, othersDep: 0,
        };

        assemblies.forEach(row => {
            const type = row.partType.toLowerCase();
            const allowed = parseFloat(row.allowed as string) || 0;
            const gst = row.withTaxwithTax - allowed;
            const dep = row.depreciated;

            if (type === 'metal') {
                totals.metalAllowed += allowed;
                totals.metalGST += gst;
                totals.metalDep += dep;
            } else if (type === 'plastic') {
                totals.plasticAllowed += allowed;
                totals.plasticGST += gst;
                totals.plasticDep += dep;
            } else if (type === 'glass') {
                totals.glassAllowed += allowed;
                totals.glassGST += gst;
                totals.glassDep += dep;
            } else if (type === 'ii-hand') {
                totals.iiHandAllowed += allowed;
                totals.iiHandGST += gst;
                totals.iiHandDep += dep;
            } else {
                totals.othersAllowed += allowed;
                totals.othersGST += gst;
                totals.othersDep += dep;
            }
        });

        return totals;
    }, [assemblies]);

    const materialTotals = calculateMaterialTotals();

    /**
     * GST Summary by Rate
     */
    const calculateGstSummary = useCallback((): GSTSummary => {
        const summary: GSTSummary = {
            '28': { allowed: 0, gst: 0, dep: 0 },
            '18': { allowed: 0, gst: 0, dep: 0 },
            other: { allowed: 0, gst: 0, dep: 0 },
        };

        assemblies.forEach(row => {
            const allowed = parseFloat(row.allowed as string) || 0;
            const gst = row.withTaxwithTax - allowed;
            const dep = row.depreciated;

            if (row.gst === '28%') {
                summary['28'].allowed += allowed;
                summary['28'].gst += gst;
                summary['28'].dep += dep;
            } else if (row.gst === '18%') {
                summary['18'].allowed += allowed;
                summary['18'].gst += gst;
                summary['18'].dep += dep;
            } else {
                summary.other.allowed += allowed;
                summary.other.gst += gst;
                summary.other.dep += dep;
            }
        });

        return summary;
    }, [assemblies]);

    const gstSummary = calculateGstSummary();
    const totalGstSummary = {
        allowed: gstSummary['28'].allowed + gstSummary['18'].allowed + gstSummary.other.allowed,
        gst: gstSummary['28'].gst + gstSummary['18'].gst + gstSummary.other.gst,
        dep: gstSummary['28'].dep + gstSummary['18'].dep + gstSummary.other.dep,
    };

    // === LABOUR CALCULATIONS ===

    /**
     * Labour Totals
     */
    const labourTotals = {
        totalEstimated: labourList.reduce((sum, row) => sum + (parseFloat(row.loaborEstimated as string) || 0), 0),
        totalReplace: labourList.reduce((sum, row) => sum + (parseFloat(row.replace as string) || 0), 0),
        totalRepair: labourList.reduce((sum, row) => sum + (parseFloat(row.repair as string) || 0), 0),
        totalPaintEstimate: labourList.reduce((sum, row) => sum + (parseFloat(row.paintEstimate as string) || 0), 0),
        totalAllowed: labourList.reduce((sum, row) => sum + (parseFloat(row.allowed as string) || 0), 0),
    };

    /**
     * Labour Totals with GST  
     */
    const calculateLabourGST = (amount: number, gstPercent: number) => {
        return (amount * gstPercent) / 100;
    };

    const labourTotalsWithGst = {
        gstEstimated: labourList.reduce((sum, row) => {
            const amount = parseFloat(row.loaborEstimated as string) || 0;
            return sum + calculateLabourGST(amount, row.labGst);
        }, 0),
        gstReplace: labourList.reduce((sum, row) => {
            const amount = parseFloat(row.replace as string) || 0;
            return sum + calculateLabourGST(amount, row.labGst);
        }, 0),
        gstRepair: labourList.reduce((sum, row) => {
            const amount = parseFloat(row.repair as string) || 0;
            return sum + calculateLabourGST(amount, row.labGst);
        }, 0),
        gstPaint: labourList.reduce((sum, row) => {
            const amount = parseFloat(row.paintEstimate as string) || 0;
            return sum + calculateLabourGST(amount, row.labGst);
        }, 0),
    };

    /**
     * Labour Summary
     */
    const labourSummary = {
        totalAllowed: labourTotals.totalAllowed,
        totalGst: labourList.reduce((sum, row) => {
            const amount = parseFloat(row.allowed as string) || 0;
            return sum + calculateLabourGST(amount, row.labGst);
        }, 0),
        paint25Part: labourTotals.totalAllowed * 0.25,
        paint75Labour: labourTotals.totalAllowed * 0.75,
        subtotal: labourTotals.totalAllowed + labourList.reduce((sum, row) => {
            const amount = parseFloat(row.allowed as string) || 0;
            return sum + calculateLabourGST(amount, row.labGst);
        }, 0),
        replaceAllowed: labourTotals.totalReplace,
        replaceGst: labourTotalsWithGst.gstReplace,
        repairAllowed: labourTotals.totalRepair,
        repairGst: labourTotalsWithGst.gstRepair,
        netLabour: labourTotals.totalReplace + labourTotals.totalRepair + (labourTotals.totalAllowed * 0.75),
        towingGst: calculateLabourGST(towingAmount, 18),
    };

    // === API CALLS ===

    /**
     * Calculate Depreciation via API
     */
    const calculateDepreciation = useCallback(async (row: AssemblyRow, index: number) => {
        console.log('[PartsAndLabourTab] calculateDepreciation called', { row, index });
        const allowed = parseFloat(row.allowed as string) || 0;
        const gst = row.gst.replace('%', '');
        const depreciation = row.depreciation.replace('%', '') || '0';

        if (allowed > 0 && depreciation) {
            try {
                const result = await partsAndLabourService.getAmountGSTCalculation({
                    amount: allowed,
                    gst: parseFloat(gst),
                    depreciationPercent: parseFloat(depreciation)
                });

                console.log('[PartsAndLabourTab] Depreciation API result:', result);

                if (result.httpStatus === 'OK' && result.data) {
                    assemblyFormHook.setValue(`assemblies.${index}.withTaxwithTax`, parseFloat(result.data.totalAmount.toFixed(2)));
                    assemblyFormHook.setValue(`assemblies.${index}.depreciated`, parseFloat(result.data.depreciationAmount.toFixed(2)));
                    assemblyFormHook.setValue(`assemblies.${index}.assessed`, parseFloat(result.data.assessedAmount.toFixed(2)));
                }
            } catch (error) {
                console.error('[PartsAndLabourTab] Error calculating depreciation:', error);
                showToast('Failed to calculate depreciation');
            }
        }
    }, [assemblyFormHook, showToast]);

    /**
     * Call Labour Calculation API
     */
    const callLabourCalculationApi = useCallback(async (row: LabourRow, index: number) => {
        console.log('[PartsAndLabourTab] callLabourCalculationApi called', { row, index });
        const replaceAmount = row.replace || '';
        const repairAmount = row.repair || '';
        const labourPercent = row.labGst || 18;

        if (replaceAmount || repairAmount) {
            try {
                const result = await partsAndLabourService.getLabourCalculationLabour({
                    replaceAmount: parseFloat(replaceAmount as string) || undefined,
                    repairAmount: parseFloat(repairAmount as string) || undefined,
                    labourPercent: labourPercent
                });

                console.log('[PartsAndLabourTab] Labour Calculation API result:', result);

                if (result.httpStatus === 'OK' && result.data) {
                    labourFormHook.setValue(`labourList.${index}.remark`, result.data.remarks || 'Allowed');
                }
            } catch (error) {
                console.error('[PartsAndLabourTab] Error calculating labour:', error);
                showToast('Failed to calculate labour');
            }
        }
    }, [labourFormHook, showToast]);

    /**
     * Call Paint Calculation API
     */
    const callPaintCalculationApi = useCallback(async (row: LabourRow, index: number) => {
        console.log('[PartsAndLabourTab] callPaintCalculationApi called', { row, index });
        const paintEstimate = row.paintEstimate || '';
        const lessPaintPercent = row.less || '';

        if (paintEstimate && lessPaintPercent) {
            try {
                const result = await partsAndLabourService.getLabourCalculationPaint({
                    paintEstmate: parseFloat(paintEstimate as string) || 0,
                    lessPaintPercent: parseFloat(lessPaintPercent as string) || 0
                });

                console.log('[PartsAndLabourTab] Paint Calculation API result:', result);

                if (result.httpStatus === 'OK' && result.data) {
                    labourFormHook.setValue(`labourList.${index}.allowed`, result.data.allowedPaintAmount || 0);
                }
            } catch (error) {
                console.error('[PartsAndLabourTab] Error calculating paint:', error);
                showToast('Failed to calculate paint');
            }
        }
    }, [labourFormHook, showToast]);

    /**
     * Sync AI Data
     */
    const syncAiData = async () => {
        console.log('[PartsAndLabourTab] syncAiData called');
        try {
            setLoading(true);
            const result = await partsAndLabourService.getAIProcessedDetails({
                insuranceGenId: insurenceGenId
            });

            console.log('[PartsAndLabourTab] AI Data result:', result);

            if (result.data) {
                if (result.data.parts) {
                    assemblyFormHook.setValue('assemblies', result.data.parts);
                }
                if (result.data.labour) {
                    labourFormHook.setValue('labourList', result.data.labour);
                }
                showToast('AI Data synced successfully');
            }
        } catch (error) {
            console.error('[PartsAndLabourTab] Error syncing AI data:', error);
            showToast('Failed to sync AI data');
        } finally {
            setLoading(false);
        }
    };

    // Auto-update remarks based on allowed value
    useEffect(() => {
        assemblies.forEach((row, index) => {
            const allowed = parseFloat(row.allowed as string) || 0;
            const currentRemark = row.remarks;
            const newRemark = allowed > 0 ? 'Allowed' : 'Not Allowed';

            if (currentRemark !== newRemark) {
                assemblyFormHook.setValue(`assemblies.${index}.remarks`, newRemark);
            }
        });
    }, [assemblies, assemblyFormHook]);

    const formatToTwoDecimal = (value: string | number): string => {
        return (parseFloat(value as string) || 0).toFixed(2);
    };

    // Invoice Form State
    const [invoiceData, setInvoiceData] = useState({
        invoiceNumber: 'INV-00123',
        invoiceAmount: '2000.00',
        invoiceDate: '2025-09-09',
        billReceivedOn: '2025-09-29'
    });

    const handleInvoiceChange = (field: string, value: string) => {
        console.log('[PartsAndLabourTab] Invoice handleChange', { field, value });
        setInvoiceData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Assessment Grid State
    const [activeGrid, setActiveGrid] = useState<'parts' | 'labour'>('parts');
    const [isTransitioning, setIsTransitioning] = useState(false);

    const handleGridSwitch = (gridType: 'parts' | 'labour') => {
        console.log('[PartsAndLabourTab] handleGridSwitch called', { gridType });
        if (gridType === activeGrid || isTransitioning) return;

        setIsTransitioning(true);
        showToast(`Switching to ${gridType === 'parts' ? 'Parts' : 'Labour'} assessment...`);

        setTimeout(() => {
            setActiveGrid(gridType);
            setTimeout(() => {
                setIsTransitioning(false);
            }, 300);
        }, 150);
    };

    // Parts Status Panel - Download CSV Handler
    const handlePartsDownloadCSV = () => {
        console.log('[PartsAndLabourTab] handlePartsDownloadCSV called');
        const table = document.getElementById('parts-status-table');
        if (!table) return;

        let csvContent = "data:text/csv;charset=utf-8,";
        const rows = table.querySelectorAll('tr');

        rows.forEach(function (row) {
            const cells = row.querySelectorAll('th, td');
            let rowData: string[] = [];

            cells.forEach(function (cell) {
                if (!cell.classList.contains('gap-column') && !cell.classList.contains('empty-cell')) {
                    let cellText = cell.textContent?.trim() || '';
                    if (cell.classList.contains('gross-allowed') ||
                        cell.classList.contains('actual-allowed') ||
                        cell.classList.contains('allowed')) {
                        cellText = cellText.replace(/[^\d.-]/g, '');
                    }
                    if (cellText.includes(',')) {
                        cellText = '"' + cellText + '"';
                    }
                    rowData.push(cellText);
                }
            });

            csvContent += rowData.join(',') + '\r\n';
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "part_status_data.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Labour Status Panel - Download CSV Handler
    const handleLabourDownloadCSV = () => {
        console.log('[PartsAndLabourTab] handleLabourDownloadCSV called');
        const table = document.getElementById('labour-status-table');
        if (!table) return;

        let csvContent = "data:text/csv;charset=utf-8,";
        const rows = table.querySelectorAll('tr');

        rows.forEach(function (row) {
            const cells = row.querySelectorAll('th, td');
            let rowData: string[] = [];

            cells.forEach(function (cell) {
                if (!cell.classList.contains('gap-column') && !cell.classList.contains('empty-cell')) {
                    let cellText = cell.textContent?.trim() || '';
                    if (cellText.includes(',') && !cellText.startsWith('"')) {
                        cellText = '"' + cellText + '"';
                    }
                    rowData.push(cellText);
                }
            });

            csvContent += rowData.join(',') + '\r\n';
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "labour_calculation_data.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const cellClass = "border border-gray-300 dark:border-gray-600 p-2 text-gray-900 dark:text-gray-200";
    const gapClass = "gap-column w-5 bg-gray-50 dark:bg-gray-900 border-0";
    const emptyCellClass = "border border-gray-300 dark:border-gray-600 p-2 empty-cell bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200";

    return (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-3 shadow-md">
            {/* INVOICE FORM */}
            <div className="flex gap-3 mb-3 flex-wrap">
                <div className="flex-1 min-w-36 flex flex-col">
                    <Label className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">Invoice Number</Label>
                    <Input
                        type="text"
                        value={invoiceData.invoiceNumber}
                        onChange={(e) => handleInvoiceChange('invoiceNumber', e.target.value)}
                        className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    />
                </div>

                <div className="flex-1 min-w-36 flex flex-col">
                    <Label className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">Invoice Amount</Label>
                    <Input
                        type="text"
                        value={invoiceData.invoiceAmount}
                        onChange={(e) => handleInvoiceChange('invoiceAmount', e.target.value)}
                        className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    />
                </div>

                <div className="flex-1 min-w-36 flex flex-col">
                    <Label className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">Invoice Date</Label>
                    <Input
                        type="date"
                        value={invoiceData.invoiceDate}
                        onChange={(e) => handleInvoiceChange('invoiceDate', e.target.value)}
                        className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                    />
                </div>

                <div className="flex-1 min-w-36 flex flex-col">
                    <Label className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">Bill Received On</Label>
                    <Input
                        type="date"
                        value={invoiceData.billReceivedOn}
                        onChange={(e) => handleInvoiceChange('billReceivedOn', e.target.value)}
                        className="px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-red-50 dark:bg-red-900/20 text-gray-900 dark:text-gray-100"
                    />
                </div>

                {/* Sync AI Data Button */}
                <div className="flex items-end">
                    <Button
                        onClick={syncAiData}
                        disabled={loading}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                        <Settings className="w-4 h-4 mr-2" />
                        {loading ? 'Syncing...' : 'Sync AI Data'}
                    </Button>
                </div>
            </div>

            {/* ASSESSMENT GRID */}
            <div className="relative">
                {/* Tab Buttons */}
                <div className="flex gap-2 items-center mb-4">
                    <Button
                        onClick={() => handleGridSwitch('parts')}
                        className={`transition-all duration-300 ${activeGrid === 'parts'
                            ? 'bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white assessment-tab-active'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 assessment-tab-inactive'
                            }`}
                        disabled={isTransitioning}
                        size="lg"
                    >
                        <Settings className="w-4 h-4 mr-2" />
                        Parts Assessment
                    </Button>

                    <Button
                        onClick={() => handleGridSwitch('labour')}
                        className={`transition-all duration-300 ${activeGrid === 'labour'
                            ? 'bg-gradient-to-b from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white assessment-tab-active'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 assessment-tab-inactive'
                            }`}
                        disabled={isTransitioning}
                        size="lg"
                    >
                        <Wrench className="w-4 h-4 mr-2" />
                        Labour Assessment
                    </Button>

                    {isTransitioning && (
                        <div className="flex items-center gap-2 ml-4 animate-fade-in-scale">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-300 border-t-blue-600"></div>
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Switching assessment...</span>
                        </div>
                    )}
                </div>

                {/* Grid Container */}
                <div className={`transition-all duration-500 ease-in-out ${isTransitioning
                    ? 'opacity-30 scale-98 blur-sm'
                    : 'opacity-100 scale-100 blur-none animate-fade-in-scale'
                    }`}>
                    {activeGrid === 'parts' ? (
                        <PartsGrid 
                            showToast={showToast}
                            assemblies={assemblies}
                            assemblyFields={assemblyFields}
                            assemblyFormHook={assemblyFormHook}
                            appendAssembly={appendAssembly}
                            removeAssembly={removeAssembly}
                            createDefaultAssemblyRow={createDefaultAssemblyRow}
                            calculateDepreciation={calculateDepreciation}
                            formatToTwoDecimal={formatToTwoDecimal}
                            assemblySubTotal={assemblySubTotal}
                            assemblyAllowedTotal={assemblyAllowedTotal}
                            assemblyWithTaxTotal={assemblyWithTaxTotal}
                            assemblyDepreciatedTotal={assemblyDepreciatedTotal}
                            assemblyAssessedTotal={assemblyAssessedTotal}
                        />
                    ) : (
                        <LabourGrid 
                            showToast={showToast}
                            labourList={labourList}
                            labourFields={labourFields}
                            labourFormHook={labourFormHook}
                            appendLabour={appendLabour}
                            removeLabour={removeLabour}
                            createDefaultLabourRow={createDefaultLabourRow}
                            callLabourCalculationApi={callLabourCalculationApi}
                            callPaintCalculationApi={callPaintCalculationApi}
                            formatToTwoDecimal={formatToTwoDecimal}
                            labourTotals={labourTotals}
                        />
                    )}
                </div>

                {/* Active Grid Indicator */}
                <div className="absolute top-0 right-0 px-3 py-1 bg-white dark:bg-gray-800 rounded-bl-lg shadow-sm border-l border-b border-gray-200 dark:border-gray-700">
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                        {activeGrid === 'parts' ? '📋 Parts Assessment' : '🔧 Labour Assessment'}
                    </span>
                </div>
            </div>

            {/* Calculation Summary Panels */}
            <div className="mt-4 space-y-4">
                {/* Parts Calculations Panel */}
                {activeGrid === 'parts' && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="mb-4">
                            <label className="flex items-center">
                                <span className="mr-3 text-gray-900 dark:text-gray-200">Tax Paid?</span>
                                <input
                                    type="checkbox"
                                    checked={taxPaidStatus === 'Yes'}
                                    onChange={(e) => setTaxPaidStatus(e.target.checked ? 'Yes' : 'No')}
                                    className="mr-3"
                                />
                                <span className="text-gray-900 dark:text-gray-200">{taxPaidStatus}</span>
                            </label>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">Subtotal:</Label>
                                <Input type="text" value={subTotal.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">GST Portion:</Label>
                                <Input type="text" value={gstPortion.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">Total Estimate:</Label>
                                <Input type="text" value={total.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                        </div>

                        {/* Material Totals */}
                        <div className="grid grid-cols-4 gap-2 text-sm mb-4">
                            <div className="text-gray-900 dark:text-gray-200"></div>
                            <div className="text-gray-900 dark:text-gray-200">Allowed</div>
                            <div className="text-gray-900 dark:text-gray-200">GST</div>
                            <div className="text-gray-900 dark:text-gray-200">Dep</div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Metal</div>
                            <div><Input value={materialTotals.metalAllowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.metalGST.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.metalDep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Plastic</div>
                            <div><Input value={materialTotals.plasticAllowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.plasticGST.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.plasticDep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Glass</div>
                            <div><Input value={materialTotals.glassAllowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.glassGST.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.glassDep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">II-Hand</div>
                            <div><Input value={materialTotals.iiHandAllowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.iiHandGST.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.iiHandDep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Others</div>
                            <div><Input value={materialTotals.othersAllowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.othersGST.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={materialTotals.othersDep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                        </div>

                        <hr className="my-4 border-gray-300 dark:border-gray-600" />

                        {/* GST Summary */}
                        <div className="grid grid-cols-4 gap-2 text-sm">
                            <div className="text-gray-900 dark:text-gray-200"></div>
                            <div className="text-gray-900 dark:text-gray-200">Allowed</div>
                            <div className="text-gray-900 dark:text-gray-200">GST</div>
                            <div className="text-gray-900 dark:text-gray-200">Dep</div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Parts (28%)</div>
                            <div><Input value={gstSummary['28'].allowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={gstSummary['28'].gst.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={gstSummary['28'].dep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Parts (18%)</div>
                            <div><Input value={gstSummary['18'].allowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={gstSummary['18'].gst.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={gstSummary['18'].dep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Parts (oth %)</div>
                            <div><Input value={gstSummary.other.allowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={gstSummary.other.gst.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={gstSummary.other.dep.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Total</div>
                            <div><Input value={totalGstSummary.allowed.toFixed(2)} className="bg-red-100 dark:bg-red-900/30 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={totalGstSummary.gst.toFixed(2)} className="bg-red-100 dark:bg-red-900/30 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={totalGstSummary.dep.toFixed(2)} className="bg-red-100 dark:bg-red-900/30 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                        </div>
                    </div>
                )}

                {/* Labour Calculations Panel */}
                {activeGrid === 'labour' && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">Accidental Labour:</Label>
                                <Input value={(labourTotals.totalEstimated + labourTotalsWithGst.gstEstimated).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">Painting Labour (75%):</Label>
                                <Input value={((labourTotals.totalPaintEstimate + labourTotalsWithGst.gstPaint) * 0.75).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">Total Estimated Labour:</Label>
                                <Input value={(labourTotals.totalEstimated + labourTotalsWithGst.gstEstimated + (labourTotals.totalPaintEstimate + labourTotalsWithGst.gstPaint) * 0.75).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">Towing Estimate:</Label>
                                <Input type="number" value={towingEstimate} onChange={(e) => setTowingEstimate(parseFloat(e.target.value) || 0)} className="bg-yellow-100 dark:bg-yellow-900/30 text-gray-900 dark:text-gray-200" />
                            </div>
                            <div>
                                <Label className="text-gray-900 dark:text-gray-200">#Paint Estimation 25%:</Label>
                                <Input value={((labourTotals.totalPaintEstimate + labourTotalsWithGst.gstPaint) * 0.25).toFixed(2)} className="bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-gray-200" readOnly />
                            </div>
                        </div>

                        <hr className="my-4 border-gray-300 dark:border-gray-600" />

                        {/* Paint Summary */}
                        <div className="grid grid-cols-4 gap-2 text-sm mb-4">
                            <div className="text-gray-900 dark:text-gray-200"></div>
                            <div className="text-gray-900 dark:text-gray-200">Total Paint</div>
                            <div className="text-gray-900 dark:text-gray-200">25% Part</div>
                            <div className="text-gray-900 dark:text-gray-200">75% Labour</div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Allowed</div>
                            <div><Input value={labourSummary.totalAllowed.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={labourSummary.paint25Part.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={labourSummary.paint75Labour.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">TAX</div>
                            <div><Input value={labourSummary.totalGst.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={(labourSummary.totalGst * 0.25).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={(labourSummary.totalGst * 0.75).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Subtotal</div>
                            <div><Input value={labourSummary.subtotal.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={(labourSummary.paint25Part + labourSummary.totalGst * 0.25).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={(labourSummary.paint75Labour + labourSummary.totalGst * 0.75).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-red-600 dark:text-red-400">Depreciation 50%</div>
                            <div colSpan={3}><Input value={((labourSummary.paint25Part + labourSummary.totalGst * 0.25) / 2).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                        </div>

                        <hr className="my-4 border-gray-300 dark:border-gray-600" />

                        {/* Labour Summary */}
                        <div className="grid grid-cols-3 gap-2 text-sm">
                            <div className="text-gray-900 dark:text-gray-200"></div>
                            <div className="text-gray-900 dark:text-gray-200">Allowed</div>
                            <div className="text-gray-900 dark:text-gray-200">GST</div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Replace Labour</div>
                            <div><Input value={(labourSummary.replaceAllowed + labourSummary.replaceGst).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={labourSummary.replaceGst.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Repair Labour</div>
                            <div><Input value={(labourSummary.repairAllowed + labourSummary.repairGst).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={labourSummary.repairGst.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Paint Labour</div>
                            <div><Input value={(labourSummary.paint75Labour + labourSummary.totalGst * 0.75).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={(labourSummary.totalGst * 0.75).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">NET Labour</div>
                            <div><Input value={labourSummary.netLabour.toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            <div><Input value={(labourSummary.totalGst * 0.75 + labourSummary.repairGst + labourSummary.replaceGst).toFixed(2)} className="bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                            
                            <div className="text-gray-900 dark:text-gray-200">Towing Allowed</div>
                            <div><Input type="number" value={towingAmount} onChange={(e) => setTowingAmount(parseFloat(e.target.value) || 0)} className="bg-yellow-100 dark:bg-yellow-900/30 text-gray-900 dark:text-gray-200 text-sm" /></div>
                            <div><Input value={labourSummary.towingGst.toFixed(2)} className="bg-yellow-100 dark:bg-yellow-900/30 text-gray-900 dark:text-gray-200 text-sm" readOnly /></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Collapsible Status Panels */}
            <div className="mt-4 flex gap-2 mb-4">
                <Button
                    onClick={() => setShowPartsStatusPanel(!showPartsStatusPanel)}
                    className="bg-gray-600 hover:bg-gray-700 text-white"
                >
                    {showPartsStatusPanel ? <ChevronUp className="w-4 h-4 mr-2" /> : <ChevronDown className="w-4 h-4 mr-2" />}
                    Parts Status Panel
                </Button>

                <Button
                    onClick={() => setShowLabourStatusPanel(!showLabourStatusPanel)}
                    className="bg-gray-600 hover:bg-gray-700 text-white"
                >
                    {showLabourStatusPanel ? <ChevronUp className="w-4 h-4 mr-2" /> : <ChevronDown className="w-4 h-4 mr-2" />}
                    Labour Status Panel
                </Button>
            </div>

            {/* Parts Status Panel */}
            {showPartsStatusPanel && (
                <div className="mb-4 animate-fade-in-scale">
                    <div>
                        <Button
                            onClick={handlePartsDownloadCSV}
                            className="mb-2 bg-gray-800 hover:bg-gray-700 text-white"
                            size="sm"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Download CSV/Excel
                        </Button>

                        <div className="w-full bg-white dark:bg-gray-800 rounded-md shadow-md overflow-hidden">
                            <div className="flex">
                                <div className="bg-gray-800 text-white p-3 text-center flex-[2]">
                                    <div className="text-sm">Estimate Segment</div>
                                </div>
                                <div className="bg-gray-500 flex-[0.5]"></div>
                                <div className="bg-blue-500 text-white p-3 text-center flex-[5]">
                                    <div className="text-sm">Type Base Allowed</div>
                                </div>
                                <div className="bg-gray-500 flex-[0.5]"></div>
                                <div className="bg-purple-600 text-white p-3 text-center flex-[4]">
                                    <div className="text-sm">GST Based Allowed</div>
                                </div>
                            </div>

                            <div className="w-full overflow-x-auto">
                                <table id="parts-status-table" className="w-full border-collapse min-w-[1000px] text-xs">
                                    <thead>
                                        <tr className="bg-blue-50 dark:bg-gray-700">
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-left text-gray-900 dark:text-gray-200">ESTIMATED PARTS</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Amount (₹)</th>
                                            <th className={gapClass}></th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-left text-gray-900 dark:text-gray-200">Type</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-blue-600 dark:text-blue-400">Gross Allowed</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Applied Dep</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-pink-600 dark:text-pink-400">Actual Allowed</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Applied GST (₹)</th>
                                            <th className={gapClass}></th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-left text-gray-900 dark:text-gray-200">Type</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-green-700 dark:text-green-400">Allowed</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">GST</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">DEP</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>Parts Sub Total</td>
                                            <td className={`${cellClass} text-right`}>{assemblySubTotal.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Metal</td>
                                            <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>{materialTotals.metalAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.metalDep.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>{materialTotals.metalAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.metalGST.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Parts (28%)</td>
                                            <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>{gstSummary['28'].allowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{gstSummary['28'].gst.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{gstSummary['28'].dep.toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>GST Portion</td>
                                            <td className={`${cellClass} text-right`}>{gstPortion.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Plastic</td>
                                            <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>{materialTotals.plasticAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.plasticDep.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>{materialTotals.plasticAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.plasticGST.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Parts (18%)</td>
                                            <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>{gstSummary['18'].allowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{gstSummary['18'].gst.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{gstSummary['18'].dep.toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>Paint (25%) as parts</td>
                                            <td className={`${cellClass} text-right`}>{(labourSummary.paint25Part + labourSummary.totalGst * 0.25).toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Glass</td>
                                            <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>{materialTotals.glassAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.glassDep.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>{materialTotals.glassAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.glassGST.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Parts (oth %)</td>
                                            <td className={`${cellClass} text-right text-green-700 dark:text-green-400 allowed`}>{gstSummary.other.allowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{gstSummary.other.gst.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{gstSummary.other.dep.toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>II Hand</td>
                                            <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>{materialTotals.iiHandAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.iiHandDep.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>{materialTotals.iiHandAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.iiHandGST.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Other</td>
                                            <td className={`${cellClass} text-right text-blue-600 dark:text-blue-400 gross-allowed`}>{materialTotals.othersAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.othersDep.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right text-pink-600 dark:text-pink-400 actual-allowed`}>{materialTotals.othersAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{materialTotals.othersGST.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Labour Status Panel */}
            {showLabourStatusPanel && (
                <div className="mb-4 animate-fade-in-scale">
                    <div>
                        <Button
                            onClick={handleLabourDownloadCSV}
                            className="mb-2 bg-gray-800 hover:bg-gray-700 text-white"
                            size="sm"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Download CSV/Excel
                        </Button>

                        <div className="w-full bg-white dark:bg-gray-800 rounded-md shadow-md overflow-hidden">
                            <div className="flex">
                                <div className="bg-gray-800 text-white p-3 text-center flex-[2]">
                                    <div className="text-sm">ESTIMATE</div>
                                </div>
                                <div className="bg-gray-500 flex-[0.5]"></div>
                                <div className="bg-blue-500 text-white p-3 text-center flex-[5]">
                                    <div className="text-sm">PAINTING & Regular Policy</div>
                                </div>
                                <div className="bg-gray-500 flex-[0.5]"></div>
                                <div className="bg-purple-600 text-white p-3 text-center flex-[3]">
                                    <div className="text-sm">Labour Allowed</div>
                                </div>
                            </div>

                            <div className="w-full overflow-x-auto">
                                <table id="labour-status-table" className="w-full border-collapse min-w-[1000px] text-xs">
                                    <thead>
                                        <tr className="bg-blue-50 dark:bg-gray-700">
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-left text-gray-900 dark:text-gray-200">Description</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Amount (₹)</th>
                                            <th className={gapClass}></th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-left text-gray-900 dark:text-gray-200"></th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Total Paint</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">75% Labour</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">25% Part</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Dep @50%</th>
                                            <th className={gapClass}></th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-left text-gray-900 dark:text-gray-200">Type</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">Allowed</th>
                                            <th className="border border-gray-300 dark:border-gray-600 p-2 text-right text-gray-900 dark:text-gray-200">GST</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>Est. Accidental Labour</td>
                                            <td className={`${cellClass} text-right`}>{labourTotals.totalEstimated.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left bg-blue-50 dark:bg-blue-900/30`}>Allowed</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.totalAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.paint75Labour.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.paint25Part.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{((labourSummary.paint25Part + labourSummary.totalGst * 0.25) / 2).toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Repair (Lab)</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.repairAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.repairGst.toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>Est. Acc. Labour GST</td>
                                            <td className={`${cellClass} text-right`}>{labourTotalsWithGst.gstEstimated.toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left bg-blue-50 dark:bg-blue-900/30`}>GST</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.totalGst.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{(labourSummary.totalGst * 0.75).toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{(labourSummary.totalGst * 0.25).toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>0.00</td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Replace (Lab)</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.replaceAllowed.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.replaceGst.toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-pink-50 dark:bg-pink-900/30">
                                            <td className={`${cellClass} text-left`}>Est. Acc. Labour Total</td>
                                            <td className={`${cellClass} text-right`}>{(labourTotals.totalEstimated + labourTotalsWithGst.gstEstimated).toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left bg-pink-50 dark:bg-pink-900/30`}>Paint Labour (75%)</td>
                                            <td className={`${cellClass} text-right bg-pink-50 dark:bg-pink-900/30`}>{labourSummary.paint75Labour.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right bg-pink-50 dark:bg-pink-900/30`}>{(labourSummary.totalGst * 0.75).toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>Painting Labour (75%)</td>
                                            <td className={`${cellClass} text-right`}>{(labourTotals.totalPaintEstimate * 0.75).toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={gapClass}></td>
                                            <td className={`${cellClass} text-left`}>Paint Labour (75%)</td>
                                            <td className={`${cellClass} text-right`}>{labourSummary.paint75Labour.toFixed(2)}</td>
                                            <td className={`${cellClass} text-right`}>{(labourSummary.totalGst * 0.75).toFixed(2)}</td>
                                        </tr>

                                        <tr className="bg-white dark:bg-gray-800">
                                            <td className={`${cellClass} text-left`}>Paint Labour GST (75%)</td>
                                            <td className={`${cellClass} text-right`}>{(labourTotalsWithGst.gstPaint * 0.75).toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={gapClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                        </tr>

                                        <tr className="bg-pink-50 dark:bg-pink-900/30">
                                            <td className={`${cellClass} text-left`}>Est. Paint Labour Total</td>
                                            <td className={`${cellClass} text-right`}>{((labourTotals.totalPaintEstimate + labourTotalsWithGst.gstPaint) * 0.75).toFixed(2)}</td>
                                            <td className={gapClass}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={`${emptyCellClass} bg-pink-50 dark:bg-pink-900/30`}></td>
                                            <td className={gapClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                            <td className={emptyCellClass}></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-6">
                <Button onClick={onPrev} className="bg-green-600 hover:bg-green-700 text-white">
                    Back
                </Button>
                <Button onClick={onNext} className="bg-gray-600 hover:bg-gray-700 text-white">
                    Next
                </Button>
            </div>

            {isSaved && (
                <div className="mt-4 text-green-600 dark:text-green-400">
                    ✓ Parts & Labour Assessment Saved
                </div>
            )}
        </div>
    );
}
