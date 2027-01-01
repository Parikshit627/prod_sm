import { useState, useEffect, useRef } from "react";
import {
  ChartBar,
  Columns,
  Download,
  LayoutList,
  Share2,
  Plus,
  Camera,
  Info,
  RefreshCw,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { miscDashboardService } from "../services/misc-dashboard-service";
import { ShareWizard } from "../../components/ShareWizardComponent/ShareWizard";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import { Chart, registerables } from "chart.js";
import { useAppDispatch } from "../../store/hooks";
import { resetAll as resetIncidentDetail } from "../../store/slices/incidentDetailSlice";
import { setSelectedCase as setReduxSelectedCase } from "../../store/slices/selectedCaseSlice";
import type { SelectedCaseData } from "../../store/slices/selectedCaseSlice";
import { useLocation, useNavigate } from "react-router-dom";
import { setActiveType } from "../../store/slices/miscIntimationSlice";

console.log("[MiscDashboard] Component imports loaded");
Chart.register(...registerables);
ModuleRegistry.registerModules([AllCommunityModule]);

const isFormInitiatedStatus = (value?: string): boolean => {
  const normalized = String(value || "")
    .toLowerCase()
    .replace(/\s+/g, " ");
  return (
    normalized.includes("form") &&
    (normalized.includes("initiat") || normalized.includes("intitiat"))
  );
};

export interface CaseData {
  // Display fields (for table)
  // sNo: number;
  intimationOn: string;
  refNo: string;
  insurer: string;
  tatdays: number;
  insurerName: string;
  policyNo: string;
  claimNo: string;
  dateLoss: string;
  placeLoss: string;
  assetDetail: string;
  estimatedAmount: number;
  provisionalAmount: number;
  branch: string;
  surveyor: string;
  staff: string;
  status: string;

  // Raw API fields (for Redux state)
  cattleIntimationGenId: number;
  referenceNo: string;
  dateIntimation: string;
  workshopName: string;
  backOfficer: string;
  createdBy: string;
  currentStatus: number;
  assignTo: string;
  currentStatusDes: string;
  origin?: string;
  destination?: string;
  netAssessment?: number;
  dashboardType?: string;
  photoUploadBypassed?: boolean;
}

interface MiscDashboardProps {
  /** Dark mode state */
  isDark: boolean;
  /** Dark mode toggle function */
  setIsDark: (value: boolean) => void;
  /** Initial data for the grid - can be passed from parent or fetched internally */
  initialData?: CaseData[];
  /** Callback when a reference number is clicked */
  onRefNoClick?: (caseData: CaseData) => void;
  /** Callback when share wizard needs to navigate to survey wizard */
  onNavigateToSurveyWizard?: (caseData: any) => void;
  /** Callback when "Add New Case" button is clicked */
  onAddNewCase?: (type: string) => void;
}

export function MiscDashboard({
  isDark,
  setIsDark,
  initialData = [],
  onRefNoClick,
  onNavigateToSurveyWizard,
  onAddNewCase,
}: MiscDashboardProps) {
  console.log("[MiscDashboard] Component rendered, isDark:", isDark);

  // Redux dispatch
  const dispatch = useAppDispatch();

  const [showCharts, setShowCharts] = useState(false);
  const [rowData, setRowData] = useState<CaseData[]>([]);
  const [filteredData, setFilteredData] = useState<CaseData[]>([]);
  const [showHiddenColumns, setShowHiddenColumns] = useState(false);
  const [globalFilter, setGlobalFilter] = useState("");
  const [shareWizardOpen, setShareWizardOpen] = useState(false);
  const [shareWizardCase, setShareWizardCase] = useState<any>(null);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [photoGuideCase, setPhotoGuideCase] = useState<CaseData | null>(null);
  const [showPhotoGuide, setShowPhotoGuide] = useState(false);
  const [loading, setLoading] = useState(false);
  const gridRef = useRef<any>(null);

  // Chart refs for integrated ChartsSection
  const pieChartRef = useRef<HTMLCanvasElement>(null);
  const barChartRef = useRef<HTMLCanvasElement>(null);
  const pieChartInstance = useRef<Chart | null>(null);
  const barChartInstance = useRef<Chart | null>(null);

  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filter states
  const [identityFilter, setIdentityFilter] = useState("all");
  const [identityValue, setIdentityValue] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [monthFilter, setMonthFilter] = useState("01");
  const [yearFilter, setYearFilter] = useState("2025-2026");
  const regCode = localStorage.getItem("regCode") || "";

  const userSurveyorLoginId = localStorage.getItem("userName") || "";
  const companyGenId = localStorage.getItem("companyGenId") || "";
  const roleId = localStorage.getItem("roleId") || "";
  const page = 0;
  const size = 100;

  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);

  const titles: Record<string, string> = {
    marine: "MARINE-CARGO DASHBOARD",
    engineering: "ENGINEERING DASHBOARD",
    fire: "FIRE DASHBOARD",
    misc: "CATTLE DASHBOARD",
  };

  const type = query.get("type") || "misc";

  const title = titles[type] || "CATTLE DASHBOARD";
  const isCattleDashboard =
    type === "misc" ||
    type === "cattle" ||
    type === "" ||
    title.toUpperCase().includes("CATTLE");

  // Reset incidentDetailSlice when component mounts
  useEffect(() => {
    console.log("[MiscDashboard] Resetting incidentDetailSlice Redux state");
    dispatch(resetIncidentDetail());
  }, [dispatch]);

  // Fetch cattle dashboard data from API

  useEffect(() => {
    console.log("[MiscDashboard] Starting data fetch useEffect");

    const typeMapping: Record<string, string[]> = {
      marine: ["marine"],
      fire: ["fire"],
      engineering: ["liability"],
      misc: ["cattle"],
    };

    const fetchCattleDashboardData = async () => {
      console.log("[MiscDashboard] Fetching dashboard data...");
      console.log("[MiscDashboard] Type:", type);

      const selectedTypes = typeMapping[type] || ["cattle"];

      if (!userSurveyorLoginId || !companyGenId || !roleId) {
        console.error("[MiscDashboard] Missing required parameters");
        return;
      }

      try {
        setLoading(true);

        const response = await miscDashboardService.getCattleDashboardData({
          userSurveyorLoginId,
          companyRegGenId: companyGenId,
          roleId,
          page: 0,
          size,
          nonMotorType: selectedTypes,
        });

        if (response.data && response.data.requests) {
          console.log("[MiscDashboard] Total Pages:", response.data.totalPages);

          console.log(
            "[MiscDashboard] Total Requests:",
            response.data.totalRequests,
          );

          let apiData = [...response.data.requests];

          const totalPages = response.data.totalPages || 1;

          if (totalPages > 1) {
            for (let currentPage = 1; currentPage < totalPages; currentPage++) {
              const nextResponse =
                await miscDashboardService.getCattleDashboardData({
                  userSurveyorLoginId,
                  companyRegGenId: companyGenId,
                  roleId,
                  page: currentPage,
                  size,
                  nonMotorType: selectedTypes,
                });

              if (nextResponse.data?.requests) {
                apiData = [...apiData, ...nextResponse.data.requests];
              }
            }
          }

          console.log("[MiscDashboard] All records loaded:", apiData.length);
          console.log(
  "[CATTLE DUPLICATE CHECK]",
  apiData
    .filter(
      (item: any) =>
        item.referenceNo === "SM0012/ATLS/2026-27/082"
    )
    .map((item: any) => ({
      cattleIntimationGenId: item.cattleIntimationGenId,
      referenceNo: item.referenceNo,
      currentStatus: item.currentStatus,
      currentStatusDes: item.currentStatusDes,
      createdDtm: item.createdDtm,
    }))
);

          const filteredRequests = apiData;

          console.log("[MiscDashboard] Filtered Data:", filteredRequests);

          // ✅ Transform data
          const transformedData: CaseData[] = filteredRequests.map(
            (item: any, index: number) => {
              const formatDate = (isoDate: string) => {
                if (!isoDate) return "";
                const date = new Date(isoDate);
                const day = String(date.getDate()).padStart(2, "0");
                const month = String(date.getMonth() + 1).padStart(2, "0");
                const year = date.getFullYear();
                return `${day}/${month}/${year}`;
              };
              const calculateTatDays = (createdDate: string) => {
                if (!createdDate) return 0;

                const created = new Date(createdDate);
                const today = new Date();

                created.setHours(0, 0, 0, 0);
                today.setHours(0, 0, 0, 0);

                const diffTime = today.getTime() - created.getTime();

                return Math.floor(diffTime / (1000 * 60 * 60 * 24));
              };

              return {
                sNo: index + 1,
                createdDtm: formatDate(item.createdDtm),
                tatdays: calculateTatDays(item.createdDtm),
                cattleIntimationGenId: item.cattleIntimationGenId,
                intimationOn: formatDate(item.dateIntimation),
                refNo: item.referenceNo,
                insurer: item.insurer?.toUpperCase(),
                insurerName: item.insurerName,
                policyNo: item.policyNo || "-",
                claimNo: item.claimNo || "-",
                dateLoss: formatDate(item.dateLoss),
                placeLoss: item.placeLoss || "-",
                assetDetail: item.assetDetail || "-",
                estimatedAmount: item.estimatedAmount || 0,
                provisionalAmount: item.provisionalAmount || 0,
                branch: item.branch || "-",
                surveyor: item.surveyor || "select",
                staff: item.backOfficer || "select",
                status: item.currentStatusDes || "NA",

                // Raw API fields
                referenceNo: item.referenceNo,
                dateIntimation: item.dateIntimation,
                workshopName: item.workshopName,
                backOfficer: item.backOfficer,
                createdBy: item.createdBy,
                currentStatus: item.currentStatus,
                assignTo: item.assignTo,
                currentStatusDes: item.currentStatusDes,
                origin: item.origin || "-",
                destination: item.destination || "-",
                netAssessment: item.netAssessment || 0,
              };
            },
          );

          console.log("[MiscDashboard] Final Data:", transformedData);

          setRowData(transformedData);
          setFilteredData(transformedData);
          setGlobalFilter("");
        } else {
          console.warn("[MiscDashboard] No data in API response");
          setRowData([]);
          setFilteredData([]);
        }
      } catch (error) {
        console.error("[MiscDashboard] Error fetching data:", error);
        setRowData([]);
        setFilteredData([]);
      } finally {
        setLoading(false);
        console.log("[MiscDashboard] Data fetch completed");
      }
    };

    fetchCattleDashboardData();
  }, [userSurveyorLoginId, companyGenId, roleId, page, size, type]);

  useEffect(() => {
    const typeFromUrl = query.get("type") ?? "misc";

    console.log("[MiscDashboard] Setting active type:", typeFromUrl);

    dispatch(setActiveType(typeFromUrl));
  }, [location.search]);

  useEffect(() => {
    if (initialData && initialData.length > 0) {
      console.log("[MiscDashboard] Using initialData prop:", initialData);
      setRowData(initialData);
      setFilteredData(initialData);
    }
  }, [initialData]);

  useEffect(() => {
    if (!globalFilter.trim()) {
      setFilteredData(rowData);
      return;
    }

    const filtered = rowData.filter((item) =>
      item.refNo?.toLowerCase().includes(globalFilter.toLowerCase()),
    );

    setFilteredData(filtered);
  }, [globalFilter, rowData]);

  const StatusCellRenderer = (props: any) => {
    const status = props.value;
    let className = "px-2 py-1 rounded-xl inline-block";

    if (status === "Closed") {
      className += " bg-[#d4edda] text-[#155724]";
    } else if (status === "Cancelled") {
      className += " bg-[#f8d7da] text-[#721c24]";
    } else {
      className += " bg-[#fff3cd] text-[#856404]";
    }

    return <span className={className}>{status}</span>;
  };

  const RefNoCellRenderer = (props: any) => {
    const handleRefNoClick = () => {
      console.log(
        "[MiscDashboard] Reference number clicked:",
        props.data.refNo,
      );
      console.log("[MiscDashboard] Complete case data:", props.data);

      // Save complete case data to Redux
      const selectedCaseData: SelectedCaseData = {
        // Display fields
        sNo: props.data.sNo,
        createdDtm: props.data.createdDtm,
        intimationOn: props.data.intimationOn,
        status: props.data.status,

        // API Response fields
        cattleIntimationGenId: props.data.cattleIntimationGenId,
        referenceNo: props.data.referenceNo,
        dateIntimation: props.data.dateIntimation,
        dateLoss: props.data.dateLoss,
        placeLoss: props.data.placeLoss,
        assetDetail: props.data.assetDetail,
        policyNo: props.data.policyNo,
        claimNo: props.data.claimNo,
        insurer: props.data.insurer,
        insurerName: props.data.insurerName,
        workshopName: props.data.workshopName,
        estimatedAmount: props.data.estimatedAmount,
        provisionalAmount: props.data.provisionalAmount,
        branch: props.data.branch,
        surveyor: props.data.surveyor,
        backOfficer: props.data.backOfficer,
        createdBy: props.data.createdBy,
        currentStatus: props.data.currentStatus,
        assignTo: props.data.assignTo,
        currentStatusDes: props.data.currentStatusDes,

        // Backwards compatibility
        refNo: props.data.refNo,
        staff: props.data.staff,
      };

      console.log(
        "[MiscDashboard] Dispatching selected case to Redux:",
        selectedCaseData,
      );
      dispatch(setReduxSelectedCase(selectedCaseData));

      const statusText = props.data.currentStatusDes || props.data.status || "";
      if (isFormInitiatedStatus(statusText)) {
        console.log(
          "[MiscDashboard] Form Initiated case - showing photo/document guide",
        );
        setPhotoGuideCase(props.data);
        setShowPhotoGuide(true);
        return;
      }

      // Call the callback if provided
      onRefNoClick?.({
        ...props.data,
        dashboardType: type,
      });
    };

    return (
      <span
        className="text-[#1a73e8] underline cursor-pointer hover:text-[#0d47a1] transition-colors font-mono"
        onClick={handleRefNoClick}
        title={
          isFormInitiatedStatus(
            props.data.currentStatusDes || props.data.status,
          )
            ? "Photo/document upload is pending - click for instructions"
            : "Open case"
        }
      >
        {props.value}
      </span>
    );
  };

  const ActionCellRenderer = (props: any) => {
    const handleShareClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      console.log("[MiscDashboard] Share icon clicked for case:", props.data);

      // Save complete case data to Redux
      const selectedCaseData: SelectedCaseData = {
        // Display fields
        sNo: props.data.sNo,
        createdDtm: props.data.createdDtm,
        intimationOn: props.data.intimationOn,
        status: props.data.status,

        // API Response fields
        cattleIntimationGenId: props.data.cattleIntimationGenId,
        referenceNo: props.data.referenceNo,
        dateIntimation: props.data.dateIntimation,
        dateLoss: props.data.dateLoss,
        placeLoss: props.data.placeLoss,
        assetDetail: props.data.assetDetail,
        policyNo: props.data.policyNo,
        claimNo: props.data.claimNo,
        insurer: props.data.insurer,
        insurerName: props.data.insurerName,
        workshopName: props.data.workshopName,
        estimatedAmount: props.data.estimatedAmount,
        provisionalAmount: props.data.provisionalAmount,
        branch: props.data.branch,
        surveyor: props.data.surveyor,
        backOfficer: props.data.backOfficer,
        createdBy: props.data.createdBy,
        currentStatus: props.data.currentStatus,
        assignTo: props.data.assignTo,
        currentStatusDes: props.data.currentStatusDes,

        // Backwards compatibility
        refNo: props.data.refNo,
        staff: props.data.staff,
      };

      console.log(
        "[MiscDashboard] Dispatching selected case to Redux:",
        selectedCaseData,
      );
      dispatch(setReduxSelectedCase(selectedCaseData));

      // Pass case data along with the correct dashboard product type
      const dashboardProductType =
        type === "marine"
          ? "MARINE"
          : type === "engineering"
            ? "ENGINEERING"
            : type === "fire"
              ? "FIRE"
              : "CATTLE";

      setShareWizardCase({
        ...props.data,
        productType: dashboardProductType,
      });
      // Set the selected case so Survey Wizard navigation works
      setSelectedCase(props.data);
      setShareWizardOpen(true);
    };

    return (
      <div className="flex items-center justify-center h-full">
        <button
          className="group relative p-2 bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
          onClick={handleShareClick}
          title="Share Case"
        >
          <Share2 size={16} className="text-white" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white animate-pulse"></span>
        </button>
      </div>
    );
  };

  const AmountFormatter = (props: any) => {
    return (
      "₹" +
      props.value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  };

  const columnDefs = [
    {
      headerName: "Created On",
      field: "createdDtm",
      width: 130,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "Ref No.",
      field: "refNo",
      width: 260,
      minWidth: 260,
      filter: "agDateColumnFilter",
      cellRenderer: RefNoCellRenderer,
    },
    {
      headerName: "Intimation On",
      field: "intimationOn",
      width: 130,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "Insurer",
      field: "insurerName",
      width: 200,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "Policy No",
      field: "policyNo",
      width: 200,
      filter: "agTextColumnFilter",
      cellClass: "font-mono text-xs tracking-tight",
    },
    {
      headerName: "TaT(Days)",
      field: "tatdays",
      width: 115,
      filter: "agTextColumnFilter",
      cellClass: "font-mono text-xs tracking-tight",
    },
    {
      headerName: "Claim No",
      field: "claimNo",
      width: 200,
      filter: "agTextColumnFilter",
      cellClass: "font-mono text-xs tracking-tight",
    },
    {
      headerName: "Date of Loss",
      field: "dateLoss",
      width: 130,
      filter: "agDateColumnFilter",
      hide: !showHiddenColumns,
    },
    {
      headerName: "Place of Loss",
      field: "placeLoss",
      width: 200,
      filter: "agTextColumnFilter",
      hide: !showHiddenColumns,
    },
    {
      headerName: "Asset Detail",
      field: "assetDetail",
      width: 180,
      filter: "agTextColumnFilter",
      cellClass: "text-[#ff9800]",
    },
    ...(type === "marine"
      ? [
          {
            headerName: "Origin",
            field: "origin",
            width: 180,
            filter: "agTextColumnFilter",
          },
          {
            headerName: "Destination",
            field: "destination",
            width: 180,
            filter: "agTextColumnFilter",
          },
          {
            headerName: "Net Assessment",
            field: "netAssessment",
            width: 180,
            filter: "agNumberColumnFilter",
            cellClass: "text-right",
            valueFormatter: AmountFormatter,
          },
        ]
      : []),

    {
      headerName: "Estimated Amount",
      field: "estimatedAmount",
      width: 150,
      filter: "agNumberColumnFilter",
      cellClass: "text-right",
      valueFormatter: AmountFormatter,
    },
    {
      headerName: "Provisional Amount",
      field: "provisionalAmount",
      width: 160,
      filter: "agNumberColumnFilter",
      hide: !showHiddenColumns,
      cellClass: "text-right",
      valueFormatter: AmountFormatter,
    },
    {
      headerName: "Branch",
      field: "branch",
      width: 180,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "Surveyor",
      field: "surveyor",
      width: 150,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "Back Officer",
      field: "staff",
      width: 150,
      filter: "agTextColumnFilter",
      hide: !showHiddenColumns,
    },
    {
      headerName: "Status",
      field: "status",
      width: 170,
      filter: "agTextColumnFilter",
      cellRenderer: StatusCellRenderer,
    },
    {
      headerName: "Action",
      width: 100,
      cellRenderer: ActionCellRenderer,
      pinned: "right",
      sortable: false,
      filter: false,
    },
  ];

  const defaultColDef = {
    resizable: true,
    sortable: true,
    filter: true,
    suppressMovable: false,
  };

  /**
   * Apply filters to the case data
   *
   * TODO: DATABASE INTEGRATION
   * For production, implement server-side filtering:
   * - Send filter parameters to API endpoint
   * - Let database handle the filtering (more efficient for large datasets)
   * - Implement pagination on server side
   */
  const applyFilters = () => {
    console.log("[MiscDashboard] Applying filters...", {
      identityFilter,
      identityValue,
      timeFilter,
    });
    let filtered = [...rowData];

    // Apply identity filter
    if (identityFilter !== "all" && identityValue !== "all") {
      if (identityFilter === "insurer") {
        filtered = filtered.filter((item) => item.insurer === identityValue);
      } else if (identityFilter === "branch") {
        filtered = filtered.filter((item) => item.branch === identityValue);
      } else if (identityFilter === "surveyor") {
        filtered = filtered.filter((item) => item.surveyor === identityValue);
      } else if (identityFilter === "backOfficer") {
        filtered = filtered.filter((item) => item.staff === identityValue);
      }
    }

    // Apply time filter
    if (timeFilter === "range" && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      filtered = filtered.filter((item) => {
        const itemDate = new Date(
          item.intimationOn.split("/").reverse().join("-"),
        );
        return itemDate >= start && itemDate <= end;
      });
    } else if (timeFilter === "month") {
      filtered = filtered.filter((item) => {
        const itemMonth = item.intimationOn.split("/")[1];
        return itemMonth === monthFilter;
      });
    } else if (timeFilter === "year") {
      const [startYear, endYear] = yearFilter
        .split("-")
        .map((y) => parseInt(y));
      const startYearDate = new Date(startYear, 3, 1);
      const endYearDate = new Date(endYear, 2, 31);

      filtered = filtered.filter((item) => {
        const itemDate = new Date(
          item.intimationOn.split("/").reverse().join("-"),
        );
        return itemDate >= startYearDate && itemDate <= endYearDate;
      });
    }

    setFilteredData(filtered);
  };

  const resetFilters = () => {
    console.log("[MiscDashboard] Resetting all filters");
    setIdentityFilter("all");
    setIdentityValue("all");
    setTimeFilter("all");
    setStartDate("");
    setEndDate("");
    setMonthFilter("01");
    setYearFilter("2025-2026");
    setGlobalFilter("");
    setFilteredData(rowData);
  };

  const exportData = () => {
    console.log("[MiscDashboard] Exporting data to CSV");
    if (gridRef.current?.api) {
      gridRef.current.api.exportDataAsCsv();
    }
  };

  const getIdentityOptions = () => {
    if (identityFilter === "insurer") {
      return [...new Set(rowData.map((item) => item.insurer))];
    } else if (identityFilter === "branch") {
      return [...new Set(rowData.map((item) => item.branch))];
    } else if (identityFilter === "surveyor") {
      return [...new Set(rowData.map((item) => item.surveyor))];
    } else if (identityFilter === "backOfficer") {
      return [...new Set(rowData.map((item) => item.staff))];
    }
    return [];
  };

  // Calculate case statistics for charts
  const calculateCaseStats = (data: CaseData[]) => {
    const totalCases = data.length;
    const closedCases = data.filter((item) => item.status === "Closed").length;
    const cancelledCases = data.filter(
      (item) => item.status === "Cancelled",
    ).length;
    const pendingCases = totalCases - closedCases - cancelledCases;

    return {
      total: totalCases,
      closed: closedCases,
      pending: pendingCases,
      cancelled: cancelledCases,
    };
  };

  // Chart rendering effect
  useEffect(() => {
    if (!showCharts) return;

    const stats = calculateCaseStats(filteredData);

    // Create Pie Chart
    if (pieChartRef.current) {
      if (pieChartInstance.current) {
        pieChartInstance.current.destroy();
      }

      const ctx = pieChartRef.current.getContext("2d");
      if (ctx) {
        pieChartInstance.current = new Chart(ctx, {
          type: "pie",
          data: {
            labels: ["Complete Cases", "Pending Cases", "Cancelled"],
            datasets: [
              {
                data: [stats.closed, stats.pending, stats.cancelled],
                backgroundColor: ["#4CAF50", "#FF9800", "#F44336"],
                borderColor: "#fff",
                borderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    const label = context.label || "";
                    const value = context.raw || 0;
                    const total = (context.dataset.data as number[]).reduce(
                      (a, b) => a + b,
                      0,
                    );
                    const percentage = Math.round(
                      (Number(value) / total) * 100,
                    );
                    return `${label}: ${value} (${percentage}%)`;
                  },
                },
              },
            },
          },
        });
      }
    }

    // Create Bar Chart
    if (barChartRef.current) {
      if (barChartInstance.current) {
        barChartInstance.current.destroy();
      }

      const ctx = barChartRef.current.getContext("2d");
      if (ctx) {
        barChartInstance.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: [
              "Total Cases",
              "Pending Cases",
              "Complete Cases",
              "Cancelled",
            ],
            datasets: [
              {
                label: "Case Count",
                data: [
                  stats.total,
                  stats.pending,
                  stats.closed,
                  stats.cancelled,
                ],
                backgroundColor: ["#2196F3", "#FF9800", "#4CAF50", "#F44336"],
                borderColor: "#fff",
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                grid: {
                  color: "#e0e0e0",
                },
              },
              x: {
                grid: { display: false },
              },
            },
            plugins: {
              legend: { display: false },
            },
          },
        });
      }
    }

    return () => {
      if (pieChartInstance.current) {
        pieChartInstance.current.destroy();
      }
      if (barChartInstance.current) {
        barChartInstance.current.destroy();
      }
    };
  }, [filteredData, showCharts]);

  return (
    <div className="min-h-screen bg-[#fffef7]">
      {/* Top Nav Bar (Black) - Removed dark mode toggle */}
      <div className="bg-black text-white px-5 flex justify-end items-center h-[50px] shadow-sm">
        {/* Dark mode toggle removed as we only use light mode */}
      </div>

      {/* Page Header (Orange) */}
      <div className="bg-[#ff9800] text-[#333] px-5 py-2 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shadow-sm">
        <div className="flex items-center gap-2">
          <LayoutList size={24} />
          <span className="text-lg">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setShowCharts(!showCharts)}
            className={`bg-[#ff9800] hover:bg-[#ffb74d] text-[#333] border-2 border-transparent ${!showCharts ? "border-[#f57c00]" : ""} h-8 text-sm px-3`}
          >
            <ChartBar size={14} className="mr-1.5" />
            {showCharts ? "Hide Charts" : "Show Charts"}
          </Button>
        </div>
      </div>

      {/* Charts Section */}
      {showCharts && (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card rounded-lg p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[#f57c00]">Case Distribution</span>
            </div>
            <div className="relative h-[150px] lg:h-[125px]">
              <canvas ref={pieChartRef}></canvas>
            </div>
            <div className="flex justify-center flex-wrap gap-2.5 mt-4">
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#4CAF50]"></div>
                <span>
                  Complete ({calculateCaseStats(filteredData).closed})
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#FF9800]"></div>
                <span>
                  Pending ({calculateCaseStats(filteredData).pending})
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#F44336]"></div>
                <span>
                  Cancelled ({calculateCaseStats(filteredData).cancelled})
                </span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[#f57c00]">Case Trends</span>
            </div>
            <div className="relative h-[150px] lg:h-[125px]">
              <canvas ref={barChartRef}></canvas>
            </div>
            <div className="flex justify-center flex-wrap gap-2.5 mt-4">
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#2196F3]"></div>
                <span>
                  Total Cases ({calculateCaseStats(filteredData).total})
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#FF9800]"></div>
                <span>
                  Pending Cases ({calculateCaseStats(filteredData).pending})
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#4CAF50]"></div>
                <span>
                  Complete Cases ({calculateCaseStats(filteredData).closed})
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <div className="w-3 h-3 rounded-full bg-[#F44336]"></div>
                <span>
                  Cancelled Cases ({calculateCaseStats(filteredData).cancelled})
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="mx-5 mb-4 p-4 bg-card rounded-lg shadow-sm">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Filter By</Label>
            <Select
              value={identityFilter}
              onValueChange={(value) => {
                setIdentityFilter(value);
                setIdentityValue("all");
              }}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Identities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Identities</SelectItem>
                <SelectItem value="insurer">Insurer</SelectItem>
                <SelectItem value="branch">Branch</SelectItem>
                <SelectItem value="surveyor">Surveyor</SelectItem>
                <SelectItem value="backOfficer">Back Officer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {identityFilter !== "all" && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Value</Label>
              <Select value={identityValue} onValueChange={setIdentityValue}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {getIdentityOptions().map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs">Time Range</Label>
            <Select value={timeFilter} onValueChange={setTimeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="All Time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="range">Date Range</SelectItem>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="year">Financial Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {timeFilter === "range" && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Date Range</Label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-[140px]"
                />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-[140px]"
                />
              </div>
            </div>
          )}

          {timeFilter === "month" && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Month</Label>
              <Select value={monthFilter} onValueChange={setMonthFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="01">January</SelectItem>
                  <SelectItem value="02">February</SelectItem>
                  <SelectItem value="03">March</SelectItem>
                  <SelectItem value="04">April</SelectItem>
                  <SelectItem value="05">May</SelectItem>
                  <SelectItem value="06">June</SelectItem>
                  <SelectItem value="07">July</SelectItem>
                  <SelectItem value="08">August</SelectItem>
                  <SelectItem value="09">September</SelectItem>
                  <SelectItem value="10">October</SelectItem>
                  <SelectItem value="11">November</SelectItem>
                  <SelectItem value="12">December</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {timeFilter === "year" && (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Financial Year</Label>
              <Select value={yearFilter} onValueChange={setYearFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2025-2026">2025-2026</SelectItem>
                  <SelectItem value="2024-2025">2024-2025</SelectItem>
                  <SelectItem value="2023-2024">2023-2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <Button
            onClick={applyFilters}
            className="bg-[#ff9800] hover:bg-[#ffb74d] text-[#333]"
          >
            Apply Filters
          </Button>
          <Button onClick={resetFilters} variant="secondary">
            Reset
          </Button>
        </div>
      </div>

      {/* Grid Controls */}
      <div className="mx-5 mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex-1 max-w-md">
          <Input
            type="text"
            placeholder="Search Reference Number..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            onClick={() => setShowHiddenColumns(!showHiddenColumns)}
            className={`bg-[#ff9800] hover:bg-[#ffb74d] text-[#333] border-2 border-transparent ${showHiddenColumns ? "border-[#f57c00]" : ""}`}
          >
            <Columns size={16} className="mr-2" />
            {showHiddenColumns ? "Hide Columns" : "Show Hidden Columns"}
          </Button>
          <Button onClick={exportData} variant="secondary">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          {isCattleDashboard && (
            <Button
              onClick={() => navigate("/misc/cattle-claim-sync")}
              className="bg-[#ff9800] text-[#333] hover:bg-[#ffb74d]"
            >
              <RefreshCw size={16} className="mr-2" />
              Sync Insurance Claim
            </Button>
          )}
          <Button
            onClick={() => onAddNewCase?.(type)}
            className="bg-[#ff9800] hover:bg-[#ffb74d] text-[#333]"
          >
            <Plus size={16} className="mr-2" />
            Add New Case
          </Button>
        </div>
      </div>

      {/* AG Grid */}
      <div className="mx-5 mb-5 flex">
        <div className="w-[80px] border-l border-t border-b border-[#e0e0e0] rounded-l-lg overflow-hidden bg-white text-[#333] text-sm">
          <div
            className="flex items-center justify-center font-medium border-b"
            style={{
              height: "49px",
              width: "38px",
              backgroundColor: "#ff9800",
              color: "#333",
              borderTopLeftRadius: "8px",
            }}
          >
            S.No
          </div>
          <div id="serialColumn">
            {filteredData
              .slice(currentPage * pageSize, (currentPage + 1) * pageSize)
              .map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-center border-b"
                  style={{
                    height: "42px",
                    borderColor: "#e0e0e0",
                  }}
                >
                  {currentPage * pageSize + index + 1}
                </div>
              ))}
          </div>
        </div>
        <div
          className="flex-1 ag-theme-alpine rounded-r-lg  shadow-md"
          id="gridContainer"
          style={
            {
              "--ag-header-background-color": "#ff9800",
              "--ag-header-foreground-color": "#333",
              "--ag-border-color": "#e0e0e0",
              "--ag-row-border-color": "#e0e0e0",
              "--ag-background-color": "#ffffff",
              "--ag-foreground-color": "#333",
              "--ag-row-hover-color": "rgba(255, 152, 0, 0.1)",
              "--ag-odd-row-background-color": "#ffffff",
            } as any
          }
        >
          <AgGridReact
            onPaginationChanged={() => {
              if (gridRef.current?.api) {
                setCurrentPage(gridRef.current.api.paginationGetCurrentPage());
                setPageSize(gridRef.current.api.paginationGetPageSize());
              }
            }}
            ref={gridRef}
            rowData={filteredData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            pagination={true}
            paginationPageSize={10}
            paginationPageSizeSelector={[10, 20, 50, 100]}
            animateRows={true}
            //quickFilterText={globalFilter}
            theme="legacy"
            domLayout="autoHeight"
          />
        </div>
      </div>

      {/* Share Wizard Slider */}
      <ShareWizard
        isOpen={shareWizardOpen}
        onClose={() => setShareWizardOpen(false)}
        caseData={shareWizardCase}
        onNavigateToSurveyWizard={() => {
          setShareWizardOpen(false);
          onNavigateToSurveyWizard?.(selectedCase);
        }}
      />

      <AlertDialog open={showPhotoGuide} onOpenChange={setShowPhotoGuide}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-amber-700">
              <Camera className="h-5 w-5" />
              Photo / document upload is pending
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6">
              This case is currently at <strong>Form Initiated</strong> stage.
              Please complete the photo survey and upload the required documents
              first. The <strong>Incident Detail</strong> and the remaining tabs
              will open for data entry only after the photo/document step is
              completed.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <div className="mb-1 flex items-center gap-2 font-semibold">
              <Info className="h-4 w-4" />
              Before opening the case:
            </div>
            <ol className="ml-5 list-decimal space-y-1">
              <li>Open the Photo Wizard for this reference number.</li>
              <li>Capture/upload the required photos and documents.</li>
              <li>
                Return to the case and fill the Incident Detail and other tabs.
              </li>
            </ol>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
            <AlertDialogAction
              className="open-case-anyway-btn"
              onClick={() => {
                const caseData = photoGuideCase;
                setShowPhotoGuide(false);
               if (caseData) {
    const updatedCase = {
      ...caseData,
      dashboardType: type,
      ...(type === "marine" || type === "engineering" || type === "misc" ||type === "cattle"
        ? { photoUploadBypassed: true }
        : {}),
    };

    onRefNoClick?.(updatedCase);
  }
}}
            >
              Open Case Anyway
            </AlertDialogAction>
            <AlertDialogAction
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => {
                const caseData = photoGuideCase;
                setShowPhotoGuide(false);
                if (!caseData) return;
                const refNo = caseData.referenceNo || caseData.refNo || "";
                const photoUrl = `/misc/photo-wizard/${encodeURIComponent(refNo)}?cattleIntimationGenId=${caseData.cattleIntimationGenId ?? ""}&assetDetail=${encodeURIComponent(caseData.assetDetail || "")}`;
                navigate(photoUrl);
              }}
            >
              Open Photo Upload
            </AlertDialogAction>
        <style>
  {`
    .open-case-anyway-btn,
    .open-case-anyway-btn:hover,
    .open-case-anyway-btn:focus,
    .open-case-anyway-btn:active {
      background: #000000 !important;
      background-color: #000000 !important;
      color: #ffffff !important;
      border: 1px solid #000000 !important;
      opacity: 1 !important;
      visibility: visible !important;
      box-shadow: none !important;
    }
  `}
</style>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
