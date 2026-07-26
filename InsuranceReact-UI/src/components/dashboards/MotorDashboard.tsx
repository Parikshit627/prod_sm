import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Plus, BarChart, Download, Columns, Search, Filter, MoreHorizontal, Car, Settings, Share, Mail, Building, Wrench, User, RefreshCw } from 'lucide-react';
import { CreateSurveyCaseForm } from '../forms/CreateSurveyCaseForm';
import { motorDashboardService } from '../../services/motor-dashboard-service';
import { apiService } from '../../services/api-service';
import * as XLSX from 'xlsx';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

interface MotorDashboardProps {
  showToast: (message: string) => void;
  onSwitchToSurvey?: () => void;
  onNavigateToCase?: (caseData: MotorCaseData) => void;
}

interface MotorCaseData {
  insuranceClaimId: number; // Unique ID of the claim
  dateOfIntimation: string; // Date when the claim was intimated
  referenceNo: string; // Unique reference number
  insurerAbbreviation: string; // Abbreviation of the insurer
  policyNo: string; // Policy number
  claimNo: string; // Claim number
  deputingOfficeName: string; // Name of the deputing office
  department: string; // Department type (e.g., Motor)
  type: string; // Vehicle category (e.g., Private, Commercial)
  asset: string; // Vehicle registration number
  insuredName: string; // Name of the insured
  surveyLocationName: string; // Name of the workshop/location
  surveyor: string; // Name of the assigned surveyor
  branch: string; // Branch name
  officer: string; // Name of the handling officer
  updateDate: string; // Date of last update or closure
  insuredMobileNo: string; // Mobile number of the insured
}

interface DashboardCountData {
  all_count: number;
  pending_count: number;
  complete_count: number;
  cancelled_count: number;
}

export function MotorDashboard({ showToast, onSwitchToSurvey, onNavigateToCase }: MotorDashboardProps) {
  console.log('[MotorDashboard] Component initializing');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCharts, setShowCharts] = useState(true);
  const [showHiddenColumns, setShowHiddenColumns] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');
  const [searchText, setSearchText] = useState('');

  // User data from localStorage
  const [userName, setUserName] = useState('');
  const [companyGenId, setCompanyGenId] = useState('');
  const [roleId, setRoleId] = useState<string[]>([]);

  // Pagination state
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(0);
  const [dashboardTabCount, setDashboardTabCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  // Dashboard count data
  const [dashboardDatas, setDashboardDatas] = useState<DashboardCountData>({
    all_count: 0,
    pending_count: 0,
    complete_count: 0,
    cancelled_count: 0,
  });

  // Loading state
  const [isLoading, setIsLoading] = useState(false);

  // Filter states
  const [identityFilter, setIdentityFilter] = useState('');
  const [identityValue, setIdentityValue] = useState('');
  const [timeFilter, setTimeFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('2025-2026');

  const [rowData, setRowData] = useState<MotorCaseData[]>([]);
  // Table filtering state
  const [filteredRowData, setFilteredRowData] = useState<MotorCaseData[]>([]);

  const pieChartRef = useRef<HTMLCanvasElement>(null);
  const barChartRef = useRef<HTMLCanvasElement>(null);
  const pieChartInstance = useRef<any>(null);
  const barChartInstance = useRef<any>(null);

  // Action menu state
  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);

  // Initialize user data and page size from localStorage
  useEffect(() => {
    console.log('[MotorDashboard] Initializing user data from localStorage');
    const storedUserName = localStorage.getItem('userName') || '';
    const storedCompanyGenId = localStorage.getItem('companyGenId') || '';
    const storedRoleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    const savedPageSize = localStorage.getItem('pageSize');

    setUserName(storedUserName);
    setCompanyGenId(storedCompanyGenId);
    setRoleId(storedRoleId);
    setPageSize(savedPageSize ? +savedPageSize : 50);

    console.log('[MotorDashboard] User data loaded:', {
      userName: storedUserName,
      companyGenId: storedCompanyGenId,
      roleId: storedRoleId,
      pageSize: savedPageSize ? +savedPageSize : 50,
    });
  }, []);

  // Fetch dashboard count data
  const fetchDashboardCountData = async (branchId: string | null = null) => {
    console.log('[MotorDashboard] Fetching dashboard count data');
    try {
      const params = {
        userLoginId: userName,
        companyRegGenId: companyGenId,
        roleId: roleId.join(','),
        branchId: branchId || 'null',
      };

      console.log('[MotorDashboard] Dashboard count params:', params);
      const response = await apiService.Dasboard_Count_Data(params);
      console.log('[MotorDashboard] Dashboard count response:', response);

      setDashboardDatas(response.data);
      setTotalCount(response.data.all_count);
    } catch (error) {
      console.error('[MotorDashboard] Error fetching dashboard count:', error);
      showToast('Error fetching dashboard statistics');
    }
  };

  // Fetch motor dashboard data
  const fetchMotorDashboardData = async (
    branchId: string | null = null,
    dashboardRange: string = '0,50',
    dashboardType: string = 'all'
  ) => {
    console.log('[MotorDashboard] Fetching motor dashboard data');
    setIsLoading(true);

    try {
      const params = {
        userSurveyorLoginId: userName,
        roleId: roleId.join(','),
        companyRegGenId: companyGenId,
        dashboardRange: dashboardRange,
        dashboardType: dashboardType,
        branchId: branchId || 'null',
      };

      console.log('[MotorDashboard] Motor dashboard params:', params);
      const response = await motorDashboardService.getMotorDashboard(params);
      console.log('[MotorDashboard] Motor dashboard response:', response);

      if (response.httpStatus === 'OK' && response.data) {
        setRowData(response.data);
        setFilteredRowData(response.data);
      }
    } catch (error) {
      console.error('[MotorDashboard] Error fetching motor dashboard data:', error);
      showToast('Error fetching dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  // Initial data fetch when user data is available
  useEffect(() => {
    if (userName && companyGenId && roleId.length > 0) {
      console.log('[MotorDashboard] User data available, fetching initial data');
      const dashboardRange = `${dashboardTabCount},${dashboardTabCount + pageSize}`;
      fetchDashboardCountData(null);
      fetchMotorDashboardData(null, dashboardRange, 'all');
    }
  }, [userName, companyGenId, roleId, pageSize]);

  // Refresh function
  const onRefresh = () => {
    console.log('[MotorDashboard] Refreshing data');
    setSearchText('');
    setGlobalFilter('');
    const dashboardRange = `${dashboardTabCount},${dashboardTabCount + pageSize}`;
    fetchDashboardCountData(null);
    fetchMotorDashboardData(null, dashboardRange, 'all');
    showToast('Dashboard refreshed');
  };

  // Apply search filter
  const applyFilter = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('[MotorDashboard] Applying search filter');
    const searchValue = event.target.value.toLowerCase().trim();
    setSearchText(searchValue);
    setGlobalFilter(searchValue);

    if (!searchValue) {
      setFilteredRowData(rowData);
      return;
    }

    const filtered = rowData.filter(item =>
      item.referenceNo?.toLowerCase().includes(searchValue) ||
      item.insurerAbbreviation?.toLowerCase().includes(searchValue) ||
      item.policyNo?.toLowerCase().includes(searchValue) ||
      item.claimNo?.toLowerCase().includes(searchValue) ||
      item.asset?.toLowerCase().includes(searchValue)
    );

    setFilteredRowData(filtered);
    console.log('[MotorDashboard] Filtered results:', filtered.length);
  };

  // Handle row click - only for Ref No column
  const handleRefNoClick = (row: MotorCaseData) => {
    console.log('[MotorDashboard] Ref No clicked:', row);
    // Navigate to Basic_view with insuranceClaimId
    // Replace "/" with "-" in the reference number for URL
    if (onNavigateToCase) {
      onNavigateToCase(row);
    }
  };

  // Ref No Cell Renderer - clickable
  const RefNoCellRenderer = ({ data }: { data: MotorCaseData }) => {
    return (
      <span
        onClick={(e) => {
          e.stopPropagation();
          handleRefNoClick(data);
        }}
        className="cursor-pointer text-blue-600 hover:text-blue-800 font-semibold underline"
        title="Click to view case details"
      >
        {data.referenceNo}
      </span>
    );
  };

  // Handle pagination change
  const handlePageChange = (newPage: number) => {
    console.log('[MotorDashboard] Page change to:', newPage);
    setCurrentPage(newPage);
    const newDashboardTabCount = newPage * pageSize;
    setDashboardTabCount(newDashboardTabCount);

    const dashboardRange = `${newDashboardTabCount},${newDashboardTabCount + pageSize}`;
    console.log('[MotorDashboard] Dashboard range:', dashboardRange);
    fetchMotorDashboardData(null, dashboardRange, 'all');
  };

  // Handle page size change
  const handlePageSizeChange = (newSize: number) => {
    console.log('[MotorDashboard] Page size change to:', newSize);
    setPageSize(newSize);
    localStorage.setItem('pageSize', newSize.toString());
    setCurrentPage(0);
    setDashboardTabCount(0);

    const dashboardRange = `0,${newSize}`;
    fetchMotorDashboardData(null, dashboardRange, 'all');
  };

  // Export to Excel using XLSX
  const exportToExcel = () => {
    console.log('[MotorDashboard] Exporting to Excel');
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0]; // Format: YYYY-MM-DD

    const dataToExport = filteredRowData.length > 0 ? filteredRowData : rowData;
    const exportData = dataToExport.map((item, index) => ({
      'S.No': index + 1,
      'Intimation On': item.dateOfIntimation ? new Date(item.dateOfIntimation).toLocaleDateString('en-GB') : '',
      'Ref No.': item.referenceNo || '',
      'Insurer': item.insurerAbbreviation || '',
      'Policy No': item.policyNo || '',
      'Claim No': item.claimNo || '',
      'Deputing Office': item.deputingOfficeName || '',
      'Vehicle Type': item.department || '',
      'Vehicle Category': item.type || '',
      'Vehicle No': item.asset || '',
      'Insured': item.insuredName || '',
      'Workshop': item.surveyLocationName || '',
      'Surveyor': item.surveyor || '',
      'Branch': item.branch || '',
      'Staff': item.officer || '',
      'Closed On': item.updateDate ? new Date(item.updateDate).toLocaleString('en-GB') : ''
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Motor Dashboard');
    XLSX.writeFile(wb, `Motor_Dashboard_${dateStr}.xlsx`);

    showToast(`Exported ${exportData.length} cases to Excel`);
    console.log('[MotorDashboard] Export completed');
  };

  // Action renderer component
  const ActionRenderer = ({ data }: { data: MotorCaseData }) => {
    const [showMenu, setShowMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close menu when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          setShowMenu(false);
        }
      };

      if (showMenu) {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
        };
      }
    }, [showMenu]);

    const handleActionClick = (action: string) => {
      let message = '';

      switch (action) {
        case 'link':
          message = `Share link for case ${data.referenceNo}`;
          break;
        case 'mail':
          message = `Send email for case ${data.referenceNo}`;
          break;
        case 'insurer':
          message = `Contact insurer for case ${data.referenceNo}`;
          break;
        case 'workshop':
          message = `Contact workshop for case ${data.referenceNo}`;
          break;
        case 'insured':
          message = `Contact insured for case ${data.referenceNo}`;
          break;
      }

      showToast(message);
      setShowMenu(false);
    };

    const handleMenuToggle = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowMenu(!showMenu);
    };

    return (
      <div className="relative" ref={menuRef}>
        <button
          onClick={handleMenuToggle}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors"
          title="Actions"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

        {showMenu && (
          <div className="absolute right-0 top-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg z-50 min-w-48">
            <button
              onClick={() => handleActionClick('link')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-md"
            >
              <Share className="h-4 w-4" />
              Share Link
            </button>
            <button
              onClick={() => handleActionClick('mail')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Mail className="h-4 w-4" />
              Send Email
            </button>
            <button
              onClick={() => handleActionClick('insurer')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Building className="h-4 w-4" />
              Contact Insurer
            </button>
            <button
              onClick={() => handleActionClick('workshop')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Wrench className="h-4 w-4" />
              Contact Workshop
            </button>
            <button
              onClick={() => handleActionClick('insured')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 last:rounded-b-md"
            >
              <User className="h-4 w-4" />
              Contact Insured
            </button>
          </div>
        )}
      </div>
    );
  };

  // Global filter implementation
  useEffect(() => {
    if (!globalFilter) {
      setFilteredRowData(rowData);
      return;
    }

    const filtered = rowData.filter(caseItem =>
      Object.values(caseItem).some(value =>
        value.toString().toLowerCase().includes(globalFilter.toLowerCase())
      )
    );

    setFilteredRowData(filtered);
  }, [globalFilter, rowData]);

  // Initialize charts
  useEffect(() => {
    const loadChartJS = async () => {
      try {
        // Import Chart.js correctly
        await import('chart.js/auto');
        const { Chart } = await import('chart.js');

        // Create pie chart
        if (pieChartRef.current && showCharts) {
          if (pieChartInstance.current) {
            pieChartInstance.current.destroy();
          }

          const ctx = pieChartRef.current.getContext('2d');
          if (ctx) {
            const completeCases = dashboardDatas.complete_count;
            const pendingCases = dashboardDatas.pending_count;
            const cancelledCases = dashboardDatas.cancelled_count;

            pieChartInstance.current = new Chart(ctx, {
              type: 'pie',
              data: {
                labels: ['Complete Cases', 'Pending Cases', 'Cancelled'],
                datasets: [{
                  data: [completeCases, pendingCases, cancelledCases],
                  backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
                  borderColor: '#fff',
                  borderWidth: 2
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  },
                  tooltip: {
                    callbacks: {
                      label: function (context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        const total = context.dataset.data.reduce((a: any, b: any) => a + b, 0);
                        const percentage = Math.round((value as number / total) * 100);
                        return `${label}: ${value} (${percentage}%)`;
                      }
                    }
                  }
                }
              }
            });
          }
        }

        // Create bar chart
        if (barChartRef.current && showCharts) {
          if (barChartInstance.current) {
            barChartInstance.current.destroy();
          }

          const ctx = barChartRef.current.getContext('2d');
          if (ctx) {
            const totalCases = dashboardDatas.all_count;
            const pendingCases = dashboardDatas.pending_count;
            const completeCases = dashboardDatas.complete_count;
            const cancelledCases = dashboardDatas.cancelled_count;

            barChartInstance.current = new Chart(ctx, {
              type: 'bar',
              data: {
                labels: ['Total Cases', 'Pending Cases', 'Complete Cases', 'Cancelled'],
                datasets: [{
                  label: 'Case Count',
                  data: [totalCases, pendingCases, completeCases, cancelledCases],
                  backgroundColor: ['#2196F3', '#FFC107', '#4CAF50', '#F44336'],
                  borderColor: '#fff',
                  borderWidth: 1
                }]
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                },
                plugins: {
                  legend: {
                    display: false
                  }
                }
              }
            });
          }
        }
      } catch (error) {
        console.error('[MotorDashboard] Error loading Chart.js:', error);
        showToast('Charts temporarily unavailable');
      }
    };

    if (showCharts && dashboardDatas.all_count > 0) {
      loadChartJS();
    }

    return () => {
      if (pieChartInstance.current) {
        pieChartInstance.current.destroy();
      }
      if (barChartInstance.current) {
        barChartInstance.current.destroy();
      }
    };
  }, [showCharts, dashboardDatas]);

  // Global filter handler
  const onGlobalFilterChange = (value: string) => {
    setGlobalFilter(value);
  };

  // Identity filter change handler
  const onIdentityFilterChange = (value: string) => {
    setIdentityFilter(value);
    setIdentityValue('');
  };

  // Time filter change handler
  const onTimeFilterChange = (value: string) => {
    setTimeFilter(value);
  };

  // Apply filters
  const applyFilters = () => {
    let filteredData = rowData;

    // Apply identity filter
    if (identityFilter && identityValue) {
      if (identityFilter === 'insurer') {
        filteredData = filteredData.filter(item => item.insurerAbbreviation === identityValue);
      } else if (identityFilter === 'branch') {
        filteredData = filteredData.filter(item => item.branch === identityValue);
      } else if (identityFilter === 'surveyor') {
        filteredData = filteredData.filter(item => item.surveyor === identityValue);
      } else if (identityFilter === 'backOfficer') {
        filteredData = filteredData.filter(item => item.officer === identityValue);
      }
    }

    // Apply time filter
    if (timeFilter === 'range' && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.dateOfIntimation);
        return itemDate >= start && itemDate <= end;
      });
    } else if (timeFilter === 'month' && monthFilter) {
      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.dateOfIntimation);
        const itemMonth = (itemDate.getMonth() + 1).toString().padStart(2, '0');
        return itemMonth === monthFilter;
      });
    } else if (timeFilter === 'year' && yearFilter) {
      const startYear = parseInt(yearFilter.split('-')[0]);
      const endYear = parseInt(yearFilter.split('-')[1]);

      const startDateFY = new Date(startYear, 3, 1); // April 1
      const endDateFY = new Date(endYear, 2, 31);   // March 31

      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.dateOfIntimation);
        return itemDate >= startDateFY && itemDate <= endDateFY;
      });
    }

    setFilteredRowData(filteredData);
    showToast(`Filters applied. Showing ${filteredData.length} cases.`);
  };

  // Reset filters
  const resetFilters = () => {
    setIdentityFilter('');
    setIdentityValue('');
    setTimeFilter('');
    setMonthFilter('');
    setYearFilter('2025-2026');
    setGlobalFilter('');
    setSearchText('');

    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);

    setStartDate(oneMonthAgo.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);

    setFilteredRowData(rowData);
    showToast('All filters reset.');
  };

  // Toggle columns
  const toggleColumns = () => {
    setShowHiddenColumns(!showHiddenColumns);
  };

  // Handle case creation
  const handleCreateCase = (caseData: any) => {
    console.log('[MotorDashboard] Creating new case:', caseData);
    showToast('New motor case created successfully!');
    setShowCreateModal(false);
    onRefresh(); // Refresh data after creating new case
  };

  // Get unique values for identity filter dropdown
  const getIdentityOptions = () => {
    if (!identityFilter) return [];

    let options: string[] = [];
    if (identityFilter === 'insurer') {
      options = [...new Set(rowData.map(item => item.insurerAbbreviation))];
    } else if (identityFilter === 'branch') {
      options = [...new Set(rowData.map(item => item.branch))];
    } else if (identityFilter === 'surveyor') {
      options = [...new Set(rowData.map(item => item.surveyor))];
    } else if (identityFilter === 'backOfficer') {
      options = [...new Set(rowData.map(item => item.officer))];
    }

    return options.sort();
  };

  // Calculate statistics
  const openCases = dashboardDatas.pending_count;
  const closedCases = dashboardDatas.complete_count;
  const totalCases = dashboardDatas.all_count;

  // Calculate total pages
  const totalPages = Math.ceil(totalCount / pageSize);

  // AG Grid column definitions
  const columnDefs: ColDef[] = [
    { 
      headerName: 'S.No', 
      valueGetter: (params) => params.node!.rowIndex! + 1 + (params.context.currentPage * params.context.pageSize), 
      sortable: true, 
      filter: true,
      width: 80,
      maxWidth: 100
    },
    { headerName: 'Intimation On', field: 'dateOfIntimation', sortable: true, filter: true, width: 130, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString('en-GB') : '' },
    { headerName: 'Ref No.', field: 'referenceNo', sortable: true, filter: true, width: 150, cellStyle: { color: 'blue' }, cellClass: 'font-semibold', cellRenderer: RefNoCellRenderer },
    { headerName: 'Insurer', field: 'insurerAbbreviation', sortable: true, filter: true, width: 180 },
    { headerName: 'Policy No', field: 'policyNo', sortable: true, filter: true, width: 150 },
    { headerName: 'Claim No', field: 'claimNo', sortable: true, filter: true, width: 150 },
    { headerName: 'Deputing Office', field: 'deputingOfficeName', sortable: true, filter: true, width: 180 },
    { headerName: 'Vehicle Type', field: 'department', sortable: true, filter: true, width: 130 },
    { headerName: 'Vehicle Category', field: 'type', sortable: true, filter: true, width: 150, cellClass: 'font-semibold' },
    { headerName: 'Vehicle No.', field: 'asset', sortable: true, filter: true, width: 140 },
    { headerName: 'Insured', field: 'insuredName', sortable: true, filter: true, width: 200 },
    { headerName: 'Workshop', field: 'surveyLocationName', sortable: true, filter: true, width: 200 },
    { headerName: 'Surveyor', field: 'surveyor', sortable: true, filter: true, width: 160 },
    { headerName: 'Branch', field: 'branch', sortable: true, filter: true, width: 150 },
    { headerName: 'Staff', field: 'officer', sortable: true, filter: true, width: 150 },
    { headerName: 'Closed On', field: 'updateDate', sortable: true, filter: true, width: 170, valueFormatter: (params) => params.value ? new Date(params.value).toLocaleString('en-GB') : '' },
    { headerName: 'Actions', cellRenderer: ActionRenderer, sortable: false, filter: false, cellClass: 'text-center', width: 100, pinned: 'right' },
  ];

  // AG Grid default column definition
  const defaultColDef: ColDef = {
    resizable: true,
    sortable: true,
    filter: true,
  };

  // AG Grid row click handler
  const onRowClicked = useCallback((event: ICellRendererParams) => {
    handleRowClick(event.data);
  }, []);

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Yellow Header Bar */}
      <div className="bg-yellow-400 text-gray-900 px-5 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Car className="h-7 w-7" />
            <h1 className="text-xl font-bold">MOTOR DASHBOARD</h1>
            {isLoading && <span className="text-sm">(Loading...)</span>}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCharts(!showCharts)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${showCharts ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
            >
              <BarChart className="h-4 w-4" />
              {showCharts ? 'Hide Charts' : 'Show Charts'}
            </button>
            <button
              onClick={onRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create New Case
            </button>
            <button
              onClick={exportToExcel}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
            >
              <Download className="h-4 w-4" />
              Export Data
            </button>
            {onSwitchToSurvey && (
              <button
                onClick={onSwitchToSurvey}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
              >
                <Settings className="h-4 w-4" />
                Survey System
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="px-5 py-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Cases</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalCases}</p>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Car className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Open Cases</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{openCases}</p>
              </div>
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <Settings className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{closedCases}</p>
              </div>
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <BarChart className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Cancelled</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{dashboardDatas.cancelled_count}</p>
              </div>
              <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                <BarChart className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      {showCharts && (
        <div className="px-5 pb-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-yellow-600">Case Distribution</h3>
              </div>
              <div className="h-72 flex items-center justify-center">
                <canvas ref={pieChartRef} className="w-full h-full"></canvas>
              </div>
              <div className="flex justify-center flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Complete ({closedCases})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">Pending ({openCases})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-sm">Cancelled ({dashboardDatas.cancelled_count})</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-yellow-600">Case Trends</h3>
              </div>
              <div className="h-72 flex items-center justify-center">
                <canvas ref={barChartRef} className="w-full h-full"></canvas>
              </div>
              <div className="flex justify-center flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm">Total Cases ({totalCases})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">Pending Cases ({openCases})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Complete Cases ({closedCases})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="px-5 pb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Ref No, Insurer, Policy No, Claim No, or Vehicle No"
              value={searchText}
              onChange={applyFilter}
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="px-5 pb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Filter By</label>
              <select
                value={identityFilter}
                onChange={(e) => onIdentityFilterChange(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 min-w-36"
              >
                <option value="">All Identities</option>
                <option value="insurer">Insurer</option>
                <option value="branch">Branch</option>
                <option value="surveyor">Surveyor</option>
                <option value="backOfficer">Back Officer</option>
              </select>
            </div>

            {identityFilter && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Value</label>
                <select
                  value={identityValue}
                  onChange={(e) => setIdentityValue(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 min-w-36"
                >
                  <option value="">All</option>
                  {getIdentityOptions().map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Time Range</label>
              <select
                value={timeFilter}
                onChange={(e) => onTimeFilterChange(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 min-w-36"
              >
                <option value="">All Time</option>
                <option value="range">Date Range</option>
                <option value="month">Month</option>
                <option value="year">Financial Year</option>
              </select>
            </div>

            {timeFilter === 'range' && (
              <div className="flex gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">From</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">To</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>
            )}

            {timeFilter === 'month' && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Month</label>
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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

            {timeFilter === 'year' && (
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Financial Year</label>
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  <option value="2025-2026">2025-2026</option>
                  <option value="2024-2025">2024-2025</option>
                  <option value="2023-2024">2023-2024</option>
                </select>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={applyFilters}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md font-semibold transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="px-5 pb-5">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
          <div className="ag-theme-alpine" style={{ height: '500px' }}>
            <AgGridReact
              theme="legacy"
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              rowData={filteredRowData}
              pagination={true}
              paginationPageSize={pageSize}
              context={{
                currentPage: currentPage,
                pageSize: pageSize,
              }}
            />
          </div>
        </div>
      </div>

      {/* Create Case Modal */}
      {showCreateModal && (
        <CreateSurveyCaseForm
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateCase}
          showToast={showToast}
        />
      )}
    </div>
  );
}