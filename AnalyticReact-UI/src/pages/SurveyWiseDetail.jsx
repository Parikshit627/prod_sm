import React, { useState, useEffect } from "react";
import { useSurveys } from "../context/SurveyContext";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';

const SurveyWiseDetail = () => {
    // --- Global Context Consumption ---
    const { surveys, counts, loading, error } = useSurveys();

    // --- Local State for Filtered/Processed Analytics ---
    const [activeFilter, setActiveFilter] = useState("Both");
    const [statusPieData, setStatusPieData] = useState([]);
    const [claimAmountData, setClaimAmountData] = useState([]);
    const [surveyorData, setSurveyorData] = useState([]);
    const [insurerTableData, setInsurerTableData] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedInsurer, setSelectedInsurer] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [dataSource, setDataSource] = useState("Demo Data");
    const [uploadedData, setUploadedData] = useState(null);
    const [activeYear, setActiveYear] = useState("FY 2025-2026");
    const [selectedInsurerFilter, setSelectedInsurerFilter] = useState("All Insurers");
    const [activeTimeShortcut, setActiveTimeShortcut] = useState("Financial Year");
    const [dateRange, setDateRange] = useState({
        start: "2025-04-01",
        end: "2026-03-31"
    });
    const [deptData, setDeptData] = useState([]);
    const [timeGrouping, setTimeGrouping] = useState("Financial Year");



    useEffect(() => {
        let activeData = [];
        if (dataSource === "Demo Data") activeData = surveys;
        else if (dataSource === "Upload JSON File") activeData = uploadedData || [];
        else if (dataSource === "API Endpoint") activeData = surveys;

        if (activeData && activeData.length > 0) {
            const filtered = activeData.filter(item => {
                if (!item.createdDate) return false;
                const date = new Date(item.createdDate);
                const start = new Date(dateRange.start);
                const end = new Date(dateRange.end);

                const matchesDate = date >= start && date <= end;
                const matchesInsurer = selectedInsurerFilter === "All Insurers" ||
                    item.insurerAbbreviation === selectedInsurerFilter ||
                    item.insurerName === selectedInsurerFilter;

                return matchesDate && matchesInsurer;
            });
            processSurveyData(filtered);
        }
    }, [surveys, uploadedData, dataSource, activeFilter, dateRange, selectedInsurerFilter, timeGrouping]);
    // --- Data Aggregation Logic ---
    const processSurveyData = (allSurveys) => {
        const statusMap = {};
        const surveyorMap = {};
        const insurerMap = {};
        const deptMap = {};
        const amountBuckets = {
            '0-10K': 0, '10K-25K': 0, '25K-50K': 0, '50K-1L': 0, '1L+': 0
        };


        const filtered = allSurveys.filter(item => {
            if (activeFilter === "Active Only") return item.currentStatus !== 26; // Assuming 26 is closed
            if (activeFilter === "Closed Only") return item.currentStatus === 26;
            return true;
        });

        const activeCount = filtered.filter(s => s.currentStatus !== 26).length;
        const closedCount = filtered.filter(s => s.currentStatus === 26).length;


        filtered.forEach(item => {
            // A. Status Distribution (Pie)
            const status = item.status || "Unknown";
            statusMap[status] = (statusMap[status] || 0) + 1;

            // B. Surveyor Distribution (Workload)
            const surveyor = item.surveyor || "N/A";
            surveyorMap[surveyor] = (surveyorMap[surveyor] || 0) + 1;


            const dept = item.department || "Other";
            deptMap[dept] = (deptMap[dept] || 0) + 1;


            // C. Insurer Data (Table)
            const insurer = item.insurerAbbreviation || item.insurerName || "N/A";
            const amt = Number(item.estimateAmount) || 0;
            if (!insurerMap[insurer]) {
                insurerMap[insurer] = { name: insurer, pending: 0, totalAmt: 0, count: 0 };
            }
            insurerMap[insurer].count++;
            insurerMap[insurer].totalAmt += amt;
            if (item.currentStatus !== 26) insurerMap[insurer].pending++;

            // D. Amount Analysis Buckets
            if (amt < 10000) amountBuckets['0-10K']++;
            else if (amt < 25000) amountBuckets['10K-25K']++;
            else if (amt < 50000) amountBuckets['25K-50K']++;
            else if (amt < 100000) amountBuckets['50K-1L']++;
            else amountBuckets['1L+']++;
        });


        setStatusPieData(Object.entries(statusMap).map(([name, value], i) => ({
            name, value, color: ['#4F46E5', '#22D3EE', '#F43F5E', '#3B82F6', '#8B5CF6'][i % 5]
        })));

        setSurveyorData(Object.entries(surveyorMap).map(([name, value]) => ({ name, value })));

        setClaimAmountData(Object.entries(amountBuckets).map(([range, count]) => ({
            range, count, color: '#4F46E5'
        })));

        setInsurerTableData(Object.values(insurerMap).map(ins => ({
            ...ins,
            avg: ins.count > 0 ? (ins.totalAmt / ins.count).toFixed(0) : 0,
            percent: ((ins.count / (filtered.length || 1)) * 100).toFixed(1) + "%"
        })));


        setTrendData([{
            name: activeYear.replace("FY ", ""),
            active: activeCount,
            closed: closedCount
        }]);
        setDeptData(Object.entries(deptMap).map(([name, value]) => ({ name, value })));

        let finalTrend = [];
        const monthNames = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

        if (timeGrouping === "Monthly") {
            finalTrend = monthNames.map(m => ({ name: m, active: 0, closed: 0 }));
            filtered.forEach(item => {
                const d = new Date(item.createdDate);
                const mName = d.toLocaleString('default', { month: 'short' });
                const idx = monthNames.indexOf(mName);
                if (idx !== -1) {
                    if (item.currentStatus === 26) finalTrend[idx].closed++;
                    else finalTrend[idx].active++;
                }
            });
        }
        else if (timeGrouping === "Quarterly") {
            const quarters = [
                { name: "Q1", months: ["Apr", "May", "Jun"] },
                { name: "Q2", months: ["Jul", "Aug", "Sep"] },
                { name: "Q3", months: ["Oct", "Dec", "Nov"] },
                { name: "Q4", months: ["Jan", "Feb", "Mar"] }
            ];
            finalTrend = quarters.map(q => {
                const active = filtered.filter(item => {
                    const m = new Date(item.createdDate).toLocaleString('default', { month: 'short' });
                    return q.months.includes(m) && item.currentStatus !== 26;
                }).length;
                const closed = filtered.filter(item => {
                    const m = new Date(item.createdDate).toLocaleString('default', { month: 'short' });
                    return q.months.includes(m) && item.currentStatus === 26;
                }).length;
                return { name: q.name, active, closed };
            });
        }
        else {
            // Financial Year (Single Point)
            finalTrend = [{
                name: activeYear,
                active: filtered.filter(i => i.currentStatus !== 26).length,
                closed: filtered.filter(i => i.currentStatus === 26).length
            }];
        }
        setTrendData(finalTrend);
    };
    const handleExportCSV = (data) => {
        const headers = ["Insurer", "Pending Claims", "Share %", "Avg Amount", "Total Amount"];
        const rows = data.map(ins => [ins.name, ins.pending, ins.percent, ins.avg, ins.totalAmt]);
        const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Insurer_Details_Report.csv");
        document.body.appendChild(link);
        link.click();
    };
    // Function to handle JSON file upload
    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target.result);
                setUploadedData(json);
                setDataSource("Upload JSON File");
            } catch (err) {
                alert("Invalid JSON file");
            }
        };
        reader.readAsText(file);
    };
    const handleTimeShortcut = (type) => {
        const end = new Date();
        let start = new Date();

        switch (type) {
            case '30 Days': start.setDate(end.getDate() - 30); break;
            case '90 Days': start.setDate(end.getDate() - 90); break;
            case '12 Months': start.setFullYear(end.getFullYear() - 1); break;
            case 'Current FY':
                start = new Date(end.getMonth() >= 3 ? end.getFullYear() : end.getFullYear() - 1, 3, 1);
                break;
            default: return;
        }
        setDateRange({
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0]
        });
        setActiveTimeShortcut(type);
    };
    const handleYearChange = (e) => {
        const year = e.target.value;
        setActiveYear(year);
        const [startYear] = year.replace("FY ", "").split("-");
        setDateRange({
            start: `${startYear}-04-01`,
            end: `${parseInt(startYear) + 1}-03-31`
        });
    };


    if (loading) return <div className="h-screen flex items-center justify-center font-bold text-indigo-600 animate-pulse text-xl">Syncing Survey Analytics...</div>;
    if (error) return <div className="p-10 text-center text-red-500 font-bold">{error}</div>;

    const metricsList = [
        { label: "TOTAL CLAIMS", value: counts.all_count, trend: "Live", color: "bg-blue-600", icon: "📄" },
        { label: "CLOSED CLAIMS", value: counts.closed_count, trend: "Success", color: "bg-cyan-500", icon: "✔️" },
        { label: "PENDING CLAIMS", value: counts.pending_count, trend: "Attention", color: "bg-rose-500", icon: "❌" },
        { label: "TODAY'S INTAKE", value: counts.today_count, trend: "New", color: "bg-indigo-500", icon: "📅" },
    ];

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">

            {/* 1. Header Banner & Filter */}
            <div className="bg-gradient-to-r from-indigo-600 to-blue-700 rounded-2xl p-6 mb-6 flex justify-between items-center shadow-lg">
                <div className="text-white">
                    <h1 className="text-2xl font-bold tracking-tight">Survey-Wise Claims Dashboard</h1>
                    <p className="text-indigo-100 text-xs mt-1 font-medium opacity-80">Comprehensive analytics for claim tracking and management</p>
                </div>
                <div className="flex bg-white/10 p-1 rounded-xl backdrop-blur-md border border-white/20">
                    {["Active Only", "Closed Only", "Both"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveFilter(tab)}
                            className={`px-5 py-2 rounded-lg text-xs font-black transition-all ${activeFilter === tab ? "bg-white text-indigo-700 shadow-xl" : "text-white hover:bg-white/10"}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>
            {/* 2. Select Data Source */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 flex justify-between items-center">
                <div className="flex flex-col gap-4">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Select Data Source</h3>
                    <div className="flex items-center gap-8">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="radio"
                                name="source"
                                checked={dataSource === "Demo Data"}
                                onChange={() => setDataSource("Demo Data")}
                                className="w-4 h-4 accent-indigo-600"
                            />
                            <span className={`text-sm font-bold ${dataSource === "Demo Data" ? "text-indigo-600" : "text-slate-600"} group-hover:text-indigo-600 transition-colors`}>
                                Demo Data
                            </span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="radio"
                                name="source"
                                checked={dataSource === "Upload JSON File"}
                                onChange={() => setDataSource("Upload JSON File")}
                                className="w-4 h-4 accent-indigo-600"
                            />
                            <span className={`text-sm font-bold ${dataSource === "Upload JSON File" ? "text-indigo-600" : "text-slate-600"} group-hover:text-indigo-600 transition-colors`}>
                                Upload JSON File
                            </span>
                        </label>

                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="radio"
                                name="source"
                                checked={dataSource === "API Endpoint"}
                                onChange={() => setDataSource("API Endpoint")}
                                className="w-4 h-4 accent-indigo-600"
                            />
                            <span className={`text-sm font-bold ${dataSource === "API Endpoint" ? "text-indigo-600" : "text-slate-600"} group-hover:text-indigo-600 transition-colors`}>
                                API Endpoint
                            </span>
                        </label>
                    </div>
                </div>
                <div className="flex-1 max-w-2xl ml-12">
                    {dataSource === "Upload JSON File" && (
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-4 duration-300">
                            <input
                                type="file"
                                accept=".json"
                                onChange={handleFileUpload}
                                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 border border-slate-200 rounded-2xl p-1"
                            />
                        </div>
                    )}

                    {dataSource === "API Endpoint" && (
                        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-300">
                            <input
                                type="text"
                                placeholder="API Endpoint URL"
                                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all">
                                Fetch Data
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Metric Cards Grid (Matches Screenshot) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                {[
                    { label: "TOTAL ACTIVE CLAIMS", value: counts.pending_count, trend: "+12.5%", color: "bg-[#4e66f1]", icon: "📄" },
                    { label: "SURVEY DONE", value: counts.closed_count, trend: "+8.2%", color: "bg-[#5ccceb]", icon: "✔️" },
                    { label: "DOCUMENT PENDING", value: surveys.filter(s => s.status?.includes("Document")).length, trend: "-5.7%", color: "bg-[#f5317f]", icon: "❌" },
                    { label: "UNDER REPAIR", value: surveys.filter(s => s.status?.includes("Repair")).length, trend: "+3.4%", color: "bg-[#4da1f1]", icon: "🔧" },
                ].map((m, i) => (
                    <div key={i} className={`${m.color} rounded-3xl p-8 text-white shadow-xl relative overflow-hidden transform hover:-translate-y-1 transition-all duration-300`}>
                        <div className="flex justify-between items-center mb-6">
                            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-md">
                                <span className="text-2xl">{m.icon}</span>
                            </div>
                            <span className="text-[10px] font-black bg-black/10 px-2 py-1 rounded-md border border-white/20">
                                📈 {m.trend}
                            </span>
                        </div>
                        <div className="text-center">
                            <h2 className="text-5xl font-black mb-2 tracking-tighter">{m.value || "0"}</h2>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-80">{m.label}</p>
                        </div>
                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                    </div>
                ))}
            </div>


            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date Range</label>
                        <div className="flex items-center gap-2">
                            <input type="date" value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 outline-none" />
                            <span className="text-slate-400 font-bold">to</span>
                            <input type="date" value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-600 outline-none" />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Financial Year</label>
                        <select value={activeYear} onChange={handleYearChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none cursor-pointer shadow-sm">
                            <option value="FY 2025-2026">FY 2025-2026</option>
                            <option value="FY 2024-2025">FY 2024-2025</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filter by Insurer</label>
                        <select value={selectedInsurerFilter} onChange={(e) => setSelectedInsurerFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none cursor-pointer shadow-sm">
                            <option>All Insurers</option>
                            {[...new Set(surveys.map(s => s.insurerAbbreviation))].map(ins => (
                                <option key={ins} value={ins}>{ins}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3">
                    {['Last 30 Days', 'Last 90 Days', 'Last 12 Months', 'Financial Year to Date', 'Current Financial Year'].map((btn) => (
                        <button
                            key={btn}
                            onClick={() => handleTimeShortcut(btn.replace('Last ', '').replace('Financial Year', 'Current FY'))}
                            className={`px-5 py-2 rounded-xl text-xs font-bold border transition-all ${activeTimeShortcut === btn ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100" : "bg-white border-slate-200 text-slate-500 hover:border-indigo-400"}`}
                        >
                            {btn}
                        </button>
                    ))}
                </div>
            </div>

            {/* 4. Charts Section  */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                            Claims Over Time
                            <span className="bg-indigo-600 text-white text-[9px] px-2 py-0.5 rounded-full uppercase tracking-tighter">
                                {activeYear.replace("FY ", "")}
                            </span>
                        </h3>
                        <div className="flex items-center bg-slate-50 p-1 rounded-xl border border-slate-100">
                            {["Financial Year", "Monthly", "Quarterly"].map(mode => (
                                <button
                                    key={mode}
                                    onClick={() => setTimeGrouping(mode)}
                                    className={`px-4 py-1.5 text-[10px] font-black rounded-lg uppercase tracking-widest transition-all ${timeGrouping === mode ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-indigo-600"
                                        }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Legend verticalAlign="bottom" align="center" iconType="circle" />
                                <Line
                                    name="Active Claims"
                                    type="monotone"
                                    dataKey="active"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: '#3b82f6' }}
                                    activeDot={{ r: 6 }}
                                />
                                <Line
                                    name="Closed Claims"
                                    type="monotone"
                                    dataKey="closed"
                                    stroke="#22d3ee"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: '#22d3ee' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="text-sm font-bold text-slate-800">Active Claims by Status</h3>
                        <button className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-lg transition-colors">
                            <span className="text-sm">📥</span>
                        </button>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusPieData}
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {statusPieData.map((entry, index) => (
                                        <Cell key={index} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend
                                    verticalAlign="bottom"
                                    iconType="square"
                                    wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 5. Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="text-sm font-bold text-slate-800">Active Claims by Department</h3>
                        <button className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-lg transition-colors">
                            <span className="text-sm">📥</span>
                        </button>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f1f5f9', opacity: 0.4 }}
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                        padding: '10px'
                                    }}
                                    itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}
                                    labelStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}
                                    formatter={(value) => [`Active Claims : ${value}`, '']}
                                />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
                                    {deptData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#4e66f1', '#5ccceb', '#f5317f'][index % 3]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="text-sm font-bold text-slate-800">Insurer-wise Pending Claims</h3>
                        <button className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-lg transition-colors">
                            <span className="text-sm">📥</span>
                        </button>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={insurerTableData.filter(i => i.pending > 0).sort((a, b) => b.pending - a.pending)}
                                layout="vertical"
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid horizontal={false} stroke="#f1f5f9" />
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, fill: '#64748b', fontWeight: 'bold' }}
                                />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="pending" radius={[0, 4, 4, 0]} barSize={20}>
                                    {insurerTableData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#ef5350', '#66bb6a', '#ab47bc', '#ffee58', '#26c6da', '#ec407a', '#9ccc65', '#5c6bc0'][index % 8]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 6. Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                {/* Claim Amount Analysis - Vertical Bar Chart (Updated per Screenshot) */}
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="text-sm font-bold text-slate-800">Claim Amount Analysis</h3>
                        <button className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-lg transition-colors">
                            <span className="text-sm">📥</span>
                        </button>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={claimAmountData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="range"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    formatter={(value) => [`Number of Claims : ${value}`, '']}
                                />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={60}>
                                    {claimAmountData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#d1d5db', '#4fc3f7', '#ec407a', '#42a5f5', '#bdbdbd'][index % 5]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative">
                    <div className="flex justify-between items-center mb-10">
                        <h3 className="text-sm font-bold text-slate-800">Claims by Surveyor</h3>
                        <button className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-lg transition-colors">
                            <span className="text-sm">📥</span>
                        </button>
                    </div>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={surveyorData}
                                    cx="40%"
                                    cy="50%"
                                    innerRadius={0}
                                    outerRadius={100}
                                    paddingAngle={0}
                                    dataKey="value"
                                    stroke="#fff"
                                    strokeWidth={2}
                                >
                                    {surveyorData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#ef5350', '#66bb6a', '#ab47bc', '#ffee58', '#26c6da', '#ec407a', '#9ccc65', '#5c6bc0'][index % 8]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Legend
                                    layout="vertical"
                                    verticalAlign="middle"
                                    align="right"
                                    iconType="square"
                                    wrapperStyle={{ fontSize: '10px', paddingLeft: '20px' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>


            {/* 7. Insurer Details Section */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm mt-8 mb-12">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-bold text-slate-800">Insurer Details</h3>
                    <div className="flex gap-4">
                        <input
                            type="text"
                            placeholder="Search insurers..."
                            className="border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 w-64"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button
                            onClick={() => handleExportCSV(insurerTableData)}
                            className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all"
                        >
                            📄 Export CSV
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-slate-400 text-[11px] font-bold uppercase tracking-widest border-b border-slate-50">
                                <th className="px-6 py-4">Insurer</th>
                                <th className="px-6 py-4 text-center">Pending Claims</th>
                                <th className="px-6 py-4 text-center">% of Active</th>
                                <th className="px-6 py-4 text-center">Avg. Amount</th>
                                <th className="px-6 py-4 text-center">Total Amount</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm font-medium">
                            {insurerTableData
                                .filter(ins => ins.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                .map((row, i) => (
                                    <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-all">
                                        <td className="px-6 py-4 text-slate-800 font-bold">{row.name}</td>
                                        <td className="px-6 py-4 text-center text-slate-600">{row.pending}</td>
                                        <td className="px-6 py-4 text-center text-slate-600">{row.percent}</td>
                                        <td className="px-6 py-4 text-center text-slate-600">₹{Number(row.avg).toLocaleString()}</td>
                                        <td className="px-6 py-4 text-center text-slate-800 font-black">₹{row.totalAmt.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => { setSelectedInsurer(row); setIsModalOpen(true); }}
                                                className="text-indigo-600 border border-indigo-200 px-4 py-1.5 rounded-lg hover:bg-indigo-50 font-bold flex items-center gap-2 mx-auto"
                                            >
                                                👁️ View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                    <div className="flex justify-center mt-8 gap-2">
                        <button className="px-3 py-1 border rounded-lg text-slate-400 hover:bg-slate-50">«</button>
                        <button className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-bold">1</button>
                        <button className="px-3 py-1 border rounded-lg text-slate-600 hover:bg-slate-50">2</button>
                        <button className="px-3 py-1 border rounded-lg text-slate-400 hover:bg-slate-50">»</button>
                    </div>
                </div>
            </div>
            {
                isModalOpen && selectedInsurer && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b flex justify-between items-center bg-slate-50">
                                <h3 className="text-xl font-bold text-slate-800">{selectedInsurer.name} Pending Claims</h3>
                                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
                            </div>
                            <div className="p-8 max-h-[70vh] overflow-y-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="text-slate-400 font-bold border-b border-slate-100 uppercase">
                                        <tr>
                                            <th className="pb-4">Claim ID</th>
                                            <th className="pb-4">Survey Date</th>
                                            <th className="pb-4">Status</th>
                                            <th className="pb-4">Department</th>
                                            <th className="pb-4">Amount (₹)</th>
                                            <th className="pb-4">Surveyor</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {surveys.filter(s => (s.insurerAbbreviation === selectedInsurer.name || s.insurerName === selectedInsurer.name) && s.currentStatus !== 26)
                                            .map((claim, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                                    <td className="py-4 font-bold text-slate-700">{claim.referenceNo}</td>
                                                    <td className="py-4 text-slate-500">{new Date(claim.createdDate).toLocaleDateString()}</td>
                                                    <td className="py-4">
                                                        <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-full font-black uppercase text-[9px]">
                                                            {claim.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 text-slate-500">{claim.department}</td>
                                                    <td className="py-4 font-black">₹{claim.estimateAmount.toLocaleString()}</td>
                                                    <td className="py-4 text-slate-500">{claim.surveyor}</td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="p-6 bg-slate-50 border-t flex justify-end gap-4">
                                <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 border border-slate-200 rounded-xl font-bold hover:bg-white transition-all">Close</button>
                                <button className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all">Export as CSV</button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default SurveyWiseDetail;