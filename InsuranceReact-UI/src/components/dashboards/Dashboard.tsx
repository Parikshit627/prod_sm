import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Share2, Loader2, Search, MoreHorizontal, TrendingUp, Minus, Filter, Columns, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
// import '../styles/ag-grid-dark-theme.css';
import { CreateSurveyCaseForm } from '../forms/CreateSurveyCaseForm';
import { ShareWizard } from '../ShareWizardComponent/ShareWizard';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { apiService, BranchDetail } from '../../services/api-service';
import { addCases, setSelectedCaseData } from '../../store/slices/casesSlice';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

interface DashboardProps {
  showToast: (message: string) => void;
}

// API Response structure - using actual field names from the API
interface CaseData {
  sNo?: number;
  creatingDate?: string;
  referenceNo?: string;
  department?: string;
  dateOfloss?: string;
  tat?: string;
  status?: string;
  insurerAbbreviation?: string;
  policyNo?: string;
  insuranceClaimId?: string;
  asset?: string;
  insuredName?: string;
  branch?: string;
  assignTo?: string;
  createdBy?: string;
  [key: string]: any; // Allow additional fields from API
}

export function Dashboard({ showToast }: DashboardProps) {
  console.log('[Dashboard.tsx] Component rendered');
  
  // Get user info from Redux
  const userLoginInfo = useAppSelector((state) => state.user.userLoginInfo);
  console.log('[Dashboard.tsx] User login info from Redux:', userLoginInfo);
  
  // Get dispatch function
  const dispatch = useAppDispatch();
  
  const navigate = useNavigate();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('branch');
  const [specificFilter, setSpecificFilter] = useState('');
  const [showHiddenColumns, setShowHiddenColumns] = useState(false);
  const [cases, setCases] = useState<CaseData[]>([]);
  const [shareWizardOpen, setShareWizardOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [branches, setBranches] = useState<BranchDetail[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [statsData, setStatsData] = useState({
    totalCases: 0,
    pendingCases: 0,
    completeCases: 0,
    cancelled: 0,
    overdue: 0
  });
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Detect dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      const isDark = document.documentElement.classList.contains('dark');
      console.log('[Dashboard.tsx] Dark mode detected:', isDark);
      setIsDarkMode(isDark);
    };

    // Check initially
    checkDarkMode();

    // Watch for changes to dark mode
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  // Fetch dashboard count data from API
  useEffect(() => {
    const fetchDashboardCountData = async () => {
      console.log('[Dashboard.tsx] Starting API call to Dasboard_Count_Data');
      
      try {
        const params = {
          userLoginId: userLoginInfo.userName,
          companyRegGenId: userLoginInfo.companyGenId,
          roleId: userLoginInfo.roleId,
          branchId: selectedBranchId || 'null'
        };
        
        console.log('[Dashboard.tsx] Dasboard_Count_Data API call params:', params);
        
        const response = await apiService.Dasboard_Count_Data(params);
        
        console.log('[Dashboard.tsx] Dasboard_Count_Data API response:', response);
        console.log('[Dashboard.tsx] Dasboard_Count_Data API response data:', response.data);
        
        // Update stats with API data
        setStatsData({
          totalCases: response.data.all_count || 0,
          pendingCases: response.data.pending_count || 0,
          completeCases: response.data.closed_count || 0,
          cancelled: response.data.cancelled_count || 0,
          overdue: 0 // Not available in API response, keeping default
        });
        
        console.log('[Dashboard.tsx] Stats data updated with API values');
        
      } catch (error) {
        console.error('[Dashboard.tsx] Error fetching dashboard count data:', error);
        showToast('Error loading statistics');
      }
    };
    
    fetchDashboardCountData();
  }, [userLoginInfo.userName, userLoginInfo.companyGenId, userLoginInfo.roleId, selectedBranchId]);

  // Fetch branch details from API
  useEffect(() => {
    const fetchBranches = async () => {
      console.log('[Dashboard.tsx] Starting API call to Get_Branch_Details');
      
      try {
        const params = {
          companyGenId: userLoginInfo.companyGenId,
          branchName: ''
        };
        
        console.log('[Dashboard.tsx] Get_Branch_Details API call params:', params);
        
        const response = await apiService.Get_Branch_Details(params);
        
        console.log('[Dashboard.tsx] Get_Branch_Details API response:', response);
        console.log('[Dashboard.tsx] Get_Branch_Details API response data:', response.data);
        console.log('[Dashboard.tsx] Number of branches received:', response.data?.length || 0);
        
        if (response.httpStatus === 'OK' && response.data) {
          setBranches(response.data);
          console.log('[Dashboard.tsx] Branches state updated with API data');
        } else {
          console.log('[Dashboard.tsx] No branches found or NO_CONTENT status');
          setBranches([]);
        }
        
      } catch (error) {
        console.error('[Dashboard.tsx] Error fetching branch details:', error);
        showToast('Error loading branches');
      }
    };
    
    fetchBranches();
  }, [userLoginInfo.companyGenId]);

  // Fetch dashboard data from API
  useEffect(() => {
    const fetchDashboardData = async () => {
      console.log('[Dashboard.tsx] Starting API call to Dashboard_Details');
      console.log('[Dashboard.tsx] Selected branch ID:', selectedBranchId);
      setIsLoading(true);
      
      try {
        const params = {
          userSurveyorLoginId: userLoginInfo.userName,
          companyRegGenId: userLoginInfo.companyGenId,
          roleId: userLoginInfo.roleId,
          dashboardRange: '0,200',
          dashboardType: 'all',
          branchId: selectedBranchId || 'null'
        };
        
        console.log('[Dashboard.tsx] Dashboard_Details API call params:', params);
        
        const response = await apiService.Dashboard_Details(params);
        
        console.log('[Dashboard.tsx] Dashboard_Details API response:', response);
        console.log('[Dashboard.tsx] Dashboard_Details API response data:', response.data);
        console.log('[Dashboard.tsx] Number of records received:', response.data?.length || 0);
        
        // Use raw API data directly without transformation
        const apiData = response.data || [];
        console.log('[Dashboard.tsx] Setting cases state with raw API data');
        console.log('[Dashboard.tsx] Sample API data item:', apiData[0]);
        setCases(apiData);
        
        // Dispatch action to add cases to Redux store
        console.log('[Dashboard.tsx] Dispatching addCases action to Redux');
        dispatch(addCases(apiData));
        
      } catch (error) {
        console.error('[Dashboard.tsx] Error fetching dashboard data:', error);
        showToast('Error loading dashboard data');
      } finally {
        setIsLoading(false);
        console.log('[Dashboard.tsx] API call completed, isLoading set to false');
      }
    };
    
    fetchDashboardData();
  }, [userLoginInfo.userName, userLoginInfo.companyGenId, userLoginInfo.roleId, selectedBranchId]);

  const stats = {
    totalCases: statsData.totalCases,
    pendingCases: statsData.pendingCases,
    completeCases: statsData.completeCases,
    cancelled: statsData.cancelled,
    overdue: statsData.overdue
  };

  const getStatusBadgeClass = (status: string) => {
    if (status.includes('Approved') || status.includes('Closed')) return 'bg-green-100 text-green-800 border-green-200';
    if (status.includes('Pending')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (status.includes('Rejected')) return 'bg-red-100 text-red-800 border-red-200';
    if (status.includes('In Progress')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (status.includes('Initiated')) return 'bg-purple-100 text-purple-800 border-purple-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getPriorityClass = (priority: string) => {
    if (priority === 'High') return 'bg-red-50';
    if (priority === 'Medium') return 'bg-yellow-50';
    return 'bg-green-50';
  };

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = searchTerm === '' || 
      Object.values(caseItem).some(value => 
        value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      );
    
    const matchesSpecificFilter = specificFilter === '' || (() => {
      const filterValue = specificFilter.toLowerCase();
      switch(filterType) {
        case 'branch': return caseItem.branch?.toLowerCase().includes(filterValue);
        case 'surveyor': return caseItem.assignTo?.toLowerCase().includes(filterValue);
        case 'status': return caseItem.status?.toLowerCase().includes(filterValue);
        case 'insurer': return caseItem.insurerAbbreviation?.toLowerCase().includes(filterValue);
        default: return true;
      }
    })();
    
    return matchesSearch && matchesSpecificFilter;
  });

  const handleCreateCase = (newCase: any) => {
    const caseData: CaseData = {
      ...newCase,
      sNo: cases.length + 1
    };
    setCases(prev => [caseData, ...prev]);
    setShowCreateModal(false);
  };

  const handleShareAction = (action: string, caseData: CaseData) => {
    console.log(`[Dashboard] Opening Share Wizard for case: ${caseData.referenceNo}`);
    setSelectedCase(caseData);
    setShareWizardOpen(true);
    showToast(`Opening Share Wizard for ${caseData.referenceNo}`);
  };

  const handleBranchChange = (branchId: string) => {
    console.log('[Dashboard.tsx] Branch selection changed:', branchId);
    console.log('[Dashboard.tsx] Branch details:', branches.find(b => b.branchGenId === branchId));
    setSelectedBranchId(branchId);
  };

  const hiddenColumns = ['surveyType', 'insurer', 'lossDate', 'intimationDate', 'policyType'];

  // Cell Renderer Components for AG Grid
  const StatusRenderer = (params: ICellRendererParams) => {
    const status = params.value || '-';
    const badgeClass = getStatusBadgeClass(status);
    return (
      <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full border ${badgeClass}`}>
        {status}
      </span>
    );
  };

  const PriorityRenderer = (params: ICellRendererParams) => {
    const priority = params.value;
    const badgeClass = priority === 'High' ? 'bg-red-100 text-red-800' :
                      priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800';
    return (
      <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${badgeClass}`}>
        {priority}
      </span>
    );
  };

  const AmountRenderer = (params: ICellRendererParams) => {
    const value = params.value;
    if (!value) return <span>-</span>;
    return <span style={{ fontWeight: 600, color: '#059669' }}>₹{value}</span>;
  };

  const ActionRenderer = (params: ICellRendererParams) => {
    return (
      <button
        className="flex items-center gap-1 px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
        onClick={() => handleShareAction('Share', params.data)}
      >
        <MoreHorizontal className="h-3 w-3" />
        Share
      </button>
    );
  };

  const columnDefs: ColDef[] = useMemo(() => {
    console.log('[Dashboard.tsx] Building column definitions');
    console.log('[Dashboard.tsx] Show hidden columns:', showHiddenColumns);
    
    // Define columns based on actual API response fields
    const columns: ColDef[] = [
      { 
        headerName: 'S.No', 
        field: 'sNo', 
        width: 80,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Created', 
        field: 'creatingDate', 
        width: 120,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Ref. No.', 
        field: 'referenceNo', 
        width: 150,
        sortable: true, 
        filter: true,
        cellStyle: { fontWeight: 600, color: '#2563eb' }
      },
      { 
        headerName: 'Type', 
        field: 'department', 
        width: 120,
        sortable: true, 
        filter: true, 
        hide: !showHiddenColumns,
        cellStyle: { textTransform: 'capitalize' }
      },
      { 
        headerName: 'Insurer', 
        field: 'insurerAbbreviation', 
        width: 150,
        sortable: true, 
        filter: true, 
        hide: !showHiddenColumns,
        cellRenderer: (params: any) => {
          const value = params.value || '-';
          return value.length > 20 ? value.substring(0, 20) + '...' : value;
        },
        tooltipField: 'insurerAbbreviation'
      },
      { 
        headerName: 'Loss Date', 
        field: 'dateOfloss', 
        width: 120,
        sortable: true, 
        filter: true, 
        hide: !showHiddenColumns 
      },
      { 
        headerName: 'TAT', 
        field: 'tat', 
        width: 100,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Status', 
        field: 'status', 
        width: 150,
        sortable: true, 
        filter: true,
        cellRenderer: StatusRenderer
      },
      { 
        headerName: 'Policy No.', 
        field: 'policyNo', 
        width: 150,
        sortable: true, 
        filter: true,
        cellStyle: { fontFamily: 'monospace' }
      },
      { 
        headerName: 'Claim No.', 
        field: 'insuranceClaimId', 
        width: 150,
        sortable: true, 
        filter: true,
        cellStyle: { fontFamily: 'monospace' }
      },
      { 
        headerName: 'Vehicle / Asset', 
        field: 'asset', 
        width: 150,
        sortable: true, 
        filter: true,
        cellStyle: { fontFamily: 'monospace' }
      },
      { 
        headerName: 'Insured', 
        field: 'insuredName', 
        width: 180,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Branch', 
        field: 'branch', 
        width: 130,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Surveyor', 
        field: 'assignTo', 
        width: 150,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Back Officer', 
        field: 'createdBy', 
        width: 150,
        sortable: true, 
        filter: true 
      },
      { 
        headerName: 'Action', 
        field: 'action',
        width: 100,
        sortable: false, 
        filter: false,
        cellRenderer: ActionRenderer
      }
    ];

    console.log('[Dashboard.tsx] Total columns defined:', columns.length);
    console.log('[Dashboard.tsx] Visible columns:', columns.filter(col => !col.hide).length);
    
    return columns;
  }, [showHiddenColumns]);

  const defaultColDef: ColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
    cellStyle: { display: 'flex', alignItems: 'center' }
  }), []);

  const onGridReady = (params: GridReadyEvent) => {
    console.log('[Dashboard.tsx] AG Grid ready');
    // Wait for the grid to be fully rendered before sizing columns
    setTimeout(() => {
      if (params.api && params.api.getDisplayedRowCount() >= 0) {
        const gridElement = document.querySelector('.ag-theme-alpine, .ag-theme-alpine-dark');
        if (gridElement && gridElement.clientWidth > 0) {
          params.api.sizeColumnsToFit();
        }
      }
    }, 100);
  };

  const onCellClicked = (event: any) => {
    console.log('[Dashboard.tsx] Cell clicked:', event.colDef.field);
    
    if (event.colDef.field === 'referenceNo') {
      console.log('[Dashboard.tsx] ========== Ref. No. CLICKED ==========');
      console.log('[Dashboard.tsx] Reference No:', event.data.referenceNo);
      console.log('[Dashboard.tsx] Complete Row Data:', event.data);
      console.log('[Dashboard.tsx] Row Data Keys:', Object.keys(event.data));
      
      // Extract specific fields to save to localStorage
      const selectedCaseData = {
        insuranceClaimId: event.data.insuranceClaimId,
        referenceNo: event.data.referenceNo,
        department: event.data.department,
        insurerName: event.data.insurerName,
        asset: event.data.asset,
        claimNo: event.data.claimNo,
        surveyor: event.data.surveyor,
        surveyType: event.data.surveyType,
        companyGenId: event.data.companyGenId
      };
      
      console.log('[Dashboard.tsx] Saving selected case data to localStorage:', selectedCaseData);
      
      // Save to localStorage
      localStorage.setItem('selectedCase', JSON.stringify(selectedCaseData));
      
      console.log('[Dashboard.tsx] localStorage updated successfully');
      console.log('[Dashboard.tsx] Verify localStorage data:', localStorage.getItem('selectedCase'));
      
      // Save to Redux state
      console.log('[Dashboard.tsx] Dispatching setSelectedCaseData action to Redux...');
      dispatch(setSelectedCaseData(selectedCaseData));
      console.log('[Dashboard.tsx] Redux action dispatched successfully');
      
      // Navigate based on department
      console.log('[Dashboard.tsx] Checking department for navigation...');
      console.log('[Dashboard.tsx] Department:', selectedCaseData.department);
      
      if (selectedCaseData.department === 'MOTOR') {
        console.log('[Dashboard.tsx] Department is MOTOR, navigating to motor survey page...');
        
        // Replace slashes with dashes in reference number for URL
        const urlFriendlyRefNo = selectedCaseData.referenceNo?.replace(/\//g, '-') || '';
        console.log('[Dashboard.tsx] Original Ref No:', selectedCaseData.referenceNo);
        console.log('[Dashboard.tsx] URL-friendly Ref No:', urlFriendlyRefNo);
        
        const navigationPath = `/motor/${urlFriendlyRefNo}`;
        console.log('[Dashboard.tsx] Navigating to:', navigationPath);
        
        navigate(navigationPath);
        console.log('[Dashboard.tsx] Navigation triggered successfully');
      } else {
        console.log('[Dashboard.tsx] Department is not MOTOR, no navigation performed');
        console.log('[Dashboard.tsx] Current department:', selectedCaseData.department);
      }
      
      console.log('[Dashboard.tsx] ====================================');
    } else if (event.colDef.field === 'action') {
      console.log('[Dashboard.tsx] Action button clicked for case:', event.data.refNo);
      handleShareAction('Share', event.data);
    }
  };

  const getRowClass = (params: any) => {
    const priority = params.data.priority;
    if (priority === 'High') return 'priority-high';
    if (priority === 'Medium') return 'priority-medium';
    return 'priority-low';
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Page Header */}
      <div className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="text-2xl">📊</div>
          <h1 className="text-xl font-bold">DASHBOARD</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/create-new-case')}
            className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-md font-semibold hover:bg-gray-100 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Create New Case
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border-blue-500 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Cases</h3>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalCases}</div>
          <div className="flex items-center text-xs text-green-600 mt-1">
            <TrendingUp className="h-3 w-3 mr-1" />
            +12% from last month
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border-yellow-500 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Pending Cases</h3>
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pendingCases}</div>
          <div className="flex items-center text-xs text-red-600 mt-1">
            <TrendingUp className="h-3 w-3 mr-1" />
            +5% from last week
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border-green-500 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Complete Cases</h3>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completeCases}</div>
          <div className="flex items-center text-xs text-green-600 mt-1">
            <TrendingUp className="h-3 w-3 mr-1" />
            +8% from last week
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border-gray-500 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Cancelled</h3>
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">{stats.cancelled}</div>
          <div className="flex items-center text-xs text-gray-600 mt-1">
            <Minus className="h-3 w-3 mr-1" />
            No change
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border-l-4 border-red-500 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Overdue</h3>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdue}</div>
          <div className="flex items-center text-xs text-red-600 mt-1">
            <TrendingUp className="h-3 w-3 mr-1" />
            +3 from yesterday
          </div>
        </div>
      </div>

      {/* Filter and Controls */}
      <div className="px-4 pb-4 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 flex-1 max-w-4xl">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Global search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>

          <select
            value={selectedBranchId}
            onChange={(e) => handleBranchChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 min-w-48"
          >
            <option value="">All Branches</option>
            {branches.map((branch) => (
              <option key={branch.branchGenId} value={branch.branchGenId}>
                {branch.branchName}
              </option>
            ))}
          </select>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search by ${filterType}...`}
              value={specificFilter}
              onChange={(e) => setSpecificFilter(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 min-w-48"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowHiddenColumns(!showHiddenColumns)}
            className="flex items-center gap-2 px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors"
          >
            <Columns className="h-4 w-4" />
            {showHiddenColumns ? 'Hide Columns' : 'Show More'}
          </button>
          <button className="flex items-center gap-2 px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors">
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Cases Table */}
      <div className="px-4 pb-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
          <div className={isDarkMode ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'} style={{ height: '600px', width: '100%' }}>
            <AgGridReact
              theme="legacy"
              columnDefs={columnDefs}
              rowData={filteredCases}
              defaultColDef={defaultColDef}
              onGridReady={onGridReady}
              animateRows={true}
              pagination={true}
              paginationPageSize={20}
              rowHeight={40}
              rowSelection={{
                mode: 'multiRow',
                enableClickSelection: false
              }}
              onCellClicked={onCellClicked}
              getRowClass={getRowClass}
              loading={isLoading}
              overlayLoadingTemplate='<span class="ag-overlay-loading-center">Loading dashboard data...</span>'
              overlayNoRowsTemplate='<span class="ag-overlay-loading-center">No cases found</span>'
            />
          </div>
        </div>
      </div>

      {/* Create Case Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <CreateSurveyCaseForm
                showToast={showToast}
                isModal={true}
                onClose={() => setShowCreateModal(false)}
                onSuccess={handleCreateCase}
              />
            </div>
          </div>
        </div>
      )}

      {/* Share Wizard Panel */}
      <ShareWizard
        isOpen={shareWizardOpen}
        onClose={() => {
          setShareWizardOpen(false);
          setSelectedCase(null);
        }}
        caseData={selectedCase}
      />
    </div>
  );
}