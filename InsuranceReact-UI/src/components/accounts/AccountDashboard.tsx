import React, {
  useState,
  useRef,
  useMemo,
  useEffect,
} from "react";
import { useNavigate } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import {
  ModuleRegistry,
  AllCommunityModule,
} from "ag-grid-community";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { BackButton } from "../common/BackButton";
import { InvoiceCreationModal } from "./InvoiceCreationModal";
import {
  InvoiceData,
  invoiceRowData,
} from "../DummyData/AccountDummyData";
import { miscBillingService, InvoiceData as APIInvoiceData } from "../../MiscModule/services/misc-billing-service";

console.log("[AccountDashboard] Component imports loaded");
ModuleRegistry.registerModules([AllCommunityModule]);

interface AccountDashboardProps {
  onNavigate: (section: string) => void;
}

export function AccountDashboard({
  onNavigate,
}: AccountDashboardProps) {
  const navigate = useNavigate();
  const [showCharts, setShowCharts] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] =
    useState(false);
  const [globalFilter, setGlobalFilter] = useState("");
  const [showHiddenColumns, setShowHiddenColumns] =
    useState(false);
  const gridRef = useRef<any>(null);

  // Filters state
  const [identityFilter, setIdentityFilter] = useState("");
  const [identityValue, setIdentityValue] = useState("");
  const [timeFilter, setTimeFilter] = useState("range");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [monthFilter, setMonthFilter] = useState("01");
  const [yearFilter, setYearFilter] = useState("2025-2026");

  // Totals state
  const [totals, setTotals] = useState({
    totalInvoices: 0,
    totalTaxableAmount: 0,
    totalFinalAmount: 0,
    totalToReceive: 0,
    totalTDS: 0,
  });

  // API data state
  const [apiInvoices, setApiInvoices] = useState<InvoiceData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pagination states
const [currentPage, setCurrentPage] = useState(0);
const [pageSize, setPageSize] = useState(10);
const [totalRows, setTotalRows] = useState(0);
const [totalPages, setTotalPages] = useState(0);

  // Cell Renderer Components (following MiscDashboard.tsx pattern)
  const InvoiceNoCellRenderer = (props: any) => {
    console.log('[AccountDashboard] InvoiceNoCellRenderer rendering:', props.data);

    const rowData = props.data;
    const invoiceNo = props.value || 'N/A';

    // Build the URL with query parameters
    const refNo = encodeURIComponent(rowData.referenceNumber || '');
    const assetDetail = encodeURIComponent(rowData.subjectMatter || '');
    const cattleIntimationGenId = rowData.cattleIntimationGenId || '';
    const invoiceNoParam = encodeURIComponent(invoiceNo);

    const billingUrl = `/accounts/billing?refNo=${refNo}&assetDetail=${assetDetail}&cattleIntimationGenId=${cattleIntimationGenId}&invoiceNo=${invoiceNoParam}`;

    console.log('[AccountDashboard] Generated billing URL:', billingUrl);

    return (
      <span
        className="text-primary underline cursor-pointer hover:text-primary/80 transition-colors font-semibold"
        onClick={() => {
          console.log('[AccountDashboard] Invoice No clicked, navigating to:', billingUrl);
          navigate(billingUrl);
        }}
      >
        {invoiceNo}
      </span>
    );
  };

  const ReceivedStatusCellRenderer = (props: any) => {
    if (props.value === "N/A") {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
          Pending
        </span>
      );
    }
    return (
      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
        Received
      </span>
    );
  };

  // Function to map API data to table format
  const mapAPIDataToTableFormat = (apiData: APIInvoiceData[]): InvoiceData[] => {
    console.log('[AccountDashboard] Mapping API data to table format');
    console.log('[AccountDashboard] API data to map:', apiData);

    return apiData.map((invoice, index) => {


      console.log('[AccountDashboard] invoice data for sr no :', index + 1, invoice);
      // Calculate TDS (10% of total value)
      const tds = invoice.totalValue * 0.10;

      // Calculate To Receive (total value - TDS)
      const toReceive = invoice.totalValue - tds;

      // Determine invoice type (B2B/B2C based on IGST vs CGST+SGST)
      const type = invoice.igst > 0 ? 'B2B' : 'B2B';

      const mappedData: InvoiceData = {
        sr: currentPage * pageSize + index + 1,
        invoiceNo: invoice.invoiceNo || 'N/A',
        invoiceDate: invoice.date || 'N/A',
        type: type,
        reportRef: invoice.insuranceInfo?.reportRefNumber || 'N/A',
        companyName: invoice.consignee?.insurerName || 'N/A',
        companyCode: invoice.consignee?.officeCode || 'N/A',
        officeName: invoice.consignee?.officeName || 'N/A',
        gstnNo: invoice.consignee?.gstn || 'N/A',
        claimNumber: invoice.insuranceInfo?.claimNumber || 'N/A',
        policyNumber: invoice.insuranceInfo?.policyNumber || 'N/A',
        code: invoice.consignee?.stateCode || 0,
        state: invoice.consignee?.state || 'N/A',
        taxableAmount: invoice.subtotal || 0,
        cgst: invoice.cgst || 0,
        sgst: invoice.sgst || 0,
        igst: invoice.igst || 0,
        finalAmount: invoice.totalValue || 0,
        tds: tds,
        toReceive: toReceive,
        received: 'N/A', // Default to pending
        dated: '',
        loss: 'N/A',
        expenses: 0,
        surveyor: invoice.userId || 'N/A',
        // Additional routing fields
        referenceNumber: invoice.referenceNumber || '',
        subjectMatter: invoice.subjectMatter || 'N/A',
        cattleIntimationGenId: invoice.insurenceGenId || "",
      };

      console.log(`[AccountDashboard] Mapped invoice ${index + 1}:`, mappedData);
      return mappedData;
    });
  };

  // Use API data if available, otherwise use dummy data
  const rowData: InvoiceData[] = useMemo(
    () => apiInvoices.length > 0 ? apiInvoices : invoiceRowData,
    [apiInvoices],
  );
//////////////////////////////////////////////
//   const filteredRowData = useMemo(() => {
//   if (!globalFilter) return rowData;

//   const search = globalFilter.toLowerCase();

//   return rowData.filter(
//     (item) =>
//       item.invoiceNo?.toLowerCase().includes(search) ||
//       item.referenceNumber?.toLowerCase().includes(search)
//   );
// }, [rowData, globalFilter]);
//////////////////////////////////////////////
  // Column definitions
  const columnDefs = useMemo(
    () => [
      {
        headerName: "Sr.",
        field: "sr",
        width: 80,
        filter: "agNumberColumnFilter",
      },
      {
        headerName: "Invoice No",
        field: "invoiceNo",
        width: 180,
        filter: "agTextColumnFilter",
        cellRenderer: InvoiceNoCellRenderer,
      },
      {
        headerName: "Asset Detail",
        field: "subjectMatter",
        width: 200,
        filter: "agTextColumnFilter",
      },
      {
        headerName: "Invoice Date",
        field: "invoiceDate",
        width: 120,
        filter: "agDateColumnFilter",
      },
      {
        headerName: "Refernce No",
        field: "referenceNumber",
        width: 220,
        filter: "agTextColumnFilter",
      },
      {
        headerName: "Type",
        field: "type",
        width: 100,
        filter: "agTextColumnFilter",
      },
      {
        headerName: "Report Ref",
        field: "reportRef",
        width: 200,
        filter: "agTextColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "Company/Customer Name",
        field: "companyName",
        width: 300,
        filter: "agTextColumnFilter",
      },
      {
        headerName: "Company Code",
        field: "companyCode",
        width: 130,
        filter: "agTextColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "Office Name",
        field: "officeName",
        width: 180,
        filter: "agTextColumnFilter",
      },
      {
        headerName: "GSTN No",
        field: "gstnNo",
        width: 180,
        filter: "agTextColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "GSTN No",
        field: "gstnNo",
        width: 180,
        filter: "agTextColumnFilter",
        hide: !showHiddenColumns,
      },
      {
  headerName: "Claim Number",
  field: "claimNumber",
  width: 220,
  filter: "agTextColumnFilter",
},
{
  headerName: "Policy Number",
  field: "policyNumber",
  width: 220,
  filter: "agTextColumnFilter",
},
      {
        headerName: "Code",
        field: "code",
        width: 80,
        filter: "agNumberColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "State",
        field: "state",
        width: 120,
        filter: "agTextColumnFilter",
      },
      {
        headerName: "Taxable Amount (INR)",
        field: "taxableAmount",
        width: 160,
        filter: "agNumberColumnFilter",
        cellClass: "text-right",
        valueFormatter: (params: any) =>
          "₹" + params.value.toLocaleString(),
      },
      {
        headerName: "CGST (INR)",
        field: "cgst",
        width: 120,
        filter: "agNumberColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "SGST (INR)",
        field: "sgst",
        width: 120,
        filter: "agNumberColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "IGST (INR)",
        field: "igst",
        width: 120,
        filter: "agNumberColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "Final Amount (INR)",
        field: "finalAmount",
        width: 160,
        filter: "agNumberColumnFilter",
        cellClass: "text-right",
        valueFormatter: (params: any) =>
          "₹" + params.value.toLocaleString(),
      },
      {
        headerName: "TDS",
        field: "tds",
        width: 120,
        filter: "agNumberColumnFilter",
        cellClass: "text-right",
        valueFormatter: (params: any) =>
          "₹" + params.value.toLocaleString(),
      },
      {
        headerName: "To Receive",
        field: "toReceive",
        width: 140,
        filter: "agNumberColumnFilter",
        cellClass: "text-right",
        valueFormatter: (params: any) =>
          "₹" + params.value.toLocaleString(),
      },
      {
        headerName: "Received",
        field: "received",
        width: 120,
        filter: "agTextColumnFilter",
        cellRenderer: ReceivedStatusCellRenderer,
      },
      {
        headerName: "Dated",
        field: "dated",
        width: 120,
        filter: "agDateColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "Loss",
        field: "loss",
        width: 100,
        filter: "agTextColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "Expenses",
        field: "expenses",
        width: 120,
        filter: "agNumberColumnFilter",
        hide: !showHiddenColumns,
      },
      {
        headerName: "Surveyor",
        field: "surveyor",
        width: 150,
        filter: "agTextColumnFilter",
      },
    ],
    [showHiddenColumns],
  );

  // Default column definition
  const defaultColDef = useMemo(
    () => ({
      resizable: true,
      sortable: true,
      filter: true,
      suppressMovable: false,
    }),
    [],
  );

  // Set initial dates
  useEffect(() => {
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);

    setStartDate(oneMonthAgo.toISOString().split("T")[0]);
    setEndDate(today.toISOString().split("T")[0]);
  }, []);

  // Apply quick filter
  // useEffect(() => {
  //   if (gridRef.current?.api) {
  //     gridRef.current.api.setGridOption(
  //       "quickFilterText",
  //       globalFilter,
  //     );
  //   }
  // }, [globalFilter]);

  // Fetch invoices from API
  useEffect(() => {
    console.log('[AccountDashboard] Fetching invoices from API');

    const fetchInvoices = async () => {
      try {
        // Get companyGenId from localStorage
        const companyGenId = localStorage.getItem('companyGenId');
        console.log('[AccountDashboard] Company GenId from localStorage:', companyGenId);

        if (!companyGenId) {
          console.warn('[AccountDashboard] No companyGenId found in localStorage');
          return;
        }

        // Set invoice type as "cattle"
        const invoiceType = '';
        console.log('[AccountDashboard] Invoice Type:', invoiceType);

        // Call the API
        console.log('[AccountDashboard] Calling getAllInvoicesByCompany API...');
        const response = await miscBillingService.getAllInvoicesByCompany(
          companyGenId,
          invoiceType,
          currentPage,
          pageSize
        );

        console.log('[AccountDashboard] API Response:', response);
        console.log('[AccountDashboard] Number of invoices received:', response.data.invoices?.length || 0);

        // Map API data to table format
        const mappedData = mapAPIDataToTableFormat(response.data.invoices || []);
        setApiInvoices(mappedData);
        setTotalRows(response.data.totalElements || 0);
        setTotalPages(response.data.totalPages || 0);

        // Update totals
        const totalInvoices = mappedData.length;
        const totalTaxableAmount = mappedData.reduce((acc, curr) => acc + curr.taxableAmount, 0);
        const totalFinalAmount = mappedData.reduce((acc, curr) => acc + curr.finalAmount, 0);
        const totalToReceive = mappedData.reduce((acc, curr) => acc + curr.toReceive, 0);
        const totalTDS = mappedData.reduce((acc, curr) => acc + curr.tds, 0);

        setTotals({
          totalInvoices,
          totalTaxableAmount,
          totalFinalAmount,
          totalToReceive,
          totalTDS,
        });

        setIsLoading(false);

      } catch (error) {
        console.error('[AccountDashboard] Error fetching invoices:', error);
        setIsLoading(false);
      }
    };

    fetchInvoices();
  }, [currentPage, pageSize]);

  const searchInvoices = async (searchText: string) => {
  try {

    const companyGenId =
      localStorage.getItem("companyGenId");

    if (!companyGenId) return;

    const response =
      await miscBillingService.searchInvoices(
        companyGenId,
        searchText
      );

    const mappedData =
      mapAPIDataToTableFormat(
        response.data || []
      );

    setApiInvoices(mappedData);

  } catch (error) {
    console.error(
      "[AccountDashboard] Search failed",
      error
    );
  }
};
useEffect(() => {

  const search = globalFilter.trim();

  if (!search) {
    return;
  }

  const timer = setTimeout(() => {
    searchInvoices(search);
  }, 500);

  return () => clearTimeout(timer);

}, [globalFilter]);
  // Reset filters
  const resetFilters = () => {
    setIdentityFilter("");
    setIdentityValue("");
    setTimeFilter("range");
    setGlobalFilter("");
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    setStartDate(oneMonthAgo.toISOString().split("T")[0]);
    setEndDate(today.toISOString().split("T")[0]);

    if (gridRef.current?.api) {
      gridRef.current.api.setFilterModel(null);
      gridRef.current.api.setGridOption("quickFilterText", "");
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    if (gridRef.current?.api) {
      gridRef.current.api.exportDataAsCsv();
    }
  };

  // Chart data
  const pieChartData = {
    labels: ["Received", "Pending", "Loss"],
    datasets: [
      {
        data: [0, totals.totalInvoices, 0],
        backgroundColor: ["#4CAF50", "#FFC107", "#F44336"],
        borderWidth: 2,
      },
    ],
  };

  const barChartData = {
    labels: ["Total Amount", "To Receive", "Taxable Amount"],
    datasets: [
      {
        label: "Amount (INR)",
        data: [
          totals.totalFinalAmount,
          totals.totalToReceive,
          totals.totalTaxableAmount,
        ],
        backgroundColor: ["#2196F3", "#FFC107", "#4CAF50"],
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  // Get identity value options
  const getIdentityOptions = () => {
    if (!identityFilter) return [];

    const field =
      identityFilter === "company"
        ? "companyName"
        : identityFilter === "office"
          ? "officeName"
          : identityFilter === "surveyor"
            ? "surveyor"
            : "state";

    return [
      ...new Set(
        rowData.map((item) => item[field as keyof InvoiceData]),
      ),
    ].filter(Boolean);
  };

  const applyFilters = () => {
  if (!identityFilter || !identityValue) {
    gridRef.current?.api?.setFilterModel(null);
    return;
  }

  const fieldMap: any = {
    company: "companyName",
    office: "officeName",
    surveyor: "surveyor",
    state: "state",
  };

  const field = fieldMap[identityFilter];

  gridRef.current?.api?.setFilterModel({
    [field]: {
      filterType: "text",
      type: "equals",
      filter: identityValue,
    },
  });
};
  return (
    <section className="min-h-screen bg-background">
      <div className="max-w-[1800px] mx-auto px-4 py-6">
        <BackButton onClick={() => onNavigate("dashboard")} />

        {/* Page Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 dark:from-purple-800 dark:to-purple-900 rounded-xl shadow-lg p-6 mt-4 mb-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <i className="fas fa-file-invoice-dollar text-white text-3xl"></i>
              <h1 className="text-white text-2xl font-bold">
                ACCOUNT DASHBOARD
              </h1>
            </div>
            <div className="flex gap-3 flex-wrap">
              <Button
                onClick={() => setShowCharts(!showCharts)}
                className="bg-white text-purple-700 hover:bg-purple-50"
              >
                <i className={`fas fa-chart-bar mr-2`}></i>
                {showCharts ? "Hide Charts" : "Show Charts"}
              </Button>
              <Button
                onClick={() => setShowInvoiceModal(true)}
                className="bg-white text-purple-700 hover:bg-purple-50"
              >
                <i className="fas fa-plus mr-2"></i>
                Create New Invoice
              </Button>
              <Button onClick={exportToCSV} variant="secondary">
                <i className="fas fa-download mr-2"></i>
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        {showCharts && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-card rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">
                Invoice Status Distribution
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        {
                          name: "Received",
                          value: 0,
                          fill: "#4CAF50",
                        },
                        {
                          name: "Pending",
                          value: totals.totalInvoices,
                          fill: "#FFC107",
                        },
                        {
                          name: "Loss",
                          value: 0,
                          fill: "#F44336",
                        },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        percent > 0
                          ? `${name}: ${(percent * 100).toFixed(0)}%`
                          : ""
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[0, totals.totalInvoices, 0].map(
                        (entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              ["#4CAF50", "#FFC107", "#F44336"][
                              index
                              ]
                            }
                          />
                        ),
                      )}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Received (0)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">
                    Pending ({totals.totalInvoices})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-sm">Loss (0)</span>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">
                Invoice Amount Trends
              </h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      {
                        name: "Total Amount",
                        value: totals.totalFinalAmount,
                        fill: "#2196F3",
                      },
                      {
                        name: "To Receive",
                        value: totals.totalToReceive,
                        fill: "#FFC107",
                      },
                      {
                        name: "Taxable Amount",
                        value: totals.totalTaxableAmount,
                        fill: "#4CAF50",
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis
                      tickFormatter={(value) => "₹" + value}
                    />
                    <Tooltip
                      formatter={(value) =>
                        "₹" + value.toLocaleString()
                      }
                    />
                    <Bar dataKey="value">
                      {[0, 1, 2].map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            ["#2196F3", "#FFC107", "#4CAF50"][
                            index
                            ]
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm">
                    Total Amount (INR)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">
                    To Receive (INR)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">
                    Taxable Amount (INR)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters Section */}
        <div className="bg-card rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
              <Label htmlFor="identityFilter">Filter By</Label>
              <select
                id="identityFilter"
                className="w-full px-3 py-2 bg-input-background dark:bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                value={identityFilter}
                onChange={(e) => {
                  setIdentityFilter(e.target.value);
                  setIdentityValue("");
                }}
              >
                <option value="">Select Identity</option>
                <option value="company">Company</option>
                <option value="office">Office</option>
                <option value="surveyor">Surveyor</option>
                <option value="state">State</option>
              </select>
            </div>

            {identityFilter && (
              <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
                <Label htmlFor="identityValue">Value</Label>
                <select
                  id="identityValue"
                  className="w-full px-3 py-2 bg-input-background dark:bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  value={identityValue}
                  onChange={(e) =>
                    setIdentityValue(e.target.value)
                  }
                >
                  <option value="">All</option>
                  {getIdentityOptions().map((option) => (
                    <option
                      key={String(option)}
                      value={String(option)}
                    >
                      {String(option)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
              <Label htmlFor="timeFilter">Time Range</Label>
              <select
                id="timeFilter"
                className="w-full px-3 py-2 bg-input-background dark:bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="range">Date Range</option>
                <option value="month">Month</option>
                <option value="year">Financial Year</option>
              </select>
            </div>

            {timeFilter === "range" && (
              <>
                <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    type="date"
                    id="startDate"
                    value={startDate}
                    onChange={(e) =>
                      setStartDate(e.target.value)
                    }
                  />
                </div>
                <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    type="date"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </>
            )}

            {timeFilter === "month" && (
              <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
                <Label htmlFor="monthFilter">Month</Label>
                <select
                  id="monthFilter"
                  className="w-full px-3 py-2 bg-input-background dark:bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  value={monthFilter}
                  onChange={(e) =>
                    setMonthFilter(e.target.value)
                  }
                >
                  <option value="01">January</option>
                  <option value="02">February</option>
                  <option value="03">March</option>
                  <option value="04">April</option>
                  <option value="05">May</option>
                  <option value="06">June</option>
                  <option value="07">July</option>
                  <option value="08">August</option>
                  <option value="09">September</option>
                  <option value="10">October</option>
                  <option value="11">November</option>
                  <option value="12">December</option>
                </select>
              </div>
            )}

            {timeFilter === "year" && (
              <div className="flex flex-col gap-2 flex-1 min-w-[150px]">
                <Label htmlFor="yearFilter">
                  Financial Year
                </Label>
                <select
                  id="yearFilter"
                  className="w-full px-3 py-2 bg-input-background dark:bg-input border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
                  value={yearFilter}
                  onChange={(e) =>
                    setYearFilter(e.target.value)
                  }
                >
                  <option value="2025-2026">2025-2026</option>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2023-2024">2023-2024</option>
                </select>
              </div>
            )}

            <div className="flex flex-col gap-2 justify-end">
              <Button onClick={applyFilters} className="bg-purple-600 hover:bg-purple-700">
                Apply Filters
              </Button>
            </div>

            <div className="flex flex-col gap-2 justify-end">
              <Button
                onClick={resetFilters}
                variant="secondary"
              >
                <i className="fas fa-redo mr-2"></i>
                Reset Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Controls */}
        <div className="bg-card rounded-xl shadow-lg p-4 mb-6">
          <div className="flex justify-between items-center gap-4 flex-wrap">
            <div className="flex-1 max-w-md">
              <Input
                type="text"
               placeholder="Search Invoice / Reference / Policy / Claim No..."
                value={globalFilter}
                onChange={(e) =>
                  setGlobalFilter(e.target.value)
                }
                className="w-full"
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() =>
                  setShowHiddenColumns(!showHiddenColumns)
                }
                variant="outline"
              >
                <i className="fas fa-columns mr-2"></i>
                {showHiddenColumns ? "Hide" : "Show"} Hidden
                Columns
              </Button>
              <Button
                onClick={() => setGlobalFilter("")}
                variant="outline"
              >
                <i className="fas fa-times mr-2"></i>
                Clear Search
              </Button>
            </div>
          </div>
        </div>

        {/* AG Grid */}
        <div className="bg-card rounded-xl shadow-lg  mb-6 min-h-[500px]">
          <div
            className="ag-theme-alpine rounded-lg shadow-md"
            style={
              {
                 height: "430px",
                "--ag-header-background-color": "#9333ea",
                "--ag-header-foreground-color": "#fff",
                "--ag-border-color": "#e0e0e0",
                "--ag-row-border-color": "#e0e0e0",
                "--ag-background-color": "#ffffff",
                "--ag-foreground-color": "#333",
                "--ag-row-hover-color":
                  "rgba(147, 51, 234, 0.1)",
                "--ag-odd-row-background-color": "#ffffff",
              } as any
            }
          >
            <AgGridReact
              ref={gridRef}
              rowData={rowData}
              pagination={true}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              suppressPaginationPanel={true}
              paginationPageSize={pageSize}
              paginationPageSizeSelector={[10, 20, 50, 100]}
              animateRows={true}
              rowSelection={{ mode: "singleRow" }}
              //quickFilterText={globalFilter}
              theme="legacy"
             
            />
        
          </div>
              
            <div className="flex justify-end items-center gap-6 px-4 py-3 bg-white border-t">

  <div className="flex items-center gap-2">

    <span>Page Size:</span>

    <select
      value={pageSize}
      onChange={(e) => {

        const size = Number(e.target.value);

        setPageSize(size);
        setCurrentPage(0);

      }}
      className="border rounded px-2 py-1"
    >
      <option value={10}>10</option>
      <option value={20}>20</option>
      <option value={50}>50</option>
      <option value={100}>100</option>
    </select>

  </div>

  <div>
    {currentPage * pageSize + 1}
    -
    {Math.min(
      (currentPage + 1) * pageSize,
      totalRows
    )}{" "}
    of {totalRows}
  </div>

  <div className="flex items-center gap-3">

  {/* FIRST PAGE */}

  <button
    disabled={currentPage === 0}
    onClick={() => {
      setCurrentPage(0);
    }}
  >
    «
  </button>

  {/* PREV */}

  <button
    disabled={currentPage === 0}
    onClick={() => {

      const prevPage = currentPage - 1;

      setCurrentPage(prevPage);

    }}
  >
    ‹
  </button>

  {/* PAGE INFO */}

  <span>
    Page {currentPage + 1} of {totalPages}
  </span>

  {/* NEXT */}

  <button
    disabled={currentPage + 1 >= totalPages}
    onClick={() => {

      const nextPage = currentPage + 1;

      setCurrentPage(nextPage);

    }}
  >
    ›
  </button>

  {/* LAST PAGE */}

  <button
    disabled={currentPage + 1 >= totalPages}
    onClick={() => {
      setCurrentPage(totalPages - 1);
    }}
  >
    »
  </button>

</div>

</div>
        </div>
        

        {/* Invoice Creation Modal */}
        {showInvoiceModal && (
          <InvoiceCreationModal
            onClose={() => setShowInvoiceModal(false)}
            onNavigateToBilling={(caseData, formData) => {
              console.log(
                "[AccountDashboard] onNavigateToBilling called with:",
                caseData,
              );
              // Store data in localStorage for billing page to access
              localStorage.setItem(
                "surveymaster_billing_case",
                JSON.stringify(caseData),
              );
              localStorage.setItem(
                "surveymaster_billing_form",
                JSON.stringify(formData),
              );
              // Navigate directly to /accounts/billing with URI encoded parameters
              const refNo = encodeURIComponent(caseData.refNo);
              const assetDetail = encodeURIComponent(
                caseData.assetDetail,
              );
              //kishore start 10-12-2026
              const billingUrl = caseData.inspectionGenId
                ? `/accounts/billing?refNo=${refNo}&assetDetail=${assetDetail}&inspectionGenId=${caseData.inspectionGenId}`
                : `/accounts/billing?refNo=${refNo}&assetDetail=${assetDetail}&cattleIntimationGenId=${caseData.cattleIntimationGenId}`;

              console.log(
                "[AccountDashboard] Navigating to:",
                billingUrl,
              );
              navigate(billingUrl);

              //kishore end 10-12-2026
            }}
          />
        )}
      </div>
    </section>
  );
}