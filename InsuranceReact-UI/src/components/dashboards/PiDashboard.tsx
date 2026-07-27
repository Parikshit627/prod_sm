import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { API_BASE_URL } from '../../api-constants/baseUrls';
import { useAppDispatch } from "../../store/hooks";
import { setSelectedCase } from "../../store/slices/selectedCaseSlice";
import { Header } from "../layout/Header";
import { setActiveTab } from "../../store/slices/uiSlice";
/* ════════════════════════════════════════════════════════════
   TYPES
════════════════════════════════════════════════════════════ */
type CaseType = "PI" | "Value";
type CaseStatus = "Pending" | "In Progress" | "Closed";

interface CaseRecord {
  inspectionGenId: number;
  sr: number;
  reqDate: string;
  ref: string;
  type: CaseType;
  proposedBy: string;
  result: string | number;
  contact: string;
  vehicleNo: string;
  owner: string;
  insurer: string;
  insurerOffice: string;
  finBank: string;
  ifsc: string;
  inspectedOn: string;
  tat: number;
  location: string;
  vehType: string;
  manufacturer: string;
  make: string;
  variant: string;
  year: number;
  branch: string;
  createdBy: string;
  assignTo: string;
  status: CaseStatus;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface ColumnDef {
  field: keyof CaseRecord | "select" | "actions";
  headerName: string;
  width: number;
  lockVisible?: boolean;
  align?: "center";
}

/* ════════════════════════════════════════════════════════════
   SEED DATA
════════════════════════════════════════════════════════════ */
const SEED_DATA: CaseRecord[] = [
  { sr: 8, reqDate: "2026-07-03", ref: "SM1/TISLA/26-27/0008", type: "PI", proposedBy: "Owner", result: "Declined", contact: "9876543217", vehicleNo: "HR98P85810", owner: "Priti Priyanka", insurer: "UIIC", insurerOffice: "DO-2 NEW DELHI", finBank: "HDFC", ifsc: "HDFC0000789", inspectedOn: "2026-07-02", tat: 8, location: "Noida", vehType: "Commercial", manufacturer: "Ashok", make: "Leyland", variant: "GOLD", year: 2025, branch: "HO-TASK-Rohini", createdBy: "ashu@tasksurveyors.co.in", assignTo: "ashu@tasksurveyors.co.in", status: "Pending" },
  { sr: 7, reqDate: "2026-07-04", ref: "SM1/TISLA/26-27/0007", type: "PI", proposedBy: "Insurer", result: "Recommend", contact: "9876543216", vehicleNo: "HR05BE8887", owner: "Karam Vir Singh", insurer: "NIA", insurerOffice: "NIA DO KG MARG", finBank: "HDFC", ifsc: "HDFC0000456", inspectedOn: "2026-07-03", tat: 7, location: "Gurugram", vehType: "TAXI", manufacturer: "Maruti", make: "Dzire", variant: "VXI", year: 2025, branch: "HO-TASK-Rohini", createdBy: "kanth@tasksurveyors.co.in", assignTo: "kanth@tasksurveyors.co.in", status: "Closed" },
  { sr: 6, reqDate: "2026-07-05", ref: "SM1/TISLA/26-27/0006", type: "Value", proposedBy: "Agent", result: 550000, contact: "9876543215", vehicleNo: "HR55AZ3869", owner: "Omveer Gurjar", insurer: "NIC", insurerOffice: "MI ROAD JAIPUR", finBank: "HDFC", ifsc: "HDFC0000987", inspectedOn: "2026-07-04", tat: 6, location: "Jaipur", vehType: "Private Car", manufacturer: "Hyundai", make: "i10", variant: "Sportz", year: 2025, branch: "HO-TASK-Rohini", createdBy: "ashu@tasksurveyors.co.in", assignTo: "ashu@tasksurveyors.co.in", status: "In Progress" },
  { sr: 5, reqDate: "2026-07-06", ref: "SM1/TISLA/26-27/0005", type: "Value", proposedBy: "Broker", result: 720000, contact: "9876543214", vehicleNo: "HR47E47190", owner: "Vinod Sharma", insurer: "NIA", insurerOffice: "GHAZIABAD BO", finBank: "HDFC", ifsc: "HDFC0000654", inspectedOn: "2026-07-05", tat: 5, location: "Ghaziabad", vehType: "Misc", manufacturer: "TATA", make: "Tigore", variant: "XZ", year: 2025, branch: "BO-TASK-Baraut", createdBy: "admin@tasksurveyors.co.in", assignTo: "pankajverma@tasksurveyors.co.in", status: "Closed" },
  { sr: 4, reqDate: "2026-07-07", ref: "SM1/TISLA/26-27/0004", type: "Value", proposedBy: "Bank", result: 920000, contact: "9876543213", vehicleNo: "HR38AH7861", owner: "Munna Lal", insurer: "UIIC", insurerOffice: "DO-2 NEW DELHI", finBank: "HDFC", ifsc: "HDFC0000321", inspectedOn: "2026-07-06", tat: 4, location: "Haryana", vehType: "Two Wheeler", manufacturer: "TVS", make: "Apache", variant: "RTR", year: 2025, branch: "HO-TASK-Rohini", createdBy: "ashu@tasksurveyors.co.in", assignTo: "ashu@tasksurveyors.co.in", status: "Closed" },
  { sr: 3, reqDate: "2026-07-08", ref: "SM1/TISLA/26-27/0003", type: "PI", proposedBy: "Owner", result: "Recommend", contact: "9876543212", vehicleNo: "DL9CBE8062", owner: "Attar Singh", insurer: "NIA", insurerOffice: "CHANNA COMPLEX", finBank: "HDFC", ifsc: "HDFC0000789", inspectedOn: "2026-07-07", tat: 3, location: "Delhi", vehType: "Commercial", manufacturer: "Mahindra", make: "Bolero", variant: "ZDI", year: 2025, branch: "HO-TASK-Rohini", createdBy: "vikalp@tasksurveyors.co.in", assignTo: "vikalp@tasksurveyors.co.in", status: "Closed" },
  { sr: 2, reqDate: "2026-07-09", ref: "SM1/TISLA/26-27/0002", type: "Value", proposedBy: "Bank", result: 850000, contact: "9876543211", vehicleNo: "UP17BT0945", owner: "Vinod Kumar", insurer: "UIIC", insurerOffice: "DO-MEERUT", finBank: "ICICI", ifsc: "ICIC0000456", inspectedOn: "2026-07-08", tat: 2, location: "Meerut", vehType: "TAXI", manufacturer: "Maruti", make: "Alto", variant: "LXI", year: 2025, branch: "BO-TASK-Baraut", createdBy: "admin@tasksurveyors.co.in", assignTo: "pankajverma@tasksurveyors.co.in", status: "In Progress" },
  { sr: 1, reqDate: "2026-07-10", ref: "SM1/TISLA/26-27/0001", type: "PI", proposedBy: "Insurer", result: "Recommend", contact: "9876543210", vehicleNo: "UP17BT2270", owner: "Aabid Khan", insurer: "OIC", insurerOffice: "SVC-Ghaziabad", finBank: "PNB", ifsc: "PNB0001234", inspectedOn: "2026-07-09", tat: 1, location: "Baraut", vehType: "Private Car", manufacturer: "TATA", make: "Nexon", variant: "XZA+", year: 2025, branch: "BO-TASK-Baraut", createdBy: "admin@tasksurveyors.co.in", assignTo: "pankajverma@tasksurveyors.co.in", status: "In Progress" },
];

const REF_PREFIX = "SM1/TISLA/26-27/";
const BRANCHES = ["HO-TASK-Rohini", "BO-TASK-Baraut"];

const COLUMNS: ColumnDef[] = [
  { field: "select", headerName: "", width: 36, lockVisible: true },
  { field: "sr", headerName: "Sr.", width: 50, lockVisible: true, align: "center" },
  { field: "reqDate", headerName: "Request Date", width: 100, lockVisible: true, align: "center" },
  { field: "ref", headerName: "Ref Number", width: 190, lockVisible: true },
  { field: "type", headerName: "Type", width: 80 },
  { field: "proposedBy", headerName: "Proposed By", width: 105 },
  { field: "result", headerName: "Result", width: 130 },
  { field: "contact", headerName: "Contact", width: 115 },
  { field: "vehicleNo", headerName: "Vehicle No", width: 140 },
  { field: "owner", headerName: "Owner", width: 150 },
  { field: "insurer", headerName: "Insurer", width: 85 },
  { field: "insurerOffice", headerName: "Insurer Office", width: 165 },
  { field: "finBank", headerName: "Fin. Bank", width: 90 },
  { field: "ifsc", headerName: "Bank IFSC", width: 110 },
  { field: "inspectedOn", headerName: "Inspected On", width: 105 },
  { field: "tat", headerName: "TAT (Days)", width: 95, align: "center" },
  { field: "location", headerName: "Location", width: 105 },
  { field: "vehType", headerName: "Vehicle Type", width: 115 },
  { field: "manufacturer", headerName: "Manufacturer", width: 110 },
  { field: "make", headerName: "Make/Model", width: 95 },
  { field: "variant", headerName: "Variant", width: 85 },
  { field: "year", headerName: "Year", width: 65, align: "center" },
  { field: "branch", headerName: "Branch", width: 145 },
  { field: "createdBy", headerName: "Created By", width: 190 },
  { field: "assignTo", headerName: "Assigned To", width: 190 },
  { field: "status", headerName: "Status", width: 115 },
  { field: "actions", headerName: "Actions", width: 88, lockVisible: true },
];

/* ════════════════════════════════════════════════════════════
   UTILITIES
════════════════════════════════════════════════════════════ */
function fmtCurrency(amount: number): string {
  return "₹" + Number(amount).toLocaleString("en-IN");
}
function fmtDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "2-digit" });
}
function statusClass(status: string): string {
  return status.toLowerCase().replace(/\s+/g, "-");
}
function tatClass(v: number): string {
  if (v >= 7) return "tat-bad";
  if (v >= 4) return "tat-warn";
  return "tat-good";
}
function initials(name: string): string {
  return name.split(/\s+/).map(p => p[0]).join("").slice(0, 2).toUpperCase();
}

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════════════ */
export default function PiDashboard() {
  /* ---------- core data ---------- */
 const [records, setRecords] = useState<CaseRecord[]>([]);
  const nextSrRef = useRef(SEED_DATA.length);
  const [credits, setCredits] = useState(421);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  /* ---------- theme / layout ---------- */
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [kpiVisible, setKpiVisible] = useState(true);

  /* ---------- filters / search / sort ---------- */
  const [activeKPI, setActiveKPI] = useState<string>("all");
  const [branchFilter, setBranchFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] =useState<keyof CaseRecord>("inspectionGenId");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  /* ---------- table state ---------- */
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(50);
  const [colsVisible, setColsVisible] = useState<Record<string, boolean>>(
    () => Object.fromEntries(COLUMNS.map(c => [c.field, true]))
  );
  const [columnsDropdownOpen, setColumnsDropdownOpen] = useState(false);

  /* ---------- toasts ---------- */
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const showToast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = ++toastId.current;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  }, []);

  /* ---------- modals ---------- */
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [pendingDeleteRefs, setPendingDeleteRefs] = useState<string[] | null>(null);
  const [viewCaseRef, setViewCaseRef] = useState<string | null>(null);
  const [newAssignmentOpen, setNewAssignmentOpen] = useState(false);
  const [shareRef, setShareRef] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(true);

  /* ---------- clock ---------- */
  const [lastSync, setLastSync] = useState("—");
  const [syncing, setSyncing] = useState(false);

  const [currentTime, setCurrentTime] = useState(new Date());
useEffect(() => {
  const iv = setInterval(() => setCurrentTime(new Date()), 1000000);
  return () => clearInterval(iv);
}, []);

  
  useEffect(() => {
    setLastSync(new Date().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }));
  }, []);

  /* ---------- inject external fonts / icons once ---------- */
  useEffect(() => {
    const ensureLink = (id: string, href: string) => {
      if (document.getElementById(id)) return;
      const l = document.createElement("link");
      l.id = id;
      l.rel = "stylesheet";
      l.href = href;
      document.head.appendChild(l);
    };
    ensureLink("sm-fa", "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css");
    ensureLink("sm-font", "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap");
  }, []);

  useEffect(() => {
  getDashboardData();
}, []);
  /* ════════════════════════════════════════════
     DERIVED DATA: filtering, search, sort
  ════════════════════════════════════════════ */
  const filtered = useMemo(() => {
    let rows = records;
    if (branchFilter) rows = rows.filter(r => r.branch === branchFilter);
    if (typeFilter) rows = rows.filter(r => r.type === typeFilter);
    if (statusFilter) rows = rows.filter(r => r.status === statusFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(r =>
        Object.values(r).some(v => String(v).toLowerCase().includes(q))
      );
    }
    const sorted = [...rows].sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
      else cmp = String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [records, branchFilter, typeFilter, statusFilter, search, sortField, sortDir]);

  const totalPages = Math.max(Math.ceil(filtered.length / pageSize), 1);
  const clampedPage = Math.min(page, totalPages - 1);
  const pageStart = filtered.length === 0 ? 0 : clampedPage * pageSize + 1;
  const pageEnd = Math.min(pageStart + pageSize - 1, filtered.length);
  const paginated = filtered.slice(clampedPage * pageSize, clampedPage * pageSize + pageSize);

  useEffect(() => { setPage(0); }, [branchFilter, typeFilter, statusFilter, search, pageSize]);

  /* ════════════════════════════════════════════
     KPI METRICS
  ════════════════════════════════════════════ */
  const kpi = useMemo(() => {
    const total = records.length;
    const pi = records.filter(r => r.type === "PI").length;
    const val = records.filter(r => r.type === "Value").length;
    const pending = records.filter(r => r.status === "Pending").length;
    const closed = records.filter(r => r.status === "Closed").length;
    const valSum = records.filter(r => r.type === "Value").reduce((s, r) => s + (Number(r.result) || 0), 0);
    return { total, pi, val, pending, closed, valSum };
  }, [records]);

  /* ════════════════════════════════════════════
     FILTER ACTIONS
  ════════════════════════════════════════════ */
  const filterByType = (type: string) => {
    setActiveKPI(type);
    setTypeFilter(type);
    setBranchFilter("");
    setStatusFilter("");
    showToast("Filtered: " + (type === "PI" ? "PI" : "Valuation") + " cases", "info");
  };
  const filterByStatus = (status: string) => {
    setActiveKPI(status === "all" ? "all" : status);
    setStatusFilter(status === "all" ? "" : status);
    setBranchFilter("");
    setTypeFilter("");
    showToast(status === "all" ? "Showing all cases" : "Filtered: " + status + " cases", "info");
  };
  const clearAllFilters = () => {
    setActiveKPI("all");
    setBranchFilter("");
    setTypeFilter("");
    setStatusFilter("");
    setSearch("");
    showToast("All filters cleared", "info");
  };

  const chips = useMemo(() => {
    const c: { key: string; label: string }[] = [];
    if (branchFilter) c.push({ key: "branch", label: "Branch: " + branchFilter });
    if (typeFilter) c.push({ key: "type", label: "Type: " + (typeFilter === "PI" ? "PI" : "Valuation") });
    if (statusFilter) c.push({ key: "status", label: "Status: " + statusFilter });
    if (search.trim()) c.push({ key: "search", label: "Search: \u201c" + search.trim() + "\u201d" });
    return c;
  }, [branchFilter, typeFilter, statusFilter, search]);

  const removeChip = (key: string) => {
    if (key === "branch") setBranchFilter("");
    if (key === "type") setTypeFilter("");
    if (key === "status") setStatusFilter("");
    if (key === "search") setSearch("");
    setActiveKPI("");
  };

  /* ════════════════════════════════════════════
     SORTING
  ════════════════════════════════════════════ */
  const toggleSort = (field: keyof CaseRecord) => {
    if (sortField === field) setSortDir(d => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  };

  /* ════════════════════════════════════════════
     SELECTION
  ════════════════════════════════════════════ */
  const toggleRow = (ref: string) => {
    setSelected(s => {
      const n = new Set(s);
      n.has(ref) ? n.delete(ref) : n.add(ref);
      return n;
    });
  };
  const allFilteredSelected = filtered.length > 0 && filtered.every(r => selected.has(r.ref));
  const toggleSelectAll = () => {
    setSelected(s => {
      if (allFilteredSelected) return new Set();
      return new Set(filtered.map(r => r.ref));
    });
  };
  const clearSelection = () => setSelected(new Set());
  const selectedRows = useMemo(() => records.filter(r => selected.has(r.ref)), [records, selected]);

  /* ════════════════════════════════════════════
     EXPORT
  ════════════════════════════════════════════ */
  const exportRowsData = (rows: CaseRecord[]) =>
    rows.map(r => ({
      Sr: r.sr, "Request Date": r.reqDate, "Ref Number": r.ref, Type: r.type === "PI" ? "PI" : "Valuation",
      "Proposed By": r.proposedBy, Result: r.result, Contact: r.contact, "Vehicle No": r.vehicleNo, Owner: r.owner,
      Insurer: r.insurer, "Insurer Office": r.insurerOffice, "Fin Bank": r.finBank, IFSC: r.ifsc,
      "Inspected On": r.inspectedOn, "TAT (Days)": r.tat, Location: r.location, "Vehicle Type": r.vehType,
      Manufacturer: r.manufacturer, Make: r.make, Variant: r.variant, Year: r.year, Branch: r.branch,
      "Created By": r.createdBy, "Assigned To": r.assignTo, Status: r.status,
    }));

  const exportCSV = (rows: CaseRecord[], label: string) => {
    if (rows.length === 0) { showToast("No data to export.", "warning"); return; }
    const data = exportRowsData(rows);
    const headers = Object.keys(data[0]);
    const csv = [headers.join(","), ...data.map(row => headers.map(h => {
      const v = (row as any)[h];
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SurveyMaster_" + label + "_" + new Date().toISOString().split("T")[0] + ".csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV exported!", "success");
  };

  const exportExcel = (rows: CaseRecord[], label: string) => {
    if (rows.length === 0) { showToast("No data to export.", "warning"); return; }
    try {
      const ws = XLSX.utils.json_to_sheet(exportRowsData(rows));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Cases");
      XLSX.writeFile(wb, "SurveyMaster_" + label + "_" + new Date().toISOString().split("T")[0] + ".xlsx");
      showToast("Excel file exported!", "success");
    } catch {
      showToast("Excel export failed. Please try CSV instead.", "error");
    }
  };

  const handlePrint = () => window.print();

  const handleRefresh = () => {
    showToast("Dashboard refreshed!", "success");
  };
const companyGenId = localStorage.getItem('companyGenId') || '';
  const getDashboardData = async () => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/inspection/getInspectionDashboardData`,
      {
        params: {
          companyRegGenId: companyGenId,
          page: 0,
          size: 100,
        },
      }
    );

    const apiData = res.data.data.requests || [];

    const mappedData: CaseRecord[] = apiData.map(
      (item: any, index: number) => ({
        inspectionGenId: item.inspectionGenId,
        sr: index + 1,

        reqDate: item.assignmentDate
          ? item.assignmentDate.split("T")[0]
          : "",

        ref: item.referenceNo,

        type:
          item.caseType?.toLowerCase().includes("fresh")
            ? "PI"
            : "Value",

        proposedBy: item.assignmentSource,

        result: item.currentStatusDes,

        contact: item.ownerPhone,

        vehicleNo: item.registrationNumber,

        owner: item.ownerName,

        insurer: item.assigningBank,

        insurerOffice: item.assigningBankName,

        finBank: item.assigningBank,

        ifsc: "",

        inspectedOn: item.assignmentDate
          ? item.assignmentDate.split("T")[0]
          : "",

        tat: 0,

        location: item.branch,

        vehType: item.vehicleCategory,

        manufacturer: item.make,

        make: item.model,

        variant: "",

        year: new Date(item.assignmentDate).getFullYear(),

        branch: item.branch,

        createdBy: item.createdBy,

        assignTo: item.surveyor,

        status:
          item.currentStatusDes === "Form Initiated"
            ? "Pending"
            : item.currentStatusDes === "Completed"
            ? "Closed"
            : "In Progress",
      })
    );

    setRecords(mappedData);
  } catch (err) {
    console.error(err);
  }
};
  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setLastSync(new Date().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }));
      showToast("Synced successfully!", "success");
    }, 1500);
  };

  /* ════════════════════════════════════════════
     BULK ACTIONS
  ════════════════════════════════════════════ */
  const bulkSetStatus = (newStatus: CaseStatus) => {
    if (selected.size === 0) return;
    setRecords(rs => rs.map(r => (selected.has(r.ref) ? { ...r, status: newStatus } : r)));
    showToast("Updated status to \u201c" + newStatus + "\u201d for " + selected.size + " case(s).", "success");
  };
  const bulkDelete = () => {
    if (selected.size === 0) return;
    setPendingDeleteRefs(Array.from(selected));
    setConfirmDeleteOpen(true);
  };
  const confirmDelete = () => {
    if (!pendingDeleteRefs) { setConfirmDeleteOpen(false); return; }
    const n = pendingDeleteRefs.length;
    setRecords(rs => rs.filter(r => !pendingDeleteRefs.includes(r.ref)));
    setSelected(s => {
      const next = new Set(s);
      pendingDeleteRefs.forEach(r => next.delete(r));
      return next;
    });
    showToast(n + " case(s) deleted.", "success");
    setPendingDeleteRefs(null);
    setConfirmDeleteOpen(false);
  };

  /* ════════════════════════════════════════════
     NEW ASSIGNMENT FORM
  ════════════════════════════════════════════ */
  const emptyForm = {
    type: "PI" as CaseType, proposedBy: "Owner", vehicleNo: "", owner: "", contact: "",
    insurer: "", insurerOffice: "", branch: BRANCHES[0], location: "", vehType: "Private Car",
    manufacturer: "", make: "", variant: "", year: "2026", finBank: "", ifsc: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

 const openNewAssignment = () => {
  if (credits <= 0) {
    showToast("Insufficient credits!", "error");
    return;
  }

 navigate("/misc/inspection-form?type=pi");
};

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (form.vehicleNo.trim().length < 4) errs.vehicleNo = "Enter a valid vehicle number.";
    if (form.owner.trim().length < 2) errs.owner = "Enter the owner name.";
    if (!/^[6-9]\d{9}$/.test(form.contact.trim())) errs.contact = "Enter a valid 10-digit mobile number.";
    if (form.insurer.trim().length < 2) errs.insurer = "Enter the insurer name.";
    if (form.location.trim().length < 2) errs.location = "Enter a location.";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitNewAssignment = () => {
    if (credits <= 0) { showToast("Insufficient credits!", "error"); setNewAssignmentOpen(false); return; }
    if (!validateForm()) { showToast("Please fix the highlighted fields.", "warning"); return; }
    nextSrRef.current += 1;
    const today = new Date().toISOString().split("T")[0];
    const refNum = String(nextSrRef.current).padStart(4, "0");
    const newRecord: CaseRecord = {
      sr: nextSrRef.current, reqDate: today, ref: REF_PREFIX + refNum, type: form.type,
      proposedBy: form.proposedBy, result: "Pending Review", contact: form.contact.trim(),
      vehicleNo: form.vehicleNo.trim().toUpperCase(), owner: form.owner.trim(), insurer: form.insurer.trim(),
      insurerOffice: form.insurerOffice.trim() || "—", finBank: form.finBank.trim() || "—",
      ifsc: form.ifsc.trim() || "—", inspectedOn: today, tat: 0, location: form.location.trim(),
      vehType: form.vehType, manufacturer: form.manufacturer.trim() || "—", make: form.make.trim() || "—",
      variant: form.variant.trim() || "—", year: Number(form.year) || 2026, branch: form.branch,
      createdBy: "admin@tasksurveyors.co.in", assignTo: "admin@tasksurveyors.co.in", status: "Pending",
    };
    setRecords(rs => [newRecord, ...rs]);
    setCredits(c => c - 1);
    setNewAssignmentOpen(false);
    showToast("New assignment " + newRecord.ref + " created! " + (credits - 1) + " credits remaining.", "success");
    setTimeout(() => { setShareRef(newRecord.ref); setQrOpen(true); }, 350);
  };


  /* ════════════════════════════════════════════
     SHARE / QR
  ════════════════════════════════════════════ */
  const shareCase = (ref: string) => { setShareRef(ref); setQrOpen(true); };

 const generateShareLink = () => {
  if (!shareRef) return { copyUrl: "", qrUrl: "" };

  const companyGenId = localStorage.getItem("companyGenId") || "";

  const selectedCase = records.find(r => r.ref === shareRef);

  if (!selectedCase) return { copyUrl: "", qrUrl: "" };

  const baseUrl =
    window.location.hostname === "surveymaster.in"
      ? "https://surveymaster.in"
      : "https://motosurvey.in";

  const copyUrl =
    `${baseUrl}/survey?assetNumber=${selectedCase.vehicleNo}` +
    `&companyGenId=${companyGenId}` +
    `&referenceNo=${selectedCase.ref}` +
    `&inspectionGenId=${selectedCase.inspectionGenId}`;

  const qrUrl =
    `${baseUrl}/misc/photowizardView?assetNumber=${selectedCase.vehicleNo}` +
    `&companyGenId=${companyGenId}` +
    `&referenceNo=${selectedCase.ref}` +
    `&insuranceGenId=${selectedCase.inspectionGenId}`;

  return { copyUrl, qrUrl };
};

 const { copyUrl, qrUrl } = generateShareLink();
  const qrImgUrl = qrUrl
  ? "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" +
    encodeURIComponent(qrUrl)
  : "";
  const copyLink = async () => {
  if (!copyUrl) return;

  await navigator.clipboard.writeText(copyUrl);
  showToast("Link copied successfully!", "success");
};
  const downloadQR = () => {
    if (!shareRef) return;
    const a = document.createElement("a");
    a.download = "QR_" + shareRef.replace(/\//g, "-") + ".png";
    a.href = qrImgUrl;
    a.target = "_blank";
    a.click();
    showToast("QR code opened for download!", "success");
  };

  /* ════════════════════════════════════════════
     GLOBAL ESCAPE KEY
  ════════════════════════════════════════════ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (confirmDeleteOpen) { setConfirmDeleteOpen(false); return; }
      if (viewCaseRef) { setViewCaseRef(null); return; }
      if (newAssignmentOpen) { setNewAssignmentOpen(false); return; }
      if (logoutModalOpen) { setLogoutModalOpen(false); return; }
      if (shareRef) { setShareRef(null); return; }
      if (columnsDropdownOpen) { setColumnsDropdownOpen(false); return; }
      
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("smSearchInput")?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("keydown", onKeyDown); };
  }, [confirmDeleteOpen, viewCaseRef, newAssignmentOpen, logoutModalOpen, shareRef, columnsDropdownOpen]);

  const viewCaseRecord = viewCaseRef ? records.find(r => r.ref === viewCaseRef) : null;
  const toggleableColumns = COLUMNS.filter(c => !c.lockVisible);
  const resetColumns = () => setColsVisible(Object.fromEntries(COLUMNS.map(c => [c.field, true])));

  /* ════════════════════════════════════════════
     RENDER
  ════════════════════════════════════════════ */
  return (
    <div className={`sm-root${theme === "dark" ? " sm-dark" : ""}`}>
      <style>{CSS}</style>

<Header
  currentTime={currentTime}
  activeMainTab="pi"
  onMainTabChange={() => {}}
/>
      {/* KPI CARDS */}
      <div className={`kpi-section${!kpiVisible ? " collapsed" : ""}${kpiVisible ? " mobile-open" : ""}`}>
        <div className="kpi-grid">
          <div className={`kpi-card featured${activeKPI === "all" ? " active-filter" : ""}`} onClick={() => filterByStatus("all")} tabIndex={0} role="button" aria-label="Show all cases">
            <div className="kpi-icon total"><i className="fa-solid fa-folder-open" /></div>
            <div className="kpi-body"><div className="kpi-label">Total Cases</div><div className="kpi-value">{kpi.total}</div><div className="kpi-sub">{kpi.pi} PI · {kpi.val} Valuation</div></div>
            <span className="kpi-badge up"><i className="fa-solid fa-arrow-trend-up" /> 12%</span>
          </div>
          <div className={`kpi-card${activeKPI === "PI" ? " active-filter" : ""}`} onClick={() => filterByType("PI")} tabIndex={0} role="button" aria-label="Filter by PI cases">
            <div className="kpi-icon pi"><i className="fa-solid fa-magnifying-glass-chart" /></div>
            <div className="kpi-body"><div className="kpi-label">PI Cases</div><div className="kpi-value">{kpi.pi}</div><div className="kpi-sub">{kpi.total ? Math.round((kpi.pi / kpi.total) * 100) : 0}% of total</div></div>
            <span className="kpi-badge up"><i className="fa-solid fa-arrow-trend-up" /> 8%</span>
          </div>
          <div className={`kpi-card${activeKPI === "Value" ? " active-filter" : ""}`} onClick={() => filterByType("Value")} tabIndex={0} role="button" aria-label="Filter by Valuation cases">
            <div className="kpi-icon val"><i className="fa-solid fa-coins" /></div>
            <div className="kpi-body"><div className="kpi-label">Valuation Cases</div><div className="kpi-value">{kpi.val}</div><div className="kpi-sub">{fmtCurrency(kpi.valSum)}</div></div>
            <span className="kpi-badge up"><i className="fa-solid fa-arrow-trend-up" /> 15%</span>
          </div>
          <div className={`kpi-card${activeKPI === "Pending" ? " active-filter" : ""}`} onClick={() => filterByStatus("Pending")} tabIndex={0} role="button" aria-label="Filter by Pending cases">
            <div className="kpi-icon pending"><i className="fa-regular fa-clock" /></div>
            <div className="kpi-body"><div className="kpi-label">Pending</div><div className="kpi-value">{kpi.pending}</div><div className="kpi-sub">{kpi.total ? Math.round((kpi.pending / kpi.total) * 100) : 0}% pending</div></div>
            <span className="kpi-badge down"><i className="fa-solid fa-arrow-trend-down" /> 5%</span>
          </div>
          <div className={`kpi-card${activeKPI === "Closed" ? " active-filter" : ""}`} onClick={() => filterByStatus("Closed")} tabIndex={0} role="button" aria-label="Filter by Closed cases">
            <div className="kpi-icon closed"><i className="fa-solid fa-circle-check" /></div>
            <div className="kpi-body"><div className="kpi-label">Closed</div><div className="kpi-value">{kpi.closed}</div><div className="kpi-sub">{kpi.total ? Math.round((kpi.closed / kpi.total) * 100) : 0}% closed</div></div>
            <span className="kpi-badge up"><i className="fa-solid fa-arrow-trend-up" /> 10%</span>
          </div>
        </div>
      </div>

      <div className="kpi-toggle-bar">
        <button className={`kpi-toggle-btn${!kpiVisible ? " collapsed" : ""}`} aria-expanded={kpiVisible} onClick={() => setKpiVisible(v => !v)}>
          <i className="fa-solid fa-chevron-up" /> <span>{kpiVisible ? "Hide Cards" : "Show Cards"}</span>
        </button>
      </div>

      {/* ACTION BAR */}
      <div className="action-bar">
        <span className="page-title">PI &amp; Valuation Dashboard</span>
        <div className={`credit-badge${credits <= 10 ? " low" : ""}`}><i className="fa-solid fa-coins" /> Credits: <span className="credit-count">{credits}</span></div>
        <div className="sep" />
        <div className="filter-group">
          <select className="filter-select" aria-label="Filter by branch" value={branchFilter} onChange={e => { setBranchFilter(e.target.value); setActiveKPI(""); }}>
            <option value="">All Branches</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <select className="filter-select" aria-label="Filter by type" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setActiveKPI(""); }}>
            <option value="">All Types</option><option value="PI">PI</option><option value="Value">Valuation</option>
          </select>
          <select className="filter-select" aria-label="Filter by status" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setActiveKPI(""); }}>
            <option value="">All Status</option><option value="Closed">Closed</option><option value="Pending">Pending</option><option value="In Progress">In Progress</option>
          </select>
        </div>
        <div className={`search-wrap${search ? " has-value" : ""}`}>
          <i className="fa-solid fa-magnifying-glass search-icon" />
          <input id="smSearchInput" type="search" className="search-input" placeholder="Search ref, vehicle, owner, insurer..." autoComplete="off" aria-label="Search cases"
            value={search} onChange={e => setSearch(e.target.value)} />
          <button className="search-clear" aria-label="Clear search" onClick={() => setSearch("")}><i className="fa-solid fa-xmark" /></button>
        </div>
        <div className="action-btns">
          <button className="btn-icon" title="Export CSV" onClick={() => exportCSV(filtered, "Export")}><i className="fa-solid fa-file-csv" style={{ color: "#10B981", fontSize: 14 }} /><span className="tip">Export CSV</span></button>
          <button className="btn-icon" title="Export Excel" onClick={() => exportExcel(filtered, "Export")}><i className="fa-solid fa-file-excel" style={{ color: "#10B981", fontSize: 14 }} /><span className="tip">Export Excel</span></button>
          <div style={{ position: "relative" }}>
            <button className="btn-icon" title="Columns" aria-expanded={columnsDropdownOpen} onClick={() => setColumnsDropdownOpen(o => !o)}><i className="fa-solid fa-table-columns" /><span className="tip">Columns</span></button>
            <div className={`columns-dropdown${columnsDropdownOpen ? " open" : ""}`}>
              <div className="columns-dropdown-header">Show / hide columns<button className="columns-reset-link" onClick={resetColumns}>Reset</button></div>
              {toggleableColumns.map(c => (
                <label className="columns-dropdown-item" key={c.field}>
                  <input type="checkbox" checked={colsVisible[c.field]} onChange={() => setColsVisible(v => ({ ...v, [c.field]: !v[c.field] }))} /> {c.headerName}
                </label>
              ))}
            </div>
          </div>
          <button className="btn-icon" title="Refresh" onClick={handleRefresh}><i className="fa-solid fa-arrows-rotate" /><span className="tip">Refresh</span></button>
          <button className="btn-icon" title="Print" onClick={handlePrint}><i className="fa-solid fa-print" /><span className="tip">Print</span></button>
          <button className="btn btn-primary" onClick={openNewAssignment}><i className="fa-solid fa-circle-plus" /> New Assignment</button>
        </div>
      </div>

      {/* FILTER CHIPS */}
      {chips.length > 0 && (
        <div className="filter-chips-bar">
          <span className="chips-label"><i className="fa-solid fa-filter" /> Filters:</span>
          <div className="chips-list">
            {chips.map(c => (
              <span className="chip" key={c.key}>{c.label}<button aria-label="Remove filter" onClick={() => removeChip(c.key)}><i className="fa-solid fa-xmark" /></button></span>
            ))}
          </div>
          <button className="chip-clear-all" onClick={clearAllFilters}>Clear all</button>
        </div>
      )}

      {/* TABLE */}
      <div className="table-section">
        <div className="table-header">
          <span className="table-title">Case Records</span>
          <span className="record-badge">{filtered.length} records</span>
          {filtered.length !== records.length && <span className="filtered-note">(filtered from {records.length} total)</span>}
        </div>

        {selected.size > 0 && (
          <div className="bulk-bar">
            <span className="bulk-count"><strong>{selected.size}</strong> selected</span>
            <div className="bulk-actions">
              <button className="btn btn-outline btn-sm" onClick={() => exportCSV(selectedRows, "Selected")}><i className="fa-solid fa-file-csv" /> CSV</button>
              <button className="btn btn-outline btn-sm" onClick={() => exportExcel(selectedRows, "Selected")}><i className="fa-solid fa-file-excel" /> Excel</button>
              <select className="filter-select btn-sm" aria-label="Bulk update status" value="" onChange={e => { if (e.target.value) bulkSetStatus(e.target.value as CaseStatus); }}>
                <option value="">Set status…</option>
                <option value="Pending">Pending</option><option value="In Progress">In Progress</option><option value="Closed">Closed</option>
              </select>
              <button className="btn btn-danger btn-sm" onClick={bulkDelete}><i className="fa-solid fa-trash" /> Delete</button>
              <button className="btn-icon" title="Clear selection" onClick={clearSelection}><i className="fa-solid fa-xmark" /></button>
            </div>
          </div>
        )}

        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead>
              <tr>
                {COLUMNS.filter(c => colsVisible[c.field]).map(c => {
                  if (c.field === "select") return (
                    <th key="select" style={{ width: c.width }}><input type="checkbox" checked={allFilteredSelected} onChange={toggleSelectAll} aria-label="Select all" /></th>
                  );
                  if (c.field === "actions") return <th key="actions" style={{ width: c.width }}>Actions</th>;
                  const field = c.field as keyof CaseRecord;
                  return (
                    <th key={c.field} style={{ width: c.width, textAlign: c.align === "center" ? "center" : "left", cursor: "pointer" }} onClick={() => toggleSort(field)}>
                      {c.headerName}
                      {sortField === field && <i className={`fa-solid fa-caret-${sortDir === "asc" ? "up" : "down"}`} style={{ marginLeft: 4 }} />}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 && (
                <tr><td colSpan={COLUMNS.filter(c => colsVisible[c.field]).length}>
                  <div className="grid-empty-state">
                    <i className="fa-solid fa-inbox" />
                    <h4>No matching cases</h4>
                    <p>Try adjusting your filters or search terms — or clear everything to see all records again.</p>
                    <button onClick={clearAllFilters}>Clear all filters</button>
                  </div>
                </td></tr>
              )}
              {paginated.map(r => (
                <tr key={r.ref} className={selected.has(r.ref) ? "sm-row-selected" : ""}>
                  {colsVisible.select && <td><input type="checkbox" checked={selected.has(r.ref)} onChange={() => toggleRow(r.ref)} aria-label={"Select " + r.ref} /></td>}
                  {colsVisible.sr && <td style={{ textAlign: "center" }}>{r.sr}</td>}
                  {colsVisible.reqDate && <td style={{ textAlign: "center" }}>{fmtDate(r.reqDate)}</td>}
                  {colsVisible.ref && <td> <button
    className="ref-cell"
    title={"View " + r.ref}
    onClick={() => {

  dispatch(setSelectedCase({
  sNo: r.sr,
  intimationOn: r.reqDate,
  status: r.status,

  cattleIntimationGenId: r.inspectionGenId,
  createdDtm: 0,

  referenceNo: r.ref,
  dateIntimation: r.reqDate,
  dateLoss: "",
  placeLoss: "",

  assetDetail: r.vehicleNo,

  policyNo: "",
  claimNo: "",

  insurer: r.insurer,
  insurerName: r.insurerOffice,
  workshopName: "",

  estimatedAmount: 0,
  provisionalAmount: 0,

  branch: r.branch,
  surveyor: r.assignTo,
  backOfficer: "",

  createdBy: r.createdBy,

  currentStatus: 1,
  assignTo: r.assignTo,
  currentStatusDes: r.status,

  refNo: r.ref,
  staff: ""
}));
dispatch(setActiveTab("pi"));  
  navigate(
    `/misc/inspection/view?InspectionGenId=${r.inspectionGenId}&referenceNo=${encodeURIComponent(r.ref)}`
  );
}}
  >
    {r.ref}
  </button></td>}
                  {colsVisible.type && <td><span className={`type-chip ${r.type === "PI" ? "pi" : "valuation"}`}>{r.type}</span></td>}
                  {colsVisible.proposedBy && <td>{r.proposedBy}</td>}
                  {colsVisible.result && <td>{typeof r.result === "number"
                    ? <span className="amt-cell">{fmtCurrency(r.result)}</span>
                    : <span className={`result-chip ${r.result === "Recommend" ? "result-good" : r.result === "Declined" ? "result-bad" : "result-neutral"}`}>{r.result}</span>}</td>}
                  {colsVisible.contact && <td><span className="contact-cell"><i className="fa-solid fa-phone" style={{ fontSize: 8, color: "var(--text-light)", marginRight: 4 }} />{r.contact}</span></td>}
                  {colsVisible.vehicleNo && <td><span className="veh-cell"><i className="fa-solid fa-car-side" />{r.vehicleNo}</span></td>}
                  {colsVisible.owner && <td title={r.owner}>{r.owner}</td>}
                  {colsVisible.insurer && <td>{r.insurer}</td>}
                  {colsVisible.insurerOffice && <td title={r.insurerOffice}>{r.insurerOffice}</td>}
                  {colsVisible.finBank && <td>{r.finBank}</td>}
                  {colsVisible.ifsc && <td className="cell-mono">{r.ifsc}</td>}
                  {colsVisible.inspectedOn && <td>{fmtDate(r.inspectedOn)}</td>}
                  {colsVisible.tat && <td style={{ textAlign: "center" }}><span className={`tat-chip ${tatClass(r.tat)}`}>{r.tat}d</span></td>}
                  {colsVisible.location && <td>{r.location}</td>}
                  {colsVisible.vehType && <td>{r.vehType}</td>}
                  {colsVisible.manufacturer && <td>{r.manufacturer}</td>}
                  {colsVisible.make && <td>{r.make}</td>}
                  {colsVisible.variant && <td>{r.variant}</td>}
                  {colsVisible.year && <td style={{ textAlign: "center" }}>{r.year}</td>}
                  {colsVisible.branch && <td>{r.branch}</td>}
                  {colsVisible.createdBy && <td title={r.createdBy}>{r.createdBy}</td>}
                  {colsVisible.assignTo && <td title={r.assignTo}>{r.assignTo}</td>}
                  {colsVisible.status && <td><span className={`status-dot ${statusClass(r.status)}`}>{r.status}</span></td>}
                  {colsVisible.actions && <td>
                    <div className="action-cell">
                      <button className="action-icon-btn" title="View details" onClick={() => setViewCaseRef(r.ref)}><i className="fa-solid fa-eye" /></button>
                      <button className="share-btn" title="Share" onClick={() => shareCase(r.ref)}><i className="fa-solid fa-share-nodes" /></button>
                    </div>
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span className="footer-info">Showing <strong>{pageStart}</strong>–<strong>{pageEnd}</strong> of <strong>{filtered.length}</strong> cases</span>
          <label>Rows:</label>
          <select className="footer-select" aria-label="Rows per page" value={pageSize} onChange={e => setPageSize(Number(e.target.value))}>
            <option value={25}>25</option><option value={50}>50</option><option value={100}>100</option><option value={200}>200</option>
          </select>
          <div className="pagination">
            <button className="page-btn" title="First" disabled={clampedPage === 0} onClick={() => setPage(0)}><i className="fa-solid fa-angles-left" /></button>
            <button className="page-btn" title="Previous" disabled={clampedPage === 0} onClick={() => setPage(p => Math.max(p - 1, 0))}><i className="fa-solid fa-angle-left" /></button>
            <button className="page-btn" title="Next" disabled={clampedPage >= totalPages - 1} onClick={() => setPage(p => Math.min(p + 1, totalPages - 1))}><i className="fa-solid fa-angle-right" /></button>
            <button className="page-btn" title="Last" disabled={clampedPage >= totalPages - 1} onClick={() => setPage(totalPages - 1)}><i className="fa-solid fa-angles-right" /></button>
          </div>
          <span className="page-indicator">Page <strong>{clampedPage + 1}</strong> of <strong>{totalPages}</strong></span>
        </div>
      </div>

      {/* SYNC BAR */}
      <div className="sync-bar">
        <i className="fa-solid fa-cloud" /><span className="sync-label">Data Synchronization</span>
        <span className="sync-time">Last synced: {lastSync}</span>
        <button className="sync-btn" disabled={syncing} onClick={handleSync}>
          <i className={`fa-solid fa-arrows-rotate${syncing ? " fa-spin" : ""}`} /> {syncing ? "Syncing..." : "Sync Now"}
        </button>
      </div>

      {/* TOASTS */}
      <div className="toast-container" aria-live="polite">
        {toasts.map(t => (
          <div className={`toast show ${t.type}`} key={t.id}>
            <i className={`fa-solid ${t.type === "error" ? "fa-circle-exclamation" : t.type === "info" ? "fa-circle-info" : t.type === "warning" ? "fa-triangle-exclamation" : "fa-check-circle"}`} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* LOGOUT MODAL */}
      {logoutModalOpen && (
        <div className="modal-overlay open" onClick={e => { if (e.target === e.currentTarget) setLogoutModalOpen(false); }}>
          <div className="modal">
            <div className="modal-header"><h3>Confirm Logout</h3><button className="modal-close" onClick={() => setLogoutModalOpen(false)} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>
            <div className="modal-body"><p style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>Are you sure you want to logout? Any unsaved changes will be lost.</p></div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setLogoutModalOpen(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => { setLogoutModalOpen(false); showToast("Logged out successfully!", "success"); }}><i className="fa-solid fa-right-from-bracket" /> Logout</button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDeleteOpen && (
        <div className="modal-overlay open" onClick={e => { if (e.target === e.currentTarget) setConfirmDeleteOpen(false); }}>
          <div className="modal">
            <div className="modal-header"><h3><i className="fa-solid fa-triangle-exclamation" style={{ color: "var(--danger)" }} /> Delete Cases</h3><button className="modal-close" onClick={() => setConfirmDeleteOpen(false)} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>
            <div className="modal-body"><p style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>Are you sure you want to delete {pendingDeleteRefs?.length ?? 0} selected case(s)? This cannot be undone.</p></div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setConfirmDeleteOpen(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete}><i className="fa-solid fa-trash" /> Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW CASE MODAL */}
      {viewCaseRecord && (
        <div className="modal-overlay open" onClick={e => { if (e.target === e.currentTarget) setViewCaseRef(null); }}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3><i className="fa-solid fa-file-lines" /> <span>{viewCaseRecord.ref}</span></h3>
              <button className="modal-close" onClick={() => setViewCaseRef(null)} aria-label="Close"><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <DetailItem label="Type"><span className={`type-chip ${viewCaseRecord.type === "PI" ? "pi" : "valuation"}`}>{viewCaseRecord.type}</span></DetailItem>
                <DetailItem label="Status"><span className={`status-dot ${statusClass(viewCaseRecord.status)}`}>{viewCaseRecord.status}</span></DetailItem>
                <DetailItem label="Request Date">{fmtDate(viewCaseRecord.reqDate)}</DetailItem>
                <DetailItem label="Inspected On">{fmtDate(viewCaseRecord.inspectedOn)}</DetailItem>
                <DetailItem label="TAT">{viewCaseRecord.tat} day(s)</DetailItem>
                <DetailItem label="Proposed By">{viewCaseRecord.proposedBy}</DetailItem>
                <DetailItem label="Result">{typeof viewCaseRecord.result === "number"
                  ? <span className="amt-cell">{fmtCurrency(viewCaseRecord.result)}</span>
                  : <span className={`result-chip ${viewCaseRecord.result === "Recommend" ? "result-good" : viewCaseRecord.result === "Declined" ? "result-bad" : "result-neutral"}`}>{viewCaseRecord.result}</span>}</DetailItem>
                <DetailItem label="Owner">{viewCaseRecord.owner}</DetailItem>
                <DetailItem label="Contact">{viewCaseRecord.contact}</DetailItem>
                <DetailItem label="Vehicle No">{viewCaseRecord.vehicleNo}</DetailItem>
                <DetailItem label="Vehicle Type">{viewCaseRecord.vehType}</DetailItem>
                <DetailItem label="Manufacturer">{viewCaseRecord.manufacturer}</DetailItem>
                <DetailItem label="Make / Model">{viewCaseRecord.make}</DetailItem>
                <DetailItem label="Variant">{viewCaseRecord.variant}</DetailItem>
                <DetailItem label="Year">{viewCaseRecord.year}</DetailItem>
                <DetailItem label="Insurer">{viewCaseRecord.insurer}</DetailItem>
                <DetailItem label="Insurer Office">{viewCaseRecord.insurerOffice}</DetailItem>
                <DetailItem label="Financing Bank">{viewCaseRecord.finBank}</DetailItem>
                <DetailItem label="Bank IFSC">{viewCaseRecord.ifsc}</DetailItem>
                <DetailItem label="Location">{viewCaseRecord.location}</DetailItem>
                <DetailItem label="Branch">{viewCaseRecord.branch}</DetailItem>
                <DetailItem label="Created By" full>{viewCaseRecord.createdBy}</DetailItem>
                <DetailItem label="Assigned To" full>{viewCaseRecord.assignTo}</DetailItem>
              </div>
            </div>
            <div className="modal-footer spread">
              <button className="btn btn-outline" onClick={() => { const ref = viewCaseRecord.ref; setViewCaseRef(null); shareCase(ref); }}><i className="fa-solid fa-share-nodes" /> Share this case</button>
              <button className="btn btn-primary" onClick={() => setViewCaseRef(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* NEW ASSIGNMENT MODAL */}
      {newAssignmentOpen && (
        <div className="modal-overlay open" onClick={e => { if (e.target === e.currentTarget) setNewAssignmentOpen(false); }}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3><i className="fa-solid fa-circle-plus" /> New Assignment</h3>
              <button className="modal-close" onClick={() => setNewAssignmentOpen(false)} aria-label="Close"><i className="fa-solid fa-xmark" /></button>
            </div>
            <div className="modal-body">
              <form className="form-grid" onSubmit={e => e.preventDefault()}>
                <Field label="Case Type" required>
                  <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as CaseType }))}>
                    <option value="PI">PI</option><option value="Value">Valuation</option>
                  </select>
                </Field>
                <Field label="Proposed By" required>
                  <select className="form-select" value={form.proposedBy} onChange={e => setForm(f => ({ ...f, proposedBy: e.target.value }))}>
                    <option>Owner</option><option>Insurer</option><option>Agent</option><option>Broker</option><option>Bank</option>
                  </select>
                </Field>
                <Field label="Vehicle No" required error={formErrors.vehicleNo}>
                  <input className={`form-input${formErrors.vehicleNo ? " invalid" : ""}`} placeholder="e.g. UP17BT2270" value={form.vehicleNo} onChange={e => setForm(f => ({ ...f, vehicleNo: e.target.value }))} />
                </Field>
                <Field label="Owner Name" required error={formErrors.owner}>
                  <input className={`form-input${formErrors.owner ? " invalid" : ""}`} placeholder="Full name" value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} />
                </Field>
                <Field label="Contact Number" required error={formErrors.contact}>
                  <input className={`form-input${formErrors.contact ? " invalid" : ""}`} placeholder="10-digit mobile" maxLength={10} value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value.replace(/\D/g, "") }))} />
                </Field>
                <Field label="Insurer" required error={formErrors.insurer}>
                  <input className={`form-input${formErrors.insurer ? " invalid" : ""}`} placeholder="e.g. NIA, UIIC" value={form.insurer} onChange={e => setForm(f => ({ ...f, insurer: e.target.value }))} />
                </Field>
                <Field label="Insurer Office">
                  <input className="form-input" placeholder="Office / DO name" value={form.insurerOffice} onChange={e => setForm(f => ({ ...f, insurerOffice: e.target.value }))} />
                </Field>
                <Field label="Branch" required>
                  <select className="form-select" value={form.branch} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))}>
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </Field>
                <Field label="Location" required error={formErrors.location}>
                  <input className={`form-input${formErrors.location ? " invalid" : ""}`} placeholder="City / town" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                </Field>
                <Field label="Vehicle Type">
                  <select className="form-select" value={form.vehType} onChange={e => setForm(f => ({ ...f, vehType: e.target.value }))}>
                    <option>Private Car</option><option>Commercial</option><option>TAXI</option><option>Two Wheeler</option><option>Misc</option>
                  </select>
                </Field>
                <Field label="Manufacturer"><input className="form-input" placeholder="e.g. Maruti" value={form.manufacturer} onChange={e => setForm(f => ({ ...f, manufacturer: e.target.value }))} /></Field>
                <Field label="Make / Model"><input className="form-input" placeholder="e.g. Swift" value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} /></Field>
                <Field label="Variant"><input className="form-input" placeholder="e.g. VXI" value={form.variant} onChange={e => setForm(f => ({ ...f, variant: e.target.value }))} /></Field>
                <Field label="Year"><input className="form-input" type="number" min={1990} max={2026} value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} /></Field>
                <Field label="Financing Bank"><input className="form-input" placeholder="e.g. HDFC" value={form.finBank} onChange={e => setForm(f => ({ ...f, finBank: e.target.value }))} /></Field>
                <Field label="Bank IFSC" full><input className="form-input" placeholder="e.g. HDFC0000123" value={form.ifsc} onChange={e => setForm(f => ({ ...f, ifsc: e.target.value }))} /></Field>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setNewAssignmentOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitNewAssignment}><i className="fa-solid fa-check" /> Create Assignment</button>
            </div>
          </div>
        </div>
      )}

      {/* SHARE SLIDER */}
      <div className={`share-slider-overlay${shareRef ? " open" : ""}`} onClick={e => { if (e.target === e.currentTarget) setShareRef(null); }}>
        <div className="share-slider">
          <div className="share-slider-header">
            <h3><i className="fa-solid fa-share-nodes" /> Share Case</h3>
            <button className="share-slider-close" aria-label="Close" onClick={() => setShareRef(null)}><i className="fa-solid fa-xmark" /></button>
          </div>
          <div className="share-slider-body">
            <div className="ref-display"><i className="fa-solid fa-file-lines" /> <span>{shareRef ?? "—"}</span></div>
            <div className="auto-qr-note"><i className="fa-solid fa-bolt" /> QR code auto-generated for this case</div>
            <div className="share-options">
              <a className="share-option" href={shareRef ? `https://wa.me/?text=${encodeURIComponent("Case " + shareRef + "\n" + copyUrl)}` : "#"} target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-whatsapp" /><span>WhatsApp</span><span className="badge">Instant</span></a>
              <a className="share-option" href={shareRef ? `mailto:?subject=Case ${shareRef}&body=${encodeURIComponent("View case: " + copyUrl)}` : "#"}><i className="fa-solid fa-envelope" /><span>Email</span><span className="badge">Secure</span></a>
              <a className="share-option" href={shareRef ? `sms:?body=${encodeURIComponent("Case " + shareRef + " " + copyUrl)}` : "#"}><i className="fa-solid fa-message" /><span>Message (SMS)</span><span className="badge">Quick</span></a>
              <div className="share-option" tabIndex={0} role="button" onClick={copyLink} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copyLink(); } }}><i className="fa-solid fa-link" /><span>Copy Link</span><span className="badge">Copy</span></div>
              <div className="share-option" tabIndex={0} role="button" aria-expanded={qrOpen} onClick={() => setQrOpen(o => !o)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setQrOpen(o => !o); } }}><i className="fa-solid fa-qrcode" /><span>QR Code</span><span className="badge">Auto</span></div>
            </div>
            {qrOpen && shareRef && (
              <div className="qr-container">
                <img src={qrImgUrl} alt={"QR code for " + shareRef} width={200} height={200} />
                <span className="qr-label"><i className="fa-solid fa-qrcode" />Scan to view case details instantly — share with the field surveyor, customer, or insurer</span>
                <button className="qr-download-btn" onClick={downloadQR}><i className="fa-solid fa-download" /> Download QR</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   SMALL SUBCOMPONENTS
════════════════════════════════════════════ */
function DetailItem({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`detail-item${full ? " full" : ""}`}>
      <span className="detail-label">{label}</span>
      <span className="detail-value">{children}</span>
    </div>
  );
}

function Field({ label, required, error, full, children }: { label: string; required?: boolean; error?: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={`form-field${full ? " full" : ""}`}>
      <label>{label} {required && <span className="req">*</span>}</label>
      {children}
      <span className="form-error">{error || ""}</span>
    </div>
  );
}

/* ════════════════════════════════════════════
   STYLES  (ported from the original SurveyMaster HTML)
════════════════════════════════════════════ */
const CSS = `
.sm-root{--navy:#0A1628;--navy-2:#0E1F3B;--navy-light:#132036;--blue-600:#2563EB;--blue-500:#3B82F6;--blue-400:#60A5FA;
  --blue-200:#93C5FD;--blue-100:#DBEAFE;--blue-50:#EFF6FF;--bg:#F1F5F9;--bg-light:#F8FAFC;--white:#FFFFFF;
  --border:#E2E8F0;--border-light:#F1F5F9;--text:#0F172A;--text-secondary:#334155;
  --plate-blue:#1E3A8A;--plate-blue-bg:#EDF2FE;--plate-blue-border:#C7D6F5;
  --text-muted:#56657A;--text-light:#94A3B8;--success:#10B981;--success-light:#D1FAE5;
  --warning:#F59E0B;--warning-light:#FEF3C7;--danger:#EF4444;--danger-light:#FEE2E2;
  --info:#8B5CF6;--info-light:#EDE9FE;--shadow-sm:0 1px 3px rgba(0,0,0,0.1),0 1px 2px rgba(0,0,0,0.06);
  --shadow-md:0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -2px rgba(0,0,0,0.1);
  --shadow-lg:0 10px 15px -3px rgba(0,0,0,0.1),0 4px 6px -4px rgba(0,0,0,0.1);
  --shadow-xl:0 20px 25px -5px rgba(0,0,0,0.1),0 8px 10px -6px rgba(0,0,0,0.1);
  --r-sm:6px;--r-md:8px;--r-lg:12px;--r-xl:16px;--r-full:9999px;--nav-h:52px;
  --transition:200ms cubic-bezier(0.4,0,0.2,1);
  display:flex;flex-direction:column;height:100vh;padding-top:56px;overflow:hidden;font-family:'Plus Jakarta Sans',sans-serif;
  background:var(--bg);color:var(--text);font-size:13px;-webkit-font-smoothing:antialiased;position:relative;
}
.sm-root.sm-dark{--navy:#060B14;--navy-2:#0A1428;--navy-light:#0D1729;
  --bg:#0B1220;--bg-light:#0F1A2C;--white:#111C2E;--border:#223049;--border-light:#1A2740;
  --text:#E7ECF3;--text-secondary:#B7C2D3;--text-muted:#8592A8;--text-light:#5C6B82;
  --blue-50:#0F2140;--blue-100:#163257;--blue-200:#1E4577;
  --plate-blue:#8FB4FF;--plate-blue-bg:#132C52;--plate-blue-border:#274575;
  --success-light:#0F2E22;--warning-light:#2E230A;--danger-light:#301316;--info-light:#211A3D;
}
.sm-root *,.sm-root *::before,.sm-root *::after{box-sizing:border-box}
.sm-root a{color:inherit;text-decoration:none}
.sm-root button{font-family:inherit}
.sm-root ::-webkit-scrollbar{width:6px;height:6px}
.sm-root ::-webkit-scrollbar-thumb{background:#CBD5E1;border-radius:3px}

.top-nav{background:linear-gradient(180deg,var(--navy) 0%,var(--navy-2) 100%);height:var(--nav-h);display:flex;align-items:center;padding:0 20px;gap:20px;flex-shrink:0;z-index:1000;box-shadow:0 4px 12px rgba(0,0,0,0.3);position:relative}
.brand{display:flex;align-items:center;gap:10px;flex-shrink:0}
.brand-icon{width:32px;height:32px;border-radius:var(--r-md);background:linear-gradient(135deg,var(--blue-500),var(--blue-400));display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(59,130,246,0.4)}
.brand-icon svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}
.brand-text{font-size:15px;font-weight:700;color:#fff;letter-spacing:-0.5px}
.brand-text span{color:var(--blue-400);font-weight:800}
.nav-links{display:flex;align-items:center;gap:4px;flex:1;overflow:hidden}
.nav-link{padding:6px 14px;border-radius:var(--r-md);font-size:12px;font-weight:500;color:rgba(255,255,255,0.6);display:flex;align-items:center;gap:7px;white-space:nowrap;transition:all var(--transition);cursor:pointer}
.nav-link:hover{color:#fff;background:rgba(255,255,255,0.06)}
.nav-link.active{color:#fff;background:rgba(59,130,246,0.2);font-weight:600}
.nav-link.active i{color:var(--blue-400)}
.nav-right{display:flex;align-items:center;gap:10px;flex-shrink:0}
.clock{background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:var(--r-sm);padding:4px 10px;font-size:11px;color:rgba(255,255,255,0.55);font-family:'Courier New',monospace}
.org-info{text-align:right;line-height:1.3}
.org-name{display:block;font-size:11px;font-weight:700;color:rgba(255,255,255,0.9)}
.org-sub{font-size:9px;color:rgba(255,255,255,0.4)}
.nav-icon-btn{width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.75);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all var(--transition);flex-shrink:0;font-size:13px}
.nav-icon-btn:hover{background:rgba(255,255,255,0.16);color:#fff}
.mobile-only{display:none}
.user-btn{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--blue-500),var(--blue-600));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;border:2px solid rgba(255,255,255,0.2);cursor:pointer;transition:all var(--transition);flex-shrink:0;overflow:hidden;padding:0}
.user-btn:hover{border-color:rgba(255,255,255,0.5)}
.avatar-img{width:100%;height:100%;object-fit:cover;border-radius:50%}

.user-dropdown{position:absolute;top:calc(100% + 6px);right:0;background:var(--white);border:1px solid var(--border);border-radius:var(--r-lg);box-shadow:var(--shadow-xl);min-width:260px;z-index:2000;opacity:0;visibility:hidden;transform:translateY(-8px);transition:all var(--transition);overflow:hidden}
.user-dropdown.open{opacity:1;visibility:visible;transform:translateY(0)}
.dropdown-header{padding:20px 16px 16px;background:var(--bg-light);border-bottom:1px solid var(--border-light);text-align:center}
.dropdown-avatar-wrap{width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,var(--blue-500),var(--blue-600));margin:0 auto 12px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:#fff;position:relative;overflow:hidden;cursor:pointer;border:3px solid var(--blue-100)}
.dropdown-avatar-wrap img{width:100%;height:100%;object-fit:cover;border-radius:50%;position:absolute;inset:0}
.dropdown-avatar-wrap .upload-hint{position:absolute;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;opacity:0;transition:opacity var(--transition);color:#fff;font-size:9px;font-weight:600}
.dropdown-avatar-wrap:hover .upload-hint{opacity:1}
.dropdown-name{font-size:14px;font-weight:700;color:var(--text);margin-bottom:3px}
.dropdown-email{font-size:11px;color:var(--text-muted)}
.dropdown-menu{padding:8px}
.dropdown-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--r-md);font-size:12px;font-weight:500;color:var(--text-secondary);cursor:pointer;transition:all var(--transition);border:none;background:none;width:100%;text-align:left}
.dropdown-item i{width:16px;text-align:center;font-size:13px;color:var(--text-muted)}
.dropdown-item:hover{background:var(--bg);color:var(--text)}
.dropdown-divider{height:1px;background:var(--border-light);margin:4px 0}
.dropdown-item.logout{color:var(--danger)}
.dropdown-item.logout:hover{background:var(--danger-light)}
.dropdown-item.logout i{color:var(--danger)}

.mobile-nav-panel{position:absolute;top:calc(var(--nav-h) + 6px);left:10px;background:var(--white);border:1px solid var(--border);border-radius:var(--r-lg);box-shadow:var(--shadow-xl);min-width:220px;z-index:2000;opacity:0;visibility:hidden;transform:translateY(-8px);transition:all var(--transition);overflow:hidden;padding:8px}
.mobile-nav-panel.open{opacity:1;visibility:visible;transform:translateY(0)}
.mobile-nav-panel .nav-link{color:var(--text-secondary);padding:10px 12px}
.mobile-nav-panel .nav-link span{display:inline}
.mobile-nav-panel .mnp-meta{padding:10px 12px;border-top:1px solid var(--border-light);margin-top:6px;font-size:10.5px;color:var(--text-muted)}

.kpi-section{flex-shrink:0;overflow:hidden;transition:all 0.4s cubic-bezier(0.4,0,0.2,1);max-height:200px;opacity:1}
.kpi-section.collapsed{max-height:0;opacity:0}
.kpi-grid{padding:16px 20px 12px;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr 1fr;gap:14px}
.kpi-card{background:var(--white);border:1px solid var(--border);border-left:3px solid transparent;border-radius:var(--r-xl);padding:16px 18px;display:flex;align-items:center;gap:14px;box-shadow:var(--shadow-sm);transition:all var(--transition);cursor:pointer;position:relative;overflow:hidden}
.kpi-card:nth-child(2){border-left-color:var(--blue-400)}
.kpi-card:nth-child(3){border-left-color:var(--info)}
.kpi-card:nth-child(4){border-left-color:var(--warning)}
.kpi-card:nth-child(5){border-left-color:var(--success)}
.kpi-card:hover{transform:translateY(-3px);box-shadow:var(--shadow-lg);border-color:#CBD5E1}
.kpi-card.active-filter{box-shadow:0 0 0 3px rgba(59,130,246,0.15),var(--shadow-md)}
.kpi-card.featured{background:linear-gradient(135deg,var(--navy),var(--navy-2));border-color:var(--navy-light);border-left-color:var(--blue-400)}
.kpi-icon{width:44px;height:44px;border-radius:var(--r-lg);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.kpi-icon.total{background:rgba(255,255,255,0.15);color:#fff}
.kpi-icon.pi{background:var(--blue-50);color:var(--blue-500)}
.kpi-icon.val{background:var(--info-light);color:var(--info)}
.kpi-icon.pending{background:var(--warning-light);color:var(--warning)}
.kpi-icon.closed{background:var(--success-light);color:var(--success)}
.kpi-body{flex:1;min-width:0}
.kpi-label{font-size:9.5px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:var(--text-muted);margin-bottom:4px}
.kpi-card.featured .kpi-label{color:rgba(255,255,255,0.5)}
.kpi-value{font-size:28px;font-weight:800;color:var(--text);line-height:1;letter-spacing:-0.5px}
.kpi-card.featured .kpi-value{color:#fff}
.kpi-sub{font-size:10px;color:var(--text-muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kpi-card.featured .kpi-sub{color:rgba(255,255,255,0.4)}
.kpi-badge{margin-left:auto;font-size:10px;font-weight:700;padding:3px 8px;border-radius:var(--r-full);display:flex;align-items:center;gap:3px;flex-shrink:0}
.kpi-badge.up{background:var(--success-light);color:var(--success)}
.kpi-badge.down{background:var(--danger-light);color:var(--danger)}

.kpi-toggle-bar{flex-shrink:0;display:flex;align-items:center;justify-content:flex-end;padding:0 20px 6px}
.kpi-toggle-btn{display:inline-flex;align-items:center;gap:6px;background:var(--white);border:1px solid var(--border);border-radius:var(--r-full);padding:4px 14px;font-size:10px;font-weight:600;color:var(--text-muted);cursor:pointer;box-shadow:var(--shadow-sm);transition:all var(--transition)}
.kpi-toggle-btn:hover{background:var(--bg);color:var(--text)}
.kpi-toggle-btn.collapsed i{transform:rotate(180deg)}
.kpi-toggle-btn i{transition:transform 0.3s ease;font-size:9px}

.action-bar{background:var(--white);border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:8px 20px;display:flex;align-items:center;gap:12px;flex-shrink:0;z-index:100}
.page-title{font-size:14px;font-weight:700;color:var(--navy);white-space:nowrap}
.sm-dark .page-title{color:var(--text)}
.credit-badge{display:flex;align-items:center;gap:6px;background:var(--warning-light);border:1px solid rgba(245,158,11,0.3);border-radius:var(--r-md);padding:5px 12px;font-size:11px;font-weight:600;color:#92400E;white-space:nowrap}
.sm-dark .credit-badge{color:#FCD34D}
.credit-badge.low{background:var(--danger-light);border-color:rgba(239,68,68,0.3);color:var(--danger)}
.credit-count{font-size:13px;font-weight:800;background:rgba(217,119,6,0.14);padding:2px 8px;border-radius:var(--r-sm)}
.credit-badge.low .credit-count{background:rgba(239,68,68,0.12)}
.sep{width:1px;height:24px;background:var(--border);flex-shrink:0}
.filter-group{display:flex;align-items:center;gap:8px}
.filter-select{height:32px;border:1px solid var(--border);border-radius:var(--r-md);background:#fff;color:var(--text);font-size:11.5px;padding:0 10px;cursor:pointer;outline:none;min-width:130px}
.filter-select:focus{border-color:var(--blue-500);box-shadow:0 0 0 3px rgba(59,130,246,0.1)}
.search-wrap{flex:1;max-width:380px;position:relative}
.search-wrap .search-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--blue-500);font-size:12px;pointer-events:none}
.search-input{width:100%;height:34px;border:1.5px solid var(--blue-100);border-radius:var(--r-full);background:var(--blue-50);padding:0 42px 0 38px;font-size:11.5px;font-weight:500;color:var(--text);outline:none}
.search-input::placeholder{color:#93B4D8}
.search-input:focus{border-color:var(--blue-500);background:#fff;box-shadow:0 0 0 4px rgba(59,130,246,0.08)}
.search-clear{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--text-light);font-size:12px;padding:4px;border-radius:50%;display:none}
.search-wrap.has-value .search-clear{display:block}
.action-btns{display:flex;align-items:center;gap:6px;margin-left:auto}
.btn{height:32px;padding:0 14px;border-radius:var(--r-md);font-size:11.5px;font-weight:600;cursor:pointer;border:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;transition:all var(--transition)}
.btn-primary{background:linear-gradient(135deg,var(--blue-500),var(--blue-600));color:#fff;box-shadow:0 2px 6px rgba(59,130,246,0.3)}
.btn-primary:hover{background:linear-gradient(135deg,var(--blue-600),#1D4ED8)}
.btn-outline{background:#fff;border:1px solid var(--border);color:var(--text-secondary)}
.btn-outline:hover{background:var(--bg-light)}
.btn-danger{background:linear-gradient(135deg,var(--danger),#DC2626);color:#fff}
.btn-danger:hover{background:linear-gradient(135deg,#DC2626,#B91C1C)}
.btn-sm{height:28px;font-size:10.5px;padding:0 10px}
.btn-icon{width:32px;height:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;background:#fff;border:1px solid var(--border);border-radius:var(--r-md);color:var(--text-muted);cursor:pointer;position:relative}
.btn-icon:hover{background:var(--bg-light);color:var(--blue-500);border-color:var(--blue-100)}
.btn-icon .tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:var(--navy);color:#fff;font-size:10px;font-weight:500;padding:4px 8px;border-radius:var(--r-sm);white-space:nowrap;pointer-events:none;opacity:0;transition:opacity var(--transition);z-index:10}
.btn-icon:hover .tip{opacity:1}

.filter-chips-bar{display:flex;align-items:center;gap:10px;padding:8px 20px;background:var(--blue-50);border-bottom:1px solid var(--blue-100);flex-shrink:0;flex-wrap:wrap}
.chips-label{font-size:10.5px;font-weight:700;color:var(--blue-600);display:flex;align-items:center;gap:6px;white-space:nowrap}
.chips-list{display:flex;gap:6px;flex-wrap:wrap;flex:1}
.chip{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid var(--blue-100);color:var(--blue-600);font-size:10.5px;font-weight:600;padding:4px 6px 4px 10px;border-radius:var(--r-full)}
.chip button{background:none;border:none;cursor:pointer;color:var(--blue-400);font-size:10px;display:flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%}
.chip button:hover{color:#fff;background:var(--danger)}
.chip-clear-all{background:none;border:none;font-size:10.5px;font-weight:700;color:var(--text-muted);cursor:pointer;white-space:nowrap;text-decoration:underline}

.columns-dropdown{position:absolute;top:calc(100% + 8px);right:0;background:var(--white);border:1px solid var(--border);border-radius:var(--r-lg);box-shadow:var(--shadow-xl);min-width:230px;max-height:380px;overflow-y:auto;z-index:1500;padding:8px;opacity:0;visibility:hidden;transform:translateY(-8px);transition:all var(--transition);text-align:left}
.columns-dropdown.open{opacity:1;visibility:visible;transform:translateY(0)}
.columns-dropdown-header{font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:var(--text-muted);padding:6px 8px 8px;display:flex;justify-content:space-between;align-items:center}
.columns-reset-link{font-size:10px;color:var(--blue-500);cursor:pointer;font-weight:700;background:none;border:none}
.columns-dropdown-item{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:var(--r-sm);font-size:11.5px;color:var(--text-secondary);cursor:pointer;font-weight:500}
.columns-dropdown-item:hover{background:var(--bg)}
.columns-dropdown-item input{cursor:pointer;accent-color:var(--blue-500)}

.table-section{margin:0 20px 12px;background:var(--white);border:1px solid var(--border);border-radius:var(--r-xl);box-shadow:var(--shadow-md);display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}
.table-header{padding:10px 16px;border-bottom:1px solid var(--border-light);display:flex;align-items:center;gap:10px;flex-shrink:0;background:linear-gradient(180deg,var(--bg-light) 0%,var(--white) 100%)}
.table-title{font-size:13px;font-weight:700;color:var(--navy)}
.sm-dark .table-title{color:var(--text)}
.record-badge{font-size:10.5px;font-weight:500;color:var(--text-muted);background:var(--border-light);padding:2px 8px;border-radius:var(--r-full)}
.filtered-note{font-size:10.5px;color:var(--blue-500);font-weight:600;margin-left:auto}

.bulk-bar{display:flex;align-items:center;gap:10px;padding:8px 16px;background:var(--blue-50);border-bottom:1px solid var(--blue-100);flex-shrink:0;flex-wrap:wrap}
.bulk-count{font-size:12px;font-weight:700;color:var(--blue-600);white-space:nowrap}
.bulk-actions{display:flex;align-items:center;gap:8px;margin-left:auto;flex-wrap:wrap}

.sm-table-wrap{flex:1;min-height:0;overflow:auto;position:relative}
.sm-table{border-collapse:collapse;width:100%;font-size:11px}
.sm-table thead th{position:sticky;top:0;background:#F8FAFC;color:#475569;text-transform:uppercase;font-weight:700;letter-spacing:0.5px;font-size:9.5px;padding:9px 10px;border-bottom:1px solid var(--border);white-space:nowrap;z-index:2;user-select:none}
.sm-dark .sm-table thead th{background:#0F1A2C;color:#B7C2D3}
.sm-table tbody td{padding:8px 10px;border-bottom:1px solid var(--border-light);white-space:nowrap;line-height:1.4}
.sm-table tbody tr:nth-child(odd){background:#F8FAFC}
.sm-dark .sm-table tbody tr:nth-child(odd){background:#0F1A2C}
.sm-table tbody tr:hover{background:#EFF6FF}
.sm-dark .sm-table tbody tr:hover{background:#163257}
.sm-table tbody tr.sm-row-selected{background:#DBEAFE}
.sm-dark .sm-table tbody tr.sm-row-selected{background:#163257}
.cell-mono{font-family:'Courier New',monospace}

.ref-cell{font-family:'Courier New',monospace;font-size:12px;font-weight:700;color:var(--blue-600);cursor:pointer;white-space:nowrap;letter-spacing:0.3px;background:none;border:none;padding:0}
.ref-cell:hover{text-decoration:underline}
.type-chip{display:inline-block;padding:4px 11px;border-radius:var(--r-sm);font-size:10px;font-weight:700;letter-spacing:0.3px;text-transform:uppercase}
.type-chip.pi{background:var(--blue-50);color:var(--blue-600)}
.type-chip.valuation{background:var(--info-light);color:var(--info)}
.status-dot{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:var(--r-full);font-size:10px;font-weight:700;white-space:nowrap}
.status-dot::before{content:'';width:7px;height:7px;border-radius:50%;flex-shrink:0}
.status-dot.closed{background:#F0FDF4;color:#16A34A}.status-dot.closed::before{background:#16A34A}
.status-dot.pending{background:var(--warning-light);color:#B45309}.status-dot.pending::before{background:#F59E0B}
.status-dot.in-progress{background:#EFF6FF;color:#2563EB}.status-dot.in-progress::before{background:#2563EB}
.amt-cell{font-family:'Courier New',monospace;font-weight:700;font-size:11.5px;color:var(--text);white-space:nowrap}
.result-chip{display:inline-block;font-weight:700;font-size:10.5px;padding:4px 11px;border-radius:var(--r-full);white-space:nowrap}
.result-chip.result-good{background:#F0FDF4;color:#16A34A}
.result-chip.result-bad{background:var(--danger-light);color:#DC2626}
.result-chip.result-neutral{background:var(--border-light);color:var(--text-secondary)}
.veh-cell{font-family:'Courier New',monospace;font-weight:800;font-size:13px;color:var(--plate-blue);letter-spacing:0.7px;background:var(--plate-blue-bg);border:1px solid var(--plate-blue-border);padding:4px 10px 4px 8px;border-radius:6px;display:inline-flex;align-items:center;gap:5px;line-height:1}
.veh-cell i{font-size:10px;opacity:0.65}
.contact-cell{font-family:'Courier New',monospace;font-size:10.5px;color:var(--text-secondary)}
.tat-chip{font-weight:700;font-size:10.5px;padding:3px 9px;border-radius:var(--r-full);white-space:nowrap}
.tat-chip.tat-good{background:var(--success-light);color:#16A34A}
.tat-chip.tat-warn{background:var(--warning-light);color:#B45309}
.tat-chip.tat-bad{background:var(--danger-light);color:#DC2626}
.share-btn{display:inline-flex;align-items:center;gap:4px;background:var(--blue-50);border:1px solid var(--blue-100);border-radius:var(--r-sm);padding:4px 8px;font-size:10px;font-weight:600;color:var(--blue-600);cursor:pointer}
.share-btn:hover{background:var(--blue-100)}
.action-cell{display:flex;align-items:center;gap:6px}
.action-icon-btn{width:26px;height:26px;border-radius:var(--r-sm);border:1px solid var(--border);background:#fff;color:var(--text-muted);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.action-icon-btn:hover{background:var(--blue-50);color:var(--blue-500);border-color:var(--blue-100)}

.grid-empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:40px;color:var(--text-muted)}
.grid-empty-state i{font-size:36px;color:var(--text-light)}
.grid-empty-state h4{font-size:14px;font-weight:700;color:var(--text-secondary)}
.grid-empty-state p{font-size:11.5px;max-width:280px;text-align:center;line-height:1.5}
.grid-empty-state button{margin-top:4px;background:var(--blue-500);color:#fff;border:none;border-radius:var(--r-md);padding:7px 16px;font-size:11.5px;font-weight:600;cursor:pointer}
.grid-empty-state button:hover{background:var(--blue-600)}

.table-footer{padding:8px 16px;border-top:1px solid var(--border-light);display:flex;align-items:center;gap:12px;background:var(--bg-light);flex-shrink:0;flex-wrap:wrap}
.footer-info{font-size:11px;color:var(--text-muted);flex:1}
.footer-info strong{color:var(--text);font-weight:700}
.footer-select{height:28px;border:1px solid var(--border);border-radius:var(--r-sm);background:#fff;font-size:11px;padding:0 6px;cursor:pointer}
.pagination{display:flex;gap:3px}
.page-btn{width:28px;height:28px;border:1px solid var(--border);border-radius:var(--r-sm);background:#fff;cursor:pointer;font-size:10px;color:var(--text-muted);display:flex;align-items:center;justify-content:center}
.page-btn:hover:not(:disabled){background:var(--blue-50);color:var(--blue-500);border-color:var(--blue-100)}
.page-btn:disabled{opacity:0.3;cursor:not-allowed}
.page-indicator{font-size:10.5px;color:var(--text-muted);white-space:nowrap}

.sync-bar{margin:0 20px 12px;background:var(--white);border:1px solid var(--border);border-radius:var(--r-lg);padding:8px 16px;display:flex;align-items:center;gap:10px;flex-shrink:0}
.sync-bar>i{color:var(--blue-500);font-size:13px}
.sync-label{font-size:12px;font-weight:600;color:var(--navy)}
.sm-dark .sync-label{color:var(--text)}
.sync-time{font-size:10px;color:var(--text-muted);margin-left:auto}
.sync-btn{background:var(--blue-500);color:#fff;border:none;border-radius:var(--r-md);padding:6px 14px;font-size:11px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px}
.sync-btn:hover{background:var(--blue-600)}
.sync-btn:disabled{opacity:0.6;cursor:not-allowed}

.toast-container{position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column-reverse;gap:8px;pointer-events:none}
.toast{background:var(--navy);color:#fff;padding:12px 18px;border-radius:var(--r-lg);font-size:12px;font-weight:500;box-shadow:var(--shadow-xl);display:flex;align-items:center;gap:8px;opacity:1;pointer-events:auto;max-width:400px}
.toast.success i{color:var(--success)}
.toast.error i{color:var(--danger)}
.toast.info i{color:var(--blue-400)}
.toast.warning i{color:var(--warning)}

.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:3000;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(2px)}
.modal{background:var(--white);border-radius:var(--r-xl);box-shadow:var(--shadow-xl);width:90%;max-width:440px;overflow:hidden;max-height:88vh;display:flex;flex-direction:column}
.modal.modal-lg{max-width:660px}
.modal-header{padding:16px 20px;border-bottom:1px solid var(--border-light);display:flex;align-items:center;justify-content:space-between;background:var(--bg-light);flex-shrink:0}
.modal-header h3{font-size:15px;font-weight:700;color:var(--navy);display:flex;align-items:center;gap:8px}
.sm-dark .modal-header h3{color:var(--text)}
.modal-header h3 i{color:var(--blue-500)}
.modal-close{width:30px;height:30px;border-radius:50%;border:none;background:none;cursor:pointer;font-size:16px;color:var(--text-muted);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.modal-close:hover{background:var(--border-light);color:var(--text)}
.modal-body{padding:20px;overflow-y:auto}
.modal-footer{padding:12px 20px;border-top:1px solid var(--border-light);display:flex;justify-content:flex-end;gap:8px;flex-shrink:0}
.modal-footer.spread{justify-content:space-between}

.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 20px}
.detail-item{display:flex;flex-direction:column;gap:4px}
.detail-item.full{grid-column:1/-1}
.detail-label{font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:var(--text-muted)}
.detail-value{font-size:12.5px;font-weight:600;color:var(--text)}

.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}
.form-field{display:flex;flex-direction:column;gap:5px}
.form-field.full{grid-column:1/-1}
.form-field label{font-size:11px;font-weight:700;color:var(--text-secondary)}
.form-field label .req{color:var(--danger)}
.form-input,.form-select{height:34px;border:1px solid var(--border);border-radius:var(--r-md);padding:0 10px;font-size:12px;background:#fff;color:var(--text);outline:none;font-family:inherit}
.form-input:focus,.form-select:focus{border-color:var(--blue-500);box-shadow:0 0 0 3px rgba(59,130,246,0.1)}
.form-input.invalid{border-color:var(--danger);box-shadow:0 0 0 3px rgba(239,68,68,0.08)}
.form-error{font-size:10px;color:var(--danger);min-height:12px}

.share-slider-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:5000;display:none;align-items:center;justify-content:flex-end;backdrop-filter:blur(4px)}
.share-slider-overlay.open{display:flex}
.share-slider{background:var(--white);width:440px;max-width:94vw;height:100%;box-shadow:-8px 0 30px rgba(0,0,0,0.15);transform:translateX(100%);transition:transform 0.4s cubic-bezier(0.4,0,0.2,1);display:flex;flex-direction:column;overflow-y:auto;border-left:1px solid var(--border)}
.share-slider-overlay.open .share-slider{transform:translateX(0)}
.share-slider-header{padding:28px 32px 24px;border-bottom:1px solid var(--border-light);display:flex;align-items:center;justify-content:space-between;background:linear-gradient(180deg, var(--bg-light) 0%, var(--white) 100%)}
.share-slider-header h3{font-size:20px;font-weight:800;color:var(--navy);display:flex;align-items:center;gap:12px;letter-spacing:-0.5px}
.sm-dark .share-slider-header h3{color:var(--text)}
.share-slider-header h3 i{color:var(--blue-500);font-size:22px}
.share-slider-close{background:none;border:none;font-size:24px;color:var(--text-muted);cursor:pointer;padding:6px 12px;border-radius:var(--r-md);line-height:1;font-weight:300}
.share-slider-close:hover{background:var(--border-light);color:var(--text)}
.share-slider-body{padding:28px 32px;flex:1;display:flex;flex-direction:column;gap:24px}
.share-slider-body .ref-display{font-family:'Courier New',monospace;font-size:15px;font-weight:700;color:var(--blue-600);background:var(--blue-50);padding:16px 20px;border-radius:var(--r-lg);border-left:5px solid var(--blue-500);display:flex;align-items:center;gap:12px;word-break:break-all}
.share-slider-body .ref-display i{color:var(--blue-500);font-size:20px;flex-shrink:0}
.auto-qr-note{display:flex;align-items:center;gap:7px;font-size:10.5px;font-weight:600;color:var(--success);background:var(--success-light);padding:6px 12px;border-radius:var(--r-full);width:fit-content}
.share-options{display:flex;flex-direction:column;gap:10px}
.share-option{display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:var(--r-lg);border:1.5px solid var(--border);background:var(--white);cursor:pointer;text-decoration:none;color:var(--text);font-weight:600;font-size:14px}
.share-option:hover{background:var(--bg-light);border-color:var(--blue-200)}
.share-option i{font-size:24px;width:32px;text-align:center;flex-shrink:0}
.share-option span{flex:1}
.share-option .fa-whatsapp{color:#25D366}
.share-option .fa-envelope{color:#EA4335}
.share-option .fa-sms,.share-option .fa-message{color:#3B82F6}
.share-option .fa-link{color:var(--text-muted)}
.share-option .fa-qrcode{color:var(--navy)}
.sm-dark .share-option .fa-qrcode{color:var(--text)}
.share-option .badge{background:var(--blue-50);color:var(--blue-600);font-size:10px;font-weight:700;padding:3px 12px;border-radius:var(--r-full);margin-left:auto;letter-spacing:0.3px;text-transform:uppercase}
.qr-container{background:var(--bg-light);border-radius:var(--r-lg);padding:24px 20px;display:flex;flex-direction:column;align-items:center;gap:14px;border:1.5px dashed var(--border)}
.qr-container img{display:block;max-width:100%;height:auto;border-radius:var(--r-md);background:#fff;padding:12px;box-shadow:var(--shadow-sm)}
.qr-label{font-size:12.5px;color:var(--text-muted);font-weight:600;letter-spacing:0.3px;display:flex;align-items:center;gap:8px;text-align:center}
.qr-label i{color:var(--navy);font-size:16px}
.sm-dark .qr-label i{color:var(--text)}
.qr-download-btn{display:inline-flex;align-items:center;gap:6px;background:var(--white);border:1px solid var(--border);border-radius:var(--r-md);padding:7px 16px;font-size:11px;font-weight:700;color:var(--text-secondary);cursor:pointer}
.qr-download-btn:hover{background:var(--blue-50);color:var(--blue-600);border-color:var(--blue-100)}

@media (max-width:1024px){
  .nav-links .nav-link span{display:none}
  .nav-link{padding:6px 10px}
  .kpi-grid{grid-template-columns:1.3fr 1fr 1fr 1fr 1fr;gap:10px}
  .kpi-value{font-size:22px}
}
@media (max-width:768px){
  .nav-links,.clock,.org-info{display:none}
  .mobile-only{display:flex}
  .top-nav{padding:0 12px}
  .kpi-section{max-height:0;opacity:0}
  .kpi-section.mobile-open{max-height:500px;opacity:1}
  .kpi-grid{grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px}
  .kpi-card:first-child{grid-column:1/-1}
  .kpi-value{font-size:20px}
  .kpi-sub,.kpi-badge{display:none}
  .action-bar{padding:6px 12px;gap:8px;flex-wrap:wrap}
  .page-title,.credit-badge,.sep{display:none}
  .search-wrap{max-width:none;flex:1;order:1}
  .action-btns{margin-left:0;order:2;flex-wrap:wrap;width:100%}
  .action-btns .btn-primary{width:100%;justify-content:center;order:99;height:38px}
  .btn-icon,.nav-icon-btn{width:36px;height:36px}
  .page-btn{width:32px;height:32px}
  .filter-group{width:100%;order:10}
  .filter-select{flex:1;min-width:0}
  .filter-chips-bar{padding:8px 12px}
  .table-section{margin:0 10px 8px;border-radius:var(--r-lg)}
  .table-footer{padding:6px 10px;gap:8px}
  .footer-select,.page-indicator{display:none}
  .sync-bar{margin:0 10px 8px}
  .sync-time{display:none}
  .toast-container{left:12px;right:12px;bottom:12px}
  .share-slider{width:100%;max-width:100%}
  .form-grid,.detail-grid{grid-template-columns:1fr}
  .bulk-bar{flex-wrap:wrap}
  .modal{width:94%;max-height:92vh}
  .modal-footer{flex-wrap:wrap}
  .modal-footer .btn{flex:1;justify-content:center;min-width:120px}
  .qr-container{padding:18px 14px}
}
`;