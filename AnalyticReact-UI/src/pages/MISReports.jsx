import React, { useState, useEffect } from "react";
import { useSurveys } from "../context/SurveyContext";
import {
    ResponsiveContainer,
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
    LineChart,
    Line
} from "recharts";

const MISReports = () => {
    // --- Global Context Consumption ---
    const { surveys, counts, loading, error } = useSurveys();

    // --- State Management ---
    const [activeTab, setActiveTab] = useState("vehicle");
    const [mfrFooterTotals, setMfrFooterTotals] = useState({ est: "0", ass: "0", ratio: "0%" });

    // Dynamic Data States
    const [metrics, setMetrics] = useState([]);
    const [vehicleTable, setVehicleTable] = useState([]);
    const [manufacturerTable, setManufacturerTable] = useState([]);
    const [charts, setCharts] = useState({
        vehiclePie: [],
        vehicleBar: [],
        mfrPie: [],
        trends: [],
        yearComp: []
    });


    const [activeYear, setActiveYear] = useState("FY 2025-2026");
    const [activeMonth, setActiveMonth] = useState("All Months");
    const monthsList = ["All Months", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

    const [vehicleCategory, setVehicleCategory] = useState("All");
    const [sortBy, setSortBy] = useState("name");
    const [viewType, setViewType] = useState("table");

    const [mfrCategory, setMfrCategory] = useState("All Categories");
    const [mfrSortBy, setMfrSortBy] = useState("Manufacturer Name");
    const [mfrPerfFilter, setMfrPerfFilter] = useState("All Performance");

    const [trendPeriod, setTrendPeriod] = useState("Monthly");
    const [trendVehicleType, setTrendVehicleType] = useState("All Categories");

    const [compareYear, setCompareYear] = useState("FY 2025-2026");
    const [compareVehicleType, setCompareVehicleType] = useState("All Types");

    // --- Sync local state whenever global surveys update ---
    useEffect(() => {
        if (!loading && surveys && surveys.length > 0) {
            const [yearPart] = activeYear.replace("FY ", "").split("-");
            const startYear = parseInt(yearPart);
            const filteredList = surveys.filter(s => {
                if (!s.createdDate) return false;
                const d = new Date(s.createdDate);
                const monthName = d.toLocaleString('default', { month: 'short' });
                const month = d.getMonth();
                const year = d.getFullYear();
                const matchesYear = (year === startYear && month >= 3) || (year === startYear + 1 && month < 3);
                const matchesMonth = activeMonth === "All Months" || monthName === activeMonth;

                return matchesYear && matchesMonth;
            });

            processMISLogic(filteredList, counts);
        }
    }, [loading, surveys, counts, activeYear, activeMonth, trendPeriod, trendVehicleType]);

    const filterByFinancialYear = (data, fy) => {
        const [yearPart] = fy.replace("FY ", "").split("-");
        const startYear = parseInt(yearPart);

        return data.filter(s => {
            if (!s.createdDate) return false;
            const d = new Date(s.createdDate);
            const month = d.getMonth();
            const year = d.getFullYear();

            return (year === startYear && month >= 3) ||
                (year === startYear + 1 && month < 3);
        });
    };


    const processMISLogic = (filteredSurveys, counts) => {
        const vehicleMap = {};
        const mfrMap = {};
        const monthNames = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
        const trendsMap = monthNames.reduce((acc, m) => ({ ...acc, [m]: { est: 0, ass: 0, count: 0 } }), {});

        let totalEst = 0;
        let totalAss = 0;

        filteredSurveys.forEach((item) => {
            const type = item.vehicleType || "Cattle. Vehicle";
            const brand = item.insurerAbbreviation || item.insurerName?.split(' ')[0] || "General";
            const est = Number(item.estimateAmount) || 0;
            const ass = Number(item.provisionAmount) || 0;
            const date = new Date(item.createdDate);
            const monthIdx = (date.getMonth() + 9) % 12;
            const mKey = monthNames[monthIdx];

            const matchesTrendVehicle = trendVehicleType === "All Categories" || type === trendVehicleType;
            totalEst += est;
            totalAss += ass;

            // --- 3. Vehicle Type Aggregation ---
            if (!vehicleMap[type]) vehicleMap[type] = { name: type, estimate: 0, assessed: 0, count: 0 };
            vehicleMap[type].estimate += est;
            vehicleMap[type].assessed += ass;
            vehicleMap[type].count += 1;

            // --- 4. Manufacturer Aggregation ---
            if (!mfrMap[brand]) mfrMap[brand] = { brand, type, est: 0, ass: 0, count: 0 };
            mfrMap[brand].est += est;
            mfrMap[brand].ass += ass;
            mfrMap[brand].count += 1;

            // --- 5. Trends Aggregation  ---
            if (trendsMap[mKey] && matchesTrendVehicle) {
                trendsMap[mKey].est += est;
                trendsMap[mKey].ass += ass;
                trendsMap[mKey].count += 1;
            }
        });
        const overallRatio = (totalAss / totalEst) * 100 || 0;

        // --- 6. Formatting Tables ---
        const vehicleTableData = Object.values(vehicleMap).map(v => ({
            ...v,
            ratio: ((v.assessed / v.estimate) * 100 || 0).toFixed(1) + "%",
            width: ((v.assessed / v.estimate) * 100 || 0) + "%",
            color: (v.assessed / v.estimate) > 0.8 ? "bg-emerald-500" : "bg-orange-500"
        }));
        setVehicleTable(vehicleTableData);

        const manufacturerTableData = Object.values(mfrMap).map(m => {
            const ratioVal = (m.ass / m.est) * 100 || 0;
            return {
                ...m,
                ratio: ratioVal.toFixed(1) + "%",
                perf: ratioVal > 79 ? "HIGH" : "MEDIUM"
            };
        });
        setManufacturerTable(manufacturerTableData);

        // --- 7. Trend Data Point Grouping  ---
        let trendDataPoints = [];

        if (trendPeriod === "Monthly") {

            trendDataPoints = monthNames.map(m => ({
                month: m,
                estimate: (trendsMap[m].est / 1000000).toFixed(2),
                assessed: (trendsMap[m].ass / 1000000).toFixed(2),
                ratio: trendsMap[m].est > 0 ? Number(((trendsMap[m].ass / trendsMap[m].est) * 100).toFixed(1)) : 0
            }));
        }
        else if (trendPeriod === "Quarterly") {

            const quarters = [
                { name: "Q1 (Apr-Jun)", months: ["Apr", "May", "Jun"] },
                { name: "Q2 (Jul-Sep)", months: ["Jul", "Aug", "Sep"] },
                { name: "Q3 (Oct-Dec)", months: ["Oct", "Nov", "Dec"] },
                { name: "Q4 (Jan-Mar)", months: ["Jan", "Feb", "Mar"] }
            ];

            trendDataPoints = quarters.map(q => {
                const est = q.months.reduce((sum, m) => sum + trendsMap[m].est, 0);
                const ass = q.months.reduce((sum, m) => sum + trendsMap[m].ass, 0);
                return {
                    month: q.name,
                    estimate: (est / 1000000).toFixed(2),
                    assessed: (ass / 1000000).toFixed(2),
                    ratio: est > 0 ? Number(((ass / est) * 100).toFixed(1)) : 0
                };
            });
        }
        else if (trendPeriod === "Yearly") {

            trendDataPoints = [{
                month: activeYear,
                estimate: (totalEst / 1000000).toFixed(2),
                assessed: (totalAss / 1000000).toFixed(2),
                ratio: totalEst > 0 ? Number(((totalAss / totalEst) * 100).toFixed(1)) : 0
            }];
        }

        // --- 8. Final State Updates ---
        setMfrFooterTotals({
            est: totalEst.toLocaleString(),
            ass: totalAss.toLocaleString(),
            ratio: totalEst > 0 ? ((totalAss / totalEst) * 100).toFixed(1) + "%" : "0%"
        });

        /*  setMetrics([
             { label: "TOTAL ESTIMATE", value: `₹ ${(totalEst / 100000).toFixed(2)}L`, color: "blue", icon: "✔️", progress: 100 },
             { label: "ASSESSED AMOUNT", value: `₹ ${(totalAss / 100000).toFixed(2)}L`, color: "purple", icon: "👥", progress: (totalAss / totalEst) * 100 },
             { label: "AVG CLAIM RATIO", value: `${overallRatio.toFixed(1)}%`, color: "emerald", icon: "➕", progress: overallRatio },
             { label: "BEST PERFORMANCE", value: `${(overallRatio + 3).toFixed(1)}%`, color: "orange", icon: "🕒", progress: overallRatio + 3 },
         ]); */
        const bestVehicle = vehicleTableData.reduce((max, v) => {
            const ratio = parseFloat(v.ratio);
            return ratio > parseFloat(max.ratio || 0) ? v : max;
        }, {});

        setMetrics([
            {
                label: "TOTAL ESTIMATE",
                value: `₹ ${(totalEst / 100000).toFixed(2)}L`,
                color: "blue",
                icon: "✔️",
                progress: 100
            },
            {
                label: "ASSESSED AMOUNT",
                value: `₹ ${(totalAss / 100000).toFixed(2)}L`,
                color: "purple",
                icon: "👥",
                progress: (totalAss / totalEst) * 100
            },
            {
                label: "AVG CLAIM RATIO",
                value: `${overallRatio.toFixed(1)}%`,
                color: "emerald",
                icon: "➕",
                progress: overallRatio
            },
            {
                label: "BEST PERFORMANCE",
                value: bestVehicle?.ratio || "0%",
                color: "orange",
                icon: "🕒",
                progress: parseFloat(bestVehicle?.ratio) || 0
            },
        ]);
        const fyList = ["FY 2023-2024", "FY 2024-2025", "FY 2025-2026"];

        const yearWiseData = {};

        fyList.forEach(fy => {
            const fyData = filterByFinancialYear(surveys, fy);

            const tempMap = {};

            fyData.forEach(item => {
                const type = item.vehicleType || "Cattle. Vehicle";
                const est = Number(item.estimateAmount) || 0;
                const ass = Number(item.provisionAmount) || 0;

                if (!tempMap[type]) {
                    tempMap[type] = { estimate: 0, assessed: 0 };
                }

                tempMap[type].estimate += est;
                tempMap[type].assessed += ass;
            });

            yearWiseData[fy] = tempMap;
        });


        setCharts({
            vehiclePie: Object.values(vehicleMap).map((v, i) => ({
                name: v.name,
                value: v.estimate,
                color: ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'][i % 4]
            })),
            vehicleBar: Object.values(vehicleMap),
            mfrPie: Object.values(mfrMap).slice(0, 4).map((m, i) => ({
                name: m.brand,
                value: m.est,
                color: ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'][i % 4]
            })),
            trends: trendDataPoints,
            yearComp: Object.keys(vehicleMap).map(type => {
                const fy23 = yearWiseData["FY 2023-2024"]?.[type] || { estimate: 0, assessed: 0 };
                const fy24 = yearWiseData["FY 2024-2025"]?.[type] || { estimate: 0, assessed: 0 };
                const fy25 = yearWiseData["FY 2025-2026"]?.[type] || { estimate: 0, assessed: 0 };

                return {
                    name: type,
                    fy22: (fy23.estimate / 100000).toFixed(1),
                    fy23: (fy24.estimate / 100000).toFixed(1),
                    fy24: (fy25.estimate / 100000).toFixed(1),
                    ratio22: fy23.estimate > 0 ? ((fy23.assessed / fy23.estimate) * 100).toFixed(1) : 0,
                    ratio23: fy24.estimate > 0 ? ((fy24.assessed / fy24.estimate) * 100).toFixed(1) : 0,
                    ratio24: fy25.estimate > 0 ? ((fy25.assessed / fy25.estimate) * 100).toFixed(1) : 0
                };
            })

        });
    };

    if (loading) return <div className="h-screen flex items-center justify-center font-bold text-blue-600 animate-pulse">Synchronizing MIS Intelligence...</div>;
    if (error) return <div className="p-10 text-center text-red-500 font-bold">{error}</div>;

    const filteredVehicleData = vehicleTable
        .filter(row => vehicleCategory === "All" || row.name === vehicleCategory)
        .sort((a, b) => {
            if (sortBy === "name") return a.name.localeCompare(b.name);
            if (sortBy === "estimate") return b.estimate - a.estimate;
            if (sortBy === "assessed") return b.assessed - a.assessed;
            if (sortBy === "ratio") return parseFloat(b.ratio) - parseFloat(a.ratio);
            return 0;
        });

    const filteredMfrData = manufacturerTable
        .filter(row => {
            const matchesCat = mfrCategory === "All Categories" || row.type === mfrCategory.replace(" Manufacturers", "");
            const matchesPerf = mfrPerfFilter === "All Performance" ||
                (mfrPerfFilter === "High Only" && row.perf === "HIGH") ||
                (mfrPerfFilter === "Medium Only" && row.perf === "MEDIUM");
            return matchesCat && matchesPerf;
        })
        .sort((a, b) => {
            if (mfrSortBy === "Manufacturer Name") return a.brand.localeCompare(b.brand);
            if (mfrSortBy === "Estimate Amount") return b.est - a.est;
            if (mfrSortBy === "Assessed Amount") return b.ass - a.ass;
            if (mfrSortBy === "Claim Ratio") return parseFloat(b.ratio) - parseFloat(a.ratio);
            return 0;
        });

    const handleExportData = () => {

        let dataToExport = [];
        let headers = [];
        let fileName = `MIS_Report_${activeYear}_${activeMonth}`;

        if (activeTab === "vehicle") {
            headers = ["Vehicle Type", "Estimate Amount", "Assessed Amount", "Claim Ratio"];
            dataToExport = vehicleTable.map(v => [v.name, v.estimate, v.assessed, v.ratio]);
        } else if (activeTab === "manufacturer") {
            headers = ["Manufacturer", "Vehicle Type", "Estimate", "Assessed", "Ratio", "Performance"];
            dataToExport = manufacturerTable.map(m => [m.brand, m.type, m.est, m.ass, m.ratio, m.perf]);
        } else {
            headers = ["Reference No", "Date", "Insurer", "Vehicle Type", "Estimate", "Status"];
            dataToExport = surveys.map(s => [s.referenceNo, s.createdDate, s.insurerAbbreviation, s.vehicleType, s.estimateAmount, s.status]);
        }

        const csvContent = [
            headers.join(","),
            ...dataToExport.map(row => row.join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `${fileName.replace(/\s+/g, '_')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredYearCompData = charts.yearComp.filter(row =>
        compareVehicleType === "All Types" || row.name === compareVehicleType
    );

    return (
        <div className="p-8 bg-slate-50 min-h-screen font-sans">
            {/* --- Header with Dual Filters --- */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
                <div>
                    <h1 className="text-4xl font-black text-blue-600 tracking-tight uppercase">MIS Reports</h1>
                    <p className="text-slate-500 font-medium">Unified Performance & Trend Engine</p>
                </div>

                <div className="flex gap-4">
                    <div className="bg-white p-2 px-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Month:</span>
                        <select
                            value={activeMonth}
                            onChange={(e) => setActiveMonth(e.target.value)}
                            className="bg-transparent text-sm font-black text-slate-700 outline-none cursor-pointer"
                        >
                            {monthsList.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>

                    <div className="bg-white p-2 px-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Year:</span>
                        <select
                            value={activeYear}
                            onChange={(e) => setActiveYear(e.target.value)}
                            className="bg-transparent text-sm font-black text-slate-700 outline-none cursor-pointer"
                        >
                            <option value="FY 2025-2026">FY 2025-2026</option>
                            <option value="FY 2024-2025">FY 2024-2025</option>
                            <option value="FY 2023-2024">FY 2023-2024</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Metric Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {metrics.map((m, i) => (
                    <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative overflow-hidden">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 bg-${m.color}-50 text-${m.color}-600`}>
                            <span className="text-lg">{m.icon}</span>
                        </div>
                        <h2 className={`text-3xl font-black mb-1 text-slate-800`}>{m.value}</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
                        <div className="w-full bg-slate-100 h-1 absolute bottom-0 left-0">
                            <div className={`h-full bg-${m.color}-500 transition-all duration-1000`} style={{ width: `${m.progress}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-12">
                <div className="flex border-b border-slate-100 bg-slate-50/50">
                    {["vehicle", "manufacturer", "trend", "year"].map((t) => (
                        <button key={t} onClick={() => setActiveTab(t)} className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition-all ${activeTab === t ? "text-blue-600 border-b-2 border-blue-600 bg-white" : "text-slate-400 hover:text-slate-600"}`}>
                            {t} Analysis
                        </button>
                    ))}
                </div>

                {/* --- VEHICLE TYPE --- */}
                {activeTab === "vehicle" && (
                    <div className="animate-fadeIn p-8">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">

                            <div className="bg-blue-600 p-4 px-8 flex justify-between items-center text-white font-bold">
                                <h2 className="flex items-center gap-2"><span>📊</span> Vehicle Type Analysis ({activeYear})</h2>
                                <button onClick={handleExportData} className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 px-4 rounded-xl border border-white/20 transition-all flex items-center gap-2">
                                    📥 Export Data
                                </button>
                            </div>

                            <div className="p-6 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Category</label>
                                    <select
                                        value={vehicleCategory}
                                        onChange={(e) => setVehicleCategory(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="All">All Categories</option>
                                        <option value="Private Car">Private Car</option>
                                        <option value="Two-Wheeler">Two Wheeler</option>
                                        <option value="Commercial">Commercial</option>
                                        <option value="Cattle. Vehicle">Cattle. Vehicle</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</label>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="name">Vehicle Type</option>
                                        <option value="estimate">Estimate Amount</option>
                                        <option value="assessed">Assessed Amount</option>
                                        <option value="ratio">Claim Ratio</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">View Type</label>
                                    <select
                                        value={viewType}
                                        onChange={(e) => setViewType(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="table">Table View</option>
                                        <option value="chart">Chart View</option>
                                    </select>
                                </div>
                            </div>

                            {viewType === "table" && (
                                <div className="overflow-x-auto animate-in fade-in duration-300">
                                    <table className="w-full text-left text-[11px] border-collapse">
                                        <thead className="bg-[#3b82f6] text-white font-bold uppercase tracking-widest border-b border-blue-400/30">
                                            <tr>
                                                <th className="p-4 px-8 border-r border-blue-400/30">Vehicle Type</th>
                                                <th className="p-4 text-right border-r border-blue-400/30">Estimate (₹)</th>
                                                <th className="p-4 text-right border-r border-blue-400/30">Assessed Amount (₹)</th>
                                                <th className="p-4 text-center border-r border-blue-400/30">Claim Ratio (%)</th>
                                                <th className="p-4">Performance</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
                                            {filteredVehicleData.map((row, i) => (
                                                <tr key={i} className="hover:bg-blue-50/50 transition-colors">
                                                    <td className="p-4 px-8 text-slate-500 border-r border-slate-100">{row.name}</td>
                                                    <td className="p-4 text-right border-r border-slate-100">₹{row.estimate.toLocaleString()}</td>
                                                    <td className="p-4 text-right border-r border-slate-100 font-black">₹{row.assessed.toLocaleString()}</td>
                                                    <td className="p-4 text-center border-r border-slate-100 text-blue-600">{row.ratio}</td>
                                                    <td className="p-4 w-64">
                                                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                            <div className={`h-full ${row.color}`} style={{ width: row.width }}></div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-[#1e40af] text-white font-black text-xs">
                                            <tr>
                                                <td className="p-5 px-8 uppercase border-r border-white/10">Total</td>
                                                <td className="p-5 text-right border-r border-white/10">₹{metrics[0]?.value.replace('₹ ', '')}</td>
                                                <td className="p-5 text-right border-r border-white/10">₹{metrics[1]?.value.replace('₹ ', '')}</td>
                                                <td className="p-5 text-center border-r border-white/10">{metrics[2]?.value}</td>
                                                <td></td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>

                        {viewType === "chart" && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">📑 Vehicle Distribution</h3>
                                    <div className="h-[300px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={charts.vehiclePie} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                                                    {charts.vehiclePie.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                                                </Pie>
                                                <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">🏢 Performance Insights</h3>
                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 text-center">
                                            <p className="text-3xl font-black text-blue-600">{metrics[3]?.value}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Best Performance</p>
                                        </div>
                                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                                            <p className="text-2xl font-black text-blue-700">{metrics[0]?.value}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Highest Estimate</p>
                                        </div>
                                    </div>
                                    <div className="h-[180px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={charts.vehicleBar}>
                                                <XAxis dataKey="name" hide />
                                                <Tooltip />
                                                <Bar name="Est" dataKey="estimate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                                <Bar name="Ass" dataKey="assessed" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* --- MANUFACTURER --- */}
                {activeTab === "manufacturer" && (
                    <div className="animate-fadeIn p-8">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
                            {/* Header */}
                            <div className="bg-blue-600 p-4 px-8 flex justify-between items-center text-white font-bold">
                                <h2 className="flex items-center gap-2"><span>🏢</span> Manufacturer Analysis ({activeYear})</h2>
                                <button onClick={handleExportData} className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 px-4 rounded-xl border border-white/20 transition-all flex items-center gap-2">
                                    📥 Export Data
                                </button>
                            </div>

                            <div className="p-6 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Category</label>
                                    <select
                                        value={mfrCategory}
                                        onChange={(e) => setMfrCategory(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option>All Categories</option>
                                        <option>Car Manufacturers</option>
                                        <option>Two Wheeler Manufacturers</option>
                                        <option>Commercial Manufacturers</option>
                                        <option>Private Car</option>
                                        <option>Cattle. Vehicle</option>

                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</label>
                                    <select
                                        value={mfrSortBy}
                                        onChange={(e) => setMfrSortBy(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option>Manufacturer Name</option>
                                        <option>Estimate Amount</option>
                                        <option>Assessed Amount</option>
                                        <option>Claim Ratio</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Performance Filter</label>
                                    <select
                                        value={mfrPerfFilter}
                                        onChange={(e) => setMfrPerfFilter(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option>All Performance</option>
                                        <option>High Only</option>
                                        <option>Medium Only</option>
                                        <option>Low Only</option>
                                    </select>
                                </div>
                            </div>

                            <div className="overflow-x-auto border-x border-slate-200">
                                <table className="w-full text-left text-[11px] font-bold border-separate border-spacing-y-2 px-4 bg-slate-50/30">
                                    <thead className="bg-[#3b82f6] text-white uppercase sticky top-0">
                                        <tr>
                                            <th className="p-4 rounded-l-xl">Manufacturer</th>
                                            <th className="p-4">Vehicle Type</th>
                                            <th className="p-4 text-right">Estimate (₹)</th>
                                            <th className="p-4 text-right">Assessed (₹)</th>
                                            <th className="p-4 text-center">Ratio (%)</th>
                                            <th className="p-4 text-center rounded-r-xl">Performance</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredMfrData.map((row, i) => (
                                            <tr key={i} className="bg-white hover:bg-blue-50 transition-colors shadow-sm group animate-in fade-in duration-300">
                                                <td className="p-4 rounded-l-xl text-slate-800">{row.brand}</td>
                                                <td className="p-4 text-slate-500">{row.type}</td>
                                                <td className="p-4 text-right text-slate-700 font-black">₹{row.est.toLocaleString()}</td>
                                                <td className="p-4 text-right text-slate-700 font-black">₹{row.ass.toLocaleString()}</td>
                                                <td className="p-4 text-center text-blue-600 font-black">{row.ratio}</td>
                                                <td className="p-4 text-center rounded-r-xl">
                                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black ${row.perf === "HIGH" ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600"}`}>
                                                        {row.perf}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="bg-[#1e40af] p-5 rounded-b-2xl grid grid-cols-6 gap-4 text-white text-xs font-black uppercase">
                                <div className="text-left px-4">Total</div>
                                <div></div>
                                <div className="text-right">₹{mfrFooterTotals.est}</div>
                                <div className="text-right">₹{mfrFooterTotals.ass}</div>
                                <div className="text-center">{mfrFooterTotals.ratio}</div>
                                <div></div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- TREND ANALYSIS --- */}
                {activeTab === "trend" && (
                    <div className="animate-fadeIn p-8">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
                            {/* Header */}
                            <div className="bg-blue-600 p-4 px-8 flex justify-between items-center text-white font-bold text-lg">
                                <h2 className="flex items-center gap-2"><span>📈</span> Trend Analysis ({activeYear})</h2>
                                <button onClick={handleExportData} className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2.5 px-5 rounded-xl border border-white/20 transition-all flex items-center gap-2">
                                    📥 Export Data
                                </button>
                            </div>

                            <div className="p-6 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trend Period</label>
                                    <select
                                        value={trendPeriod}
                                        onChange={(e) => setTrendPeriod(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="Monthly">Monthly</option>
                                        <option value="Quarterly">Quarterly</option>
                                        <option value="Yearly">Yearly</option>
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Type</label>
                                    <select
                                        value={trendVehicleType}
                                        onChange={(e) => setTrendVehicleType(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="All Categories">All Categories</option>
                                        <option value="Private Car">Private Car</option>
                                        <option value="Two Wheeler">Two Wheeler</option>
                                        <option value="Commercial">Commercial</option>
                                        <option value="Cattle. Vehicle">Cattle. Vehicle</option>
                                    </select>
                                </div>
                            </div>

                            <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 bg-slate-50/30">
                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 relative group">
                                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                                        <span className="text-blue-500 text-lg">📉</span> {trendPeriod} Estimate vs Assessed
                                    </h3>
                                    <div className="h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={charts.trends}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                <XAxis
                                                    dataKey="month"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                                    tickFormatter={(v) => `₹${v}M`}
                                                />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                />
                                                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }} />
                                                <Line name="Estimate Amount" type="monotone" dataKey="estimate" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#fff', stroke: '#3b82f6', strokeWidth: 2 }} />
                                                <Line name="Assessed Amount" type="monotone" dataKey="assessed" stroke="#a855f7" strokeWidth={3} dot={{ r: 4, fill: '#fff', stroke: '#a855f7', strokeWidth: 2 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Claim Ratio Trend Chart */}
                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 relative group">
                                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                                        <span className="text-emerald-500 text-lg">📈</span> Claim Ratio Trend
                                    </h3>
                                    <div className="h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={charts.trends}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                                <XAxis
                                                    dataKey="month"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }}
                                                />
                                                <YAxis
                                                    domain={[70, 'auto']}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                                    tickFormatter={(v) => `${v}%`}
                                                />
                                                <Tooltip
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                />
                                                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '20px' }} />
                                                <Line name="Claim Ratio (%)" type="monotone" dataKey="ratio" stroke="#10b981" strokeWidth={4} dot={{ r: 5, fill: '#fff', stroke: '#10b981', strokeWidth: 2 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* --- YEAR COMPARISON --- */}
                {activeTab === "year" && (
                    <div className="animate-fadeIn p-8">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
                            {/* Header */}
                            <div className="bg-blue-600 p-4 px-8 flex justify-between items-center text-white font-bold text-lg">
                                <h2 className="flex items-center gap-2"><span>📊</span> Year Comparison ({activeYear})</h2>
                                <button
                                    onClick={handleExportData}
                                    className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2.5 px-5 rounded-xl border border-white/20 transition-all flex items-center gap-2"
                                >
                                    📥 Export Data
                                </button>
                            </div>


                            <div className="p-6 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compare With</label>
                                    <select
                                        value={compareYear}
                                        onChange={(e) => setCompareYear(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="FY 2025-2026">FY 2025-2026</option>
                                        <option value="FY 2024-2025">FY 2024-2025</option>
                                        <option value="FY 2023-2024">FY 2023-2024</option>

                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle Type</label>
                                    <select
                                        value={compareVehicleType}
                                        onChange={(e) => setCompareVehicleType(e.target.value)}
                                        className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
                                    >
                                        <option value="All Types">All Types</option>
                                        <option value="Private Car">Private Car</option>
                                        <option value="Two Wheeler">Two Wheeler</option>
                                        <option value="Commercial">Commercial</option>
                                        <option value="Cattle. Vehicle">Cattle. Vehicle</option>
                                    </select>
                                </div>
                            </div>

                            <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 bg-slate-50/30">

                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 relative group">
                                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                                        <span className="text-blue-500 text-lg">📊</span> Yearly Comparison - Estimate
                                    </h3>
                                    <div className="h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={filteredYearCompData}>
                                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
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
                                                    tickFormatter={(v) => `₹${v}L`}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#f8fafc' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                />
                                                <Legend verticalAlign="bottom" align="center" iconType="rect" />
                                                <Bar name="FY 22-23" dataKey="fy22" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                                                <Bar name="FY 23-24" dataKey="fy23" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                                                <Bar name="FY 24-25" dataKey="fy24" fill="#10b981" radius={[2, 2, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>


                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 relative group">
                                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                                        <span className="text-emerald-500 text-lg">📈</span> Yearly Comparison - Claim Ratio
                                    </h3>
                                    <div className="h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={filteredYearCompData}>
                                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                                <XAxis
                                                    dataKey="name"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }}
                                                />
                                                <YAxis
                                                    domain={[0, 100]}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                                    tickFormatter={(v) => `${v}%`}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#f8fafc' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                                />
                                                <Legend verticalAlign="bottom" align="center" iconType="rect" />
                                                <Bar name="FY 22-23" dataKey="ratio22" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                                                <Bar name="FY 23-24" dataKey="ratio23" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                                                <Bar name="FY 24-25" dataKey="ratio24" fill="#10b981" radius={[2, 2, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MISReports;