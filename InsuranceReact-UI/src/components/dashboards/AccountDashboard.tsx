import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  Plus,
  Eye,
  EyeOff,
  Columns,
  X,
  RotateCcw,
  BarChart3,
  Filter,
  Share,
  Link,
  Mail,
  Building,
  User,
  FileText
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { accountService } from '../../services/account-service';
import * as XLSX from 'xlsx';

interface AccountDashboardProps {
  showToast: (message: string) => void;
}

// Interface for table data
interface TableRowData {
  sNo: number;
  invoiceNo: string;
  invoiceDate: string;
  type: string;
  reportRef: string;
  subjectMatter: string;
  companyName: string;
  companyCode: string;
  officeName: string;
  gstnNo: string;
  code: string;
  state: string;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  finalAmount: number;
  tds: number;
  toReceive: number;
  received: string;
  dated: string;
  loss: string;
  expenses: number;
  surveyor: string;
}

export function AccountDashboard({ showToast }: AccountDashboardProps) {
  const navigate = useNavigate();
  const [showCharts, setShowCharts] = useState(true);
  const [showHiddenColumns, setShowHiddenColumns] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');
  const [accountData, setAccountData] = useState<TableRowData[]>([]);
  const [filteredData, setFilteredData] = useState<TableRowData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState({
    identity: '',
    identityValue: '',
    timeRange: 'range',
    startDate: '',
    endDate: '',
    month: '',
    year: ''
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [actionMenus, setActionMenus] = useState<{ [key: number]: boolean }>({});
  const pieChartRef = useRef<HTMLCanvasElement>(null);
  const barChartRef = useRef<HTMLCanvasElement>(null);

  // Calculate totals
  const totals = React.useMemo(() => {
    return filteredData.reduce((acc, item) => ({
      invoices: acc.invoices + 1,
      taxableAmount: acc.taxableAmount + item.taxableAmount,
      finalAmount: acc.finalAmount + item.finalAmount,
      toReceive: acc.toReceive + item.toReceive,
      tds: acc.tds + item.tds
    }), { invoices: 0, taxableAmount: 0, finalAmount: 0, toReceive: 0, tds: 0 });
  }, [filteredData]);

  // Chart data
  const chartData = React.useMemo(() => {
    const received = filteredData.filter(item => item.received !== 'N/A').length;
    const pending = filteredData.filter(item => item.received === 'N/A').length;
    const loss = 0; // No loss items in current data

    return {
      pieData: [received, pending, loss],
      barData: [totals.finalAmount, totals.toReceive, totals.taxableAmount]
    };
  }, [filteredData, totals]);

  // Filter data based on global search
  useEffect(() => {
    let filtered = accountData;

    if (globalFilter) {
      filtered = filtered.filter(item =>
        Object.values(item).some(value =>
          String(value).toLowerCase().includes(globalFilter.toLowerCase())
        )
      );
    }

    setFilteredData(filtered);
  }, [globalFilter, accountData]);

  // Fetch account dashboard data from API
  useEffect(() => {
    console.log('[AccountDashboard] Fetching account dashboard data...');
    const fetchAccountData = async () => {
      try {
        setIsLoading(true);
        
        // Get companyGenId from localStorage
        const companyGenId = localStorage.getItem('companyGenId');
        
        if (!companyGenId) {
          console.error('[AccountDashboard] No companyGenId found in localStorage');
          showToast('Company ID not found. Please log in again.');
          setIsLoading(false);
          return;
        }

        console.log('[AccountDashboard] Calling API with companyGenId:', companyGenId);
        
        const response = await accountService.getAccountDashboardDetails({
          companyGenId: companyGenId
        });

        console.log('[AccountDashboard] API Response:', response);

        if (response.httpStatus === 'OK' && response.data && response.data.length > 0) {
          console.log('[AccountDashboard] Processing', response.data.length, 'invoice records');
          
          // Transform API response to table format
          const transformedData: TableRowData[] = response.data.map((item: any, index: number) => {
            const finalAmount = item.totalValue || item.roundoff || 0;
            const tds = finalAmount * 0.1; // 10% TDS
            const toReceive = finalAmount - tds;

            return {
              sNo: index + 1,
              invoiceNo: item.invoiceNo || 'N/A',
              invoiceDate: item.date || '',
              type: item.letterType || 'B2B',
              reportRef: item.referenceNumber || '',
              subjectMatter: item.subjectMatter || '',
              companyName: item.receiver?.insurerName || 'N/A',
              companyCode: item.receiver?.officeCode || 'N/A',
              officeName: item.receiver?.officeName || 'N/A',
              gstnNo: item.receiver?.gstn || 'N/A',
              code: item.receiver?.stateCode || 'N/A',
              state: item.receiver?.state || 'N/A',
              taxableAmount: item.subtotal || 0,
              cgst: item.cgst || 0,
              sgst: item.sgst || 0,
              igst: item.igst || 0,
              finalAmount: finalAmount,
              tds: tds,
              toReceive: toReceive,
              received: 'N/A', // Default value as per Angular code
              dated: '',
              loss: 'N/A',
              expenses: 0,
              surveyor: item.consigner?.contact || 'N/A'
            };
          });

          console.log('[AccountDashboard] Transformed data:', transformedData);
          setAccountData(transformedData);
          setFilteredData(transformedData);
          showToast(`Loaded ${transformedData.length} invoice(s) successfully!`);
        } else {
          console.warn('[AccountDashboard] No data found in API response');
          setAccountData([]);
          setFilteredData([]);
          showToast('No invoices found.');
        }
      } catch (error) {
        console.error('[AccountDashboard] Error fetching account dashboard data:', error);
        showToast('Failed to load account data. Please try again.');
        setAccountData([]);
        setFilteredData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAccountData();
    
    // Initialize date filters
    const today = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(today.getMonth() - 1);
    setSelectedFilters(prev => ({
      ...prev,
      startDate: oneMonthAgo.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0]
    }));
  }, []); // Run once on component mount

  const handleCreateInvoice = (formData: any) => {
    // Mock create invoice functionality
    showToast('New invoice created successfully!');
    setIsCreateModalOpen(false);
  };

  const handleActionClick = (id: number, action: string) => {
    setActionMenus({});
    const invoice = filteredData.find(item => item.sNo === id);
    if (invoice) {
      switch (action) {
        case 'link':
          showToast(`Share link for invoice ${invoice.invoiceNo}`);
          break;
        case 'mail':
          showToast(`Send email for invoice ${invoice.invoiceNo}`);
          break;
        case 'company':
          showToast(`Contact company for invoice ${invoice.invoiceNo}`);
          break;
        case 'surveyor':
          showToast(`Contact surveyor for invoice ${invoice.invoiceNo}`);
          break;
      }
    }
  };

  const toggleActionMenu = (id: number) => {
    setActionMenus(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const resetFilters = () => {
    setSelectedFilters({
      identity: '',
      identityValue: '',
      timeRange: 'range',
      startDate: '',
      endDate: '',
      month: '',
      year: ''
    });
    setGlobalFilter('');
    showToast('Filters reset successfully!');
  };

  // All columns to display (matching Angular displayedColumns array)
  const allColumns = [
    'sNo', 'invoiceNo', 'invoiceDate', 'type', 'reportRef', 'companyName', 'companyCode',
    'officeName', 'gstnNo', 'code', 'state', 'taxableAmount', 'cgst', 'sgst', 'igst',
    'finalAmount', 'tds', 'toReceive', 'received', 'dated', 'loss', 'expenses', 'surveyor'
  ];

  // Export to Excel function (matching Angular export logic)
  const exportToExcel = () => {
    console.log('[AccountDashboard] Exporting to Excel...');
    
    const exportData = filteredData.map(item => ({
      'Sr.': item.sNo,
      'Invoice No': item.invoiceNo,
      'Invoice Date': item.invoiceDate,
      'Type': item.type,
      'Report Ref': item.reportRef,
      'Company/Customer Name': item.companyName,
      'Company Code': item.companyCode,
      'Office Name': item.officeName,
      'GSTN No': item.gstnNo,
      'Code': item.code,
      'State': item.state,
      'Taxable Amount (INR)': item.taxableAmount,
      'CGST (INR)': item.cgst,
      'SGST (INR)': item.sgst,
      'IGST (INR)': item.igst,
      'Final Amount (INR)': item.finalAmount,
      'TDS': item.tds,
      'To Receive': item.toReceive,
      'Received': item.received,
      'Dated': item.dated,
      'Loss': item.loss,
      'Expenses': item.expenses,
      'Surveyor': item.surveyor
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Account Dashboard');
    XLSX.writeFile(wb, 'Account_Dashboard.xlsx');
    
    console.log('[AccountDashboard] Excel export completed');
    showToast('Data exported to Excel successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-purple-600 text-white px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <FileText className="w-7 h-7" />
          <h1 className="text-2xl font-bold">ACCOUNT DASHBOARD</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCharts(!showCharts)}
            className="text-white border-white hover:bg-purple-700"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {showCharts ? 'Hide Charts' : 'Show Charts'}
          </Button>
          <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Create New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Invoice</DialogTitle>
                <DialogDescription>Enter the details for the new invoice</DialogDescription>
              </DialogHeader>
              <CreateInvoiceForm onSubmit={handleCreateInvoice} />
            </DialogContent>
          </Dialog>
          <Button variant="outline" size="sm" onClick={exportToExcel} className="text-white border-white hover:bg-purple-700">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Charts */}
      {showCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
          <Card>
            <CardHeader>
              <CardTitle>Invoice Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                <PieChart data={chartData.pieData} />
              </div>
              <div className="flex justify-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Received ({chartData.pieData[0]})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">Pending ({chartData.pieData[1]})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm">Loss ({chartData.pieData[2]})</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invoice Amount Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center">
                <BarChart data={chartData.barData} />
              </div>
              <div className="flex justify-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Total Amount (INR)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">To Receive (INR)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Taxable Amount (INR)</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="mx-6 mb-4">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex flex-col gap-1">
              <Label className="text-xs font-semibold">Filter By</Label>
              <Select value={selectedFilters.identity} onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, identity: value }))}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Identity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="company">Company</SelectItem>
                  <SelectItem value="office">Office</SelectItem>
                  <SelectItem value="surveyor">Surveyor</SelectItem>
                  <SelectItem value="state">State</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <Label className="text-xs font-semibold">Time Range</Label>
              <Select value={selectedFilters.timeRange} onValueChange={(value) => setSelectedFilters(prev => ({ ...prev, timeRange: value }))}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="range">Date Range</SelectItem>
                  <SelectItem value="month">Month</SelectItem>
                  <SelectItem value="year">Financial Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedFilters.timeRange === 'range' && (
              <>
                <div className="flex flex-col gap-1">
                  <Label className="text-xs font-semibold">Start Date</Label>
                  <Input
                    type="date"
                    value={selectedFilters.startDate}
                    onChange={(e) => setSelectedFilters(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-40"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-xs font-semibold">End Date</Label>
                  <Input
                    type="date"
                    value={selectedFilters.endDate}
                    onChange={(e) => setSelectedFilters(prev => ({ ...prev, endDate: e.target.value }))}
                    className="w-40"
                  />
                </div>
              </>
            )}

            <Button size="sm">Apply Filters</Button>
            <Button variant="outline" size="sm" onClick={resetFilters}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search and Controls */}
      <div className="mx-6 mb-4 flex justify-between items-center">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search across all columns..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHiddenColumns(!showHiddenColumns)}
          >
            <Columns className="w-4 h-4 mr-2" />
            {showHiddenColumns ? 'Hide Columns' : 'Show Hidden Columns'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setGlobalFilter('')}>
            <X className="w-4 h-4 mr-2" />
            Clear Search
          </Button>
        </div>
      </div>

      {/* Data Table */}
      <Card className="mx-6 mb-6">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {allColumns.map((col) => (
                    <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider whitespace-nowrap">
                      {getColumnName(col)}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredData.map((item) => (
                  <tr key={item.sNo} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    {allColumns.map((col) => (
                      <td key={col} className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                        {renderCellValue(item, col, navigate)}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center relative">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleActionMenu(item.sNo)}
                      >
                        <Share className="w-4 h-4" />
                      </Button>
                      {actionMenus[item.sNo] && (
                        <div className="absolute right-0 top-12 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 min-w-48">
                          <button
                            onClick={() => handleActionClick(item.sNo, 'link')}
                            className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                          >
                            <Link className="w-4 h-4" />
                            Share Link
                          </button>
                          <button
                            onClick={() => handleActionClick(item.sNo, 'mail')}
                            className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                          >
                            <Mail className="w-4 h-4" />
                            Send Email
                          </button>
                          <button
                            onClick={() => handleActionClick(item.sNo, 'company')}
                            className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                          >
                            <Building className="w-4 h-4" />
                            Contact Company
                          </button>
                          <button
                            onClick={() => handleActionClick(item.sNo, 'surveyor')}
                            className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                          >
                            <User className="w-4 h-4" />
                            Contact Surveyor
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Totals Footer */}
      <Card className="mx-6 mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            <div>
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">Total Invoices</div>
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">{totals.invoices}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">Total Taxable Amount</div>
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">₹{totals.taxableAmount.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">Total Final Amount</div>
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">₹{totals.finalAmount.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">Total To Receive</div>
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">₹{totals.toReceive.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">Total TDS</div>
              <div className="text-lg font-bold text-purple-600 dark:text-purple-400">₹{totals.tds.toLocaleString()}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Helper functions
function getColumnName(col: string): string {
  const columnNames: { [key: string]: string } = {
    sNo: 'Sr.',
    invoiceNo: 'Invoice No',
    invoiceDate: 'Invoice Date',
    type: 'Type',
    reportRef: 'Report Ref',
    companyName: 'Company/Customer Name',
    companyCode: 'Company Code',
    officeName: 'Office Name',
    gstnNo: 'GSTN No',
    code: 'Code',
    state: 'State',
    taxableAmount: 'Taxable Amount (INR)',
    cgst: 'CGST (INR)',
    sgst: 'SGST (INR)',
    igst: 'IGST (INR)',
    finalAmount: 'Final Amount (INR)',
    tds: 'TDS',
    toReceive: 'To Receive',
    received: 'Received',
    dated: 'Dated',
    loss: 'Loss',
    expenses: 'Expenses',
    surveyor: 'Surveyor'
  };
  return columnNames[col] || col;
}

function renderCellValue(item: any, col: string, navigate: any): React.ReactNode {
  const value = item[col];

  // Report Ref - clickable link (matches Angular template line 54-57)
  if (col === 'reportRef') {
    return (
      <a 
        href="#" 
        onClick={(e) => {
          e.preventDefault();
          // Use URL encoding to properly handle slashes and preserve dashes
          const urlSafeReportRef = encodeURIComponent(item.reportRef);
          console.log('[AccountDashboard] Navigating to Letter Head');
          console.log('[AccountDashboard] Original reportRef:', item.reportRef);
          console.log('[AccountDashboard] URL-encoded reportRef:', urlSafeReportRef);
          console.log('[AccountDashboard] Subject matter:', item.subjectMatter);
          // Navigate to /letter-head/:reportRef
          navigate(`/letter-head/${urlSafeReportRef}`);
        }}
        className="text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
      >
        {value || 'N/A'}
      </a>
    );
  }

  // Received status badge
  if (col === 'received') {
    return (
      <Badge variant={value === 'N/A' ? 'destructive' : 'default'}>
        {value === 'N/A' ? 'Pending' : 'Received'}
      </Badge>
    );
  }

  // Invoice number - highlighted
  if (col === 'invoiceNo') {
    return <span className="font-semibold text-purple-600 dark:text-purple-400">{value}</span>;
  }

  // Numeric columns with INR formatting (matching Angular template with | number: '1.2-2')
  if (['taxableAmount', 'cgst', 'sgst', 'igst', 'finalAmount', 'tds', 'toReceive', 'expenses'].includes(col)) {
    const numValue = typeof value === 'number' ? value : 0;
    return <span className="font-semibold">₹{numValue.toFixed(2)}</span>;
  }

  // Date formatting (if dated has a value)
  if (col === 'dated' && value) {
    try {
      const date = new Date(value);
      return date.toLocaleDateString('en-GB'); // dd/MM/yyyy format
    } catch {
      return value || 'N/A';
    }
  }

  return value || 'N/A';
}

// Simple chart components (using basic SVG for now)
function PieChart({ data }: { data: number[] }) {
  const total = data.reduce((a, b) => a + b, 0);
  if (total === 0) return <div className="text-gray-500">No data available</div>;

  return (
    <div className="w-48 h-48 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-full">
      <div className="text-center">
        <div className="text-2xl font-bold">{total}</div>
        <div className="text-sm text-gray-600 dark:text-gray-400">Total Invoices</div>
      </div>
    </div>
  );
}

function BarChart({ data }: { data: number[] }) {
  const max = Math.max(...data);

  return (
    <div className="w-full h-48 flex items-end justify-center gap-4">
      {data.map((value, index) => (
        <div key={index} className="flex flex-col items-center gap-2">
          <div
            className={`w-16 bg-opacity-80 rounded-t ${index === 0 ? 'bg-blue-500' :
                index === 1 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
            style={{ height: `${(value / max) * 150}px` }}
          />
          <div className="text-xs font-semibold">₹{value.toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}

// Create Invoice Form Component
function CreateInvoiceForm({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [formData, setFormData] = useState({
    invoiceNo: '',
    invoiceDate: '',
    type: 'B2B',
    companyName: '',
    officeName: '',
    gstnNo: '',
    state: 'Haryana',
    taxableAmount: '',
    surveyor: '',
    finalAmount: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="invoiceNo">Invoice No</Label>
          <Input
            id="invoiceNo"
            value={formData.invoiceNo}
            onChange={(e) => setFormData(prev => ({ ...prev, invoiceNo: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="invoiceDate">Invoice Date</Label>
          <Input
            id="invoiceDate"
            type="date"
            value={formData.invoiceDate}
            onChange={(e) => setFormData(prev => ({ ...prev, invoiceDate: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="type">Type</Label>
          <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="B2B">B2B</SelectItem>
              <SelectItem value="B2C">B2C</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="companyName">Company/Customer Name</Label>
          <Input
            id="companyName"
            value={formData.companyName}
            onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="officeName">Office Name</Label>
          <Input
            id="officeName"
            value={formData.officeName}
            onChange={(e) => setFormData(prev => ({ ...prev, officeName: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="gstnNo">GSTN No</Label>
          <Input
            id="gstnNo"
            value={formData.gstnNo}
            onChange={(e) => setFormData(prev => ({ ...prev, gstnNo: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Select value={formData.state} onValueChange={(value) => setFormData(prev => ({ ...prev, state: value }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Haryana">Haryana</SelectItem>
              <SelectItem value="Delhi">Delhi</SelectItem>
              <SelectItem value="Uttar Pradesh">Uttar Pradesh</SelectItem>
              <SelectItem value="Maharashtra">Maharashtra</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="taxableAmount">Taxable Amount (INR)</Label>
          <Input
            id="taxableAmount"
            type="number"
            value={formData.taxableAmount}
            onChange={(e) => setFormData(prev => ({ ...prev, taxableAmount: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label htmlFor="surveyor">Surveyor</Label>
          <Select value={formData.surveyor} onValueChange={(value) => setFormData(prev => ({ ...prev, surveyor: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select Surveyor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Arun Dev Singh">Arun Dev Singh</SelectItem>
              <SelectItem value="Rajneesh Kumar">Rajneesh Kumar</SelectItem>
              <SelectItem value="Anil Kumar">Anil Kumar</SelectItem>
              <SelectItem value="Akshay Kumar">Akshay Kumar</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="finalAmount">Final Amount (INR)</Label>
          <Input
            id="finalAmount"
            type="number"
            value={formData.finalAmount}
            onChange={(e) => setFormData(prev => ({ ...prev, finalAmount: e.target.value }))}
            required
          />
        </div>
      </div>
      <DialogFooter>
        <Button type="submit">Create Invoice</Button>
      </DialogFooter>
    </form>
  );
}