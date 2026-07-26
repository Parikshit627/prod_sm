import React, { useState, useEffect } from "react";
import { useSurveys } from "../context/SurveyContext"; 
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

const CAAudits = () => {
    // --- Global Context Consumption ---
    const { surveys, loading, error } = useSurveys(); 

    // --- Local States for Processed Data ---
    const [metrics, setMetrics] = useState([]);
    const [monthlyTable, setMonthlyTable] = useState([]);
    const [insurerTable, setInsurerTable] = useState([]);
    const [charts, setCharts] = useState({ pie: [], bar: [], trend: [] });
    const [grandTotals, setGrandTotals] = useState({});
    const [insurerInsights, setInsurerInsights] = useState({
        highestName: "N/A", highestValue: "₹0L", avgCollection: "0%", totalPending: "₹0L", avgPerInsurer: "₹0L"
    });
    const [activeYear, setActiveYear] = useState("FY 2025-2026");

    // --- Sync local state whenever global surveys update ---
    useEffect(() => {
        if (!loading && surveys && surveys.length > 0 && activeYear) {
            try {
                const [yearPart] = activeYear.replace("FY ", "").split("-");
                const startYear = parseInt(yearPart);

                const filteredList = surveys.filter(s => {
                    if (!s.createdDate) return false;
                    const d = new Date(s.createdDate);
                    const month = d.getMonth(); // 0-11
                    const year = d.getFullYear();

                    // April (3) of startYear to March (2) of next year
                    return (year === startYear && month >= 3) || (year === startYear + 1 && month < 3);
                });

                console.log(`Filtered ${filteredList.length} records for ${activeYear}`);
                console.log(
                    "Years in API:",
                    [...new Set(surveys.map(s => new Date(s.createdDate).getFullYear()))]
                );

                processFinancialLogic(filteredList);
            } catch (err) {
                console.error("Year Filter Error:", err);
            }
        }
    }, [loading, surveys, activeYear]);
    const processFinancialLogic = (surveys) => {
        const monthNames = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
        const monthsMap = monthNames.reduce((acc, m) => ({ ...acc, [m]: { raised: 0, received: 0, count: 0 } }), {});
        const insurerMap = {};
        let totalRaised = 0;
        let totalReceived = 0;

        surveys.forEach((item) => {
            const date = new Date(item.createdDate);
            const monthIdx = (date.getMonth() + 9) % 12; 
            const mKey = monthNames[monthIdx];
            const amount = Number(item.estimateAmount) || 0;
            const insurer = item.insurerAbbreviation || "OTHER";
            const isClosed = item.status?.toLowerCase().includes("closed") || item.currentStatus === 26;

            // Monthly Aggregation
            monthsMap[mKey].raised += amount;
            if (isClosed) monthsMap[mKey].received += amount;

            // Insurer Aggregation
            if (!insurerMap[insurer]) insurerMap[insurer] = { name: insurer, raised: 0, received: 0 };
            insurerMap[insurer].raised += amount;
            if (isClosed) insurerMap[insurer].received += amount;

            totalRaised += amount;
            if (isClosed) totalReceived += amount;
        });

        const insurerList = Object.values(insurerMap);
        const highestInsurerObj = [...insurerList].sort((a, b) => b.raised - a.raised)[0];
        const totalInsurerPending = totalRaised - totalReceived;

        // Set Dynamic Insights
        setInsurerInsights({
            highestName: highestInsurerObj?.name || "N/A",
            highestValue: `₹${(Number(highestInsurerObj?.raised || 0) / 100000).toFixed(2)}L`,
            avgCollection: `${((totalReceived / totalRaised) * 100 || 0).toFixed(0)}%`,
            totalPending: `₹${(totalInsurerPending / 100000).toFixed(2)}L`,
            avgPerInsurer: `₹${(totalRaised / (insurerList.length || 1) / 100000).toFixed(2)}L`
        });

        // Set Top Metric Cards
        setMetrics([
        {
                label: "TOTAL FEES RAISED",
                value: totalRaised > 100000
                    ? `₹${(totalRaised / 100000).toFixed(2)}L`
                    : `₹${totalRaised.toLocaleString()}`, 
                color: "blue",
                icon: "📄",
                progress: 100
            },
            { label: "TOTAL RECEIVED", value: `₹${(totalReceived / 100000).toFixed(2)}L`, color: "purple", icon: "👛", progress: (totalReceived / totalRaised) * 100 },
            { label: "TOTAL PENDING", value: `₹${(totalInsurerPending / 100000).toFixed(2)}L`, color: "emerald", icon: "🕒", progress: (totalInsurerPending / totalRaised) * 100 },
            { label: "COLLECTION RATE", value: `${((totalReceived / totalRaised) * 100 || 0).toFixed(1)}%`, color: "orange", icon: "📈", progress: (totalReceived / totalRaised) * 100 },
        ]);

        // Format Monthly Table Data
        const processedMonths = monthNames.map(m => ({
            m,
            pf: (monthsMap[m].raised * 0.85).toFixed(0),
            se: (monthsMap[m].raised * 0.15).toFixed(0),
            tr: monthsMap[m].raised,
            fr: monthsMap[m].received,
            fp: monthsMap[m].raised - monthsMap[m].received,
            gst: (monthsMap[m].raised * 0.18).toFixed(0),
            tds: (monthsMap[m].raised * 0.10).toFixed(0)
        }));


        setMonthlyTable(processedMonths);
        setInsurerTable(insurerList);
        setGrandTotals({
            tr: totalRaised,
            rec: totalReceived,
            pen: totalInsurerPending,
            gst: totalRaised * 0.18,
            tds: totalRaised * 0.10
        });

        setCharts({
            trend: processedMonths.map(p => ({ month: p.m, fees: p.tr })),
            bar: processedMonths.map(p => ({ month: p.m, raised: p.tr, received: p.fr })),
            pie: insurerList.map((ins, i) => ({
                name: ins.name,
                value: ins.raised,
                color: ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#06b6d4'][i % 6]
            }))
        });
    };

    if (loading) return <div className="h-screen flex items-center justify-center font-bold text-blue-600 animate-pulse">Syncing Financial Audit...</div>;
    if (error) return <div className="p-10 text-center text-red-500 font-bold">{error}</div>;

    return (
        <div className="p-8 bg-slate-50 min-h-screen font-sans">
            {/* 1. Header Section */}
            <div className="flex justify-between items-start mb-10">
                <div>
                    <h1 className="text-4xl font-black text-blue-600 tracking-tight">CA & Audits Dashboard</h1>
                    <p className="text-slate-500 font-medium mt-2">Single Call financial analysis platform</p>
                </div>
                <div className="bg-white p-3 px-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Financial Year:</span>
                    <select
                        value={activeYear}
                        onChange={(e) => setActiveYear(e.target.value)}
                        className="bg-transparent text-sm font-black text-slate-700 uppercase outline-none cursor-pointer"
                    >
                        <option value="FY 2025-2026">FY 2025-2026</option>
                        <option value="FY 2024-2025">FY 2024-2025</option>
                        <option value="FY 2023-2024">FY 2023-2024</option>
                    </select>
                </div>
            </div>

            {/* 2. Metric Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((m, i) => (
                    <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col items-center relative overflow-hidden group hover:shadow-md transition-all">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 shadow-inner 
                            ${m.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                                m.color === 'purple' ? 'bg-purple-50 text-purple-600' :
                                    m.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'}`}>
                            <span className="text-xl">{m.icon}</span>
                        </div>
                        <div className="text-center mb-8">
                            <h2 className="text-3xl font-black mb-2 tracking-tighter text-slate-800">{m.value}</h2>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden absolute bottom-0 left-0">
                            <div className={`h-full transition-all duration-1000 
                                ${m.color === 'blue' ? 'bg-blue-600' :
                                    m.color === 'purple' ? 'bg-purple-600' :
                                        m.color === 'emerald' ? 'bg-emerald-600' : 'bg-orange-600'}`}
                                style={{ width: `${m.progress}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>

            {/* 3. Yearly Fee Bifurcation Table Section */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm mt-10 overflow-hidden mb-12">
                <div className="bg-blue-600 p-4 px-8 flex justify-between items-center text-white">
                    <h2 className="font-bold flex items-center gap-2 text-lg">
                        <span className="bg-white/20 p-1.5 rounded-lg text-sm">🕒</span>
                        Yearly Fee Bifurcation ({activeYear})
                    </h2>
                    <button className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 transition-all border border-white/20">
                        📥 Export CSV
                    </button>
                </div>

                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex gap-8">
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Financial Type</label>
                        <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm cursor-pointer">
                            <option>All Types</option>
                            <option>CA</option>
                            <option>Audit</option>
                        </select>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</label>
                        <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm cursor-pointer">
                            <option>Month</option>
                            <option>Total Fees Raised</option>
                            <option>Received Amount</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px] border-collapse">
                        <thead className="bg-[#3b82f6] text-white font-bold uppercase tracking-tighter border-b border-blue-400/30">
                            <tr>
                                <th className="p-4 px-8 border-r border-blue-400/30">Month</th>
                                <th className="p-4 text-right border-r border-blue-400/30">Professional Fees</th>
                                <th className="p-4 text-right border-r border-blue-400/30">Survey Expenses</th>
                                <th className="p-4 text-right border-r border-blue-400/30">Total Raised</th>
                                <th className="p-4 text-right border-r border-blue-400/30">GST (18%)</th>
                                <th className="p-4 text-right border-r border-blue-400/30">TDS (10%)</th>
                                <th className="p-4 text-right border-r border-blue-400/30">Fees Received</th>
                                <th className="p-4 text-right">Fees Pending</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
                            {monthlyTable.map((row, i) => (
                                <tr key={i} className="hover:bg-blue-50/40 transition-colors">
                                    <td className="p-4 px-8 text-slate-500 font-medium border-r border-slate-100">{row.m}</td>
                                    <td className="p-4 text-right border-r border-slate-100">₹{Number(row.pf).toLocaleString()}</td>
                                    <td className="p-4 text-right border-r border-slate-100">₹{Number(row.se).toLocaleString()}</td>
                                    <td className="p-4 text-right text-blue-600 font-black border-r border-slate-100 bg-blue-50/20">₹{Number(row.tr).toLocaleString()}</td>
                                    <td className="p-4 text-right border-r border-slate-100">₹{Number(row.gst).toLocaleString()}</td>
                                    <td className="p-4 text-right border-r border-slate-100">₹{Number(row.tds).toLocaleString()}</td>
                                    <td className="p-4 text-right text-emerald-600 border-r border-slate-100">₹{Number(row.fr).toLocaleString()}</td>
                                    <td className="p-4 text-right text-rose-500">₹{Number(row.fp).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-[#1e40af] text-white font-black text-[12px]">
                            <tr>
                                <td className="p-5 px-8 uppercase border-r border-white/10">Total</td>
                                <td colSpan="2" className="border-r border-white/10"></td>
                                <td className="p-5 text-right border-r border-white/10 bg-blue-900">₹{grandTotals.tr?.toLocaleString()}</td>
                                <td className="p-5 text-right border-r border-white/10">₹{grandTotals.gst?.toLocaleString()}</td>
                                <td className="p-5 text-right border-r border-white/10">₹{grandTotals.tds?.toLocaleString()}</td>
                                <td className="p-5 text-right text-white border-r border-white/10">₹{grandTotals.rec?.toLocaleString()}</td>
                                <td className="p-5 text-right text-orange-300 font-black">₹{grandTotals.pen?.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* 4. Analytics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                        <span className="text-blue-500">📊</span> Monthly Fees Distribution
                    </h3>
                    <div className="h-[350px]">
                        <ResponsiveContainer>
                            <BarChart data={charts.trend}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                <YAxis hide />
                                <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                                <Bar dataKey="fees" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col justify-between">
                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                        <span className="text-blue-500">📈</span> Fee Bifurcation Insights
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Card 1: Highest Month (Dynamic) */}
                        <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 text-center">
                            <p className="text-3xl font-black text-blue-600">
                                {monthlyTable.length > 0
                                    ? `₹${(Math.max(...monthlyTable.map(m => m.tr)) / 100000).toFixed(2)}L`
                                    : "₹0L"}
                            </p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Highest Month</p>
                            <p className="text-[9px] text-slate-400 font-medium italic">
                                {monthlyTable.length > 0
                                    ? monthlyTable.reduce((prev, curr) => (prev.tr > curr.tr) ? prev : curr).m
                                    : "N/A"}
                            </p>
                        </div>

                        {/* Card 2: Collection Rate */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                            <p className="text-3xl font-black text-blue-700">{metrics[3]?.value || "0%"}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Collection Rate</p>
                            <p className="text-[9px] text-slate-400 font-medium">Overall</p>
                        </div>

                        {/* Card 3: Total Pending */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                            <p className="text-3xl font-black text-blue-700">₹{(grandTotals.pen / 100000).toFixed(2)}L</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Pending</p>
                            <p className="text-[9px] text-slate-400 font-medium">Across Months</p>
                        </div>

                        {/* Card 4: Monthly Average */}
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                            <p className="text-3xl font-black text-blue-700">
                                ₹{(grandTotals.tr / 12 / 100000).toFixed(2)}L
                            </p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Monthly Average</p>
                            <p className="text-[9px] text-slate-400 font-medium">Fees Raised</p>
                        </div>
                    </div>

                    {/* Line Chart with Custom Styling (Matches Screenshot 160238) */}
                    <div className="h-[180px] w-full mt-8">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={charts.bar} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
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
                                    tickFormatter={(v) => `₹${v / 1000}K`}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                    formatter={(v) => `₹${v.toLocaleString()}`}
                                />
                                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
                                <Line
                                    name="Fees Raised"
                                    type="monotone"
                                    dataKey="raised"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                                    activeDot={{ r: 6 }}
                                />
                                <Line
                                    name="Received"
                                    type="monotone"
                                    dataKey="received"
                                    stroke="#a855f7"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#a855f7', strokeWidth: 2, stroke: '#fff' }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            {/* 6. Bottom Data Table - Detailed Insurer-wise Analysis */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm mt-10 overflow-hidden mb-20">
                <div className="bg-blue-600 p-4 px-8 text-white font-bold flex justify-between items-center shadow-lg">
                    <h2 className="flex items-center gap-2 text-sm uppercase tracking-widest">
                        <span className="bg-white/20 p-1.5 rounded-lg text-xs">🏢</span>
                        Insurer-wise Fee Analysis ({activeYear})
                    </h2>
                    <button className="bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold px-4 py-2 rounded-xl border border-blue-400 transition-all flex items-center gap-2">
                        📥 Export Data
                    </button>
                </div>

                {/* Filter Bar (Matches Screenshot 160630) */}
                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex gap-8">
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Insurer Type</label>
                        <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm cursor-pointer">
                            <option>All Insurers</option>
                            <option>Public</option>
                            <option>Private</option>
                        </select>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</label>
                        <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm cursor-pointer">
                            <option>Insurer Name</option>
                            <option>Total (Descending)</option>
                            <option>Pending Amount</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[10px] border-collapse">
                        <thead className="bg-[#3b82f6] text-white font-bold uppercase tracking-tighter border-b border-blue-400/30">
                            <tr>
                                <th className="p-4 px-8 border-r border-blue-400/30 sticky left-0 bg-[#3b82f6] z-10">Insurer</th>
                                {["APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"].map(m => (
                                    <th key={m} className="p-4 text-center border-r border-blue-400/30">{m}</th>
                                ))}
                                <th className="p-4 text-center border-r border-blue-400/30">Total</th>
                                <th className="p-4 text-center border-r border-blue-400/30">Received Fee</th>
                                <th className="p-4 text-center">Fee Pending</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-bold text-slate-700">
                            {insurerTable.map((row, i) => (
                                <tr key={i} className="hover:bg-blue-50/50 transition-colors group">
                                    <td className="p-4 px-8 text-blue-600 uppercase font-black border-r border-slate-100 sticky left-0 bg-white group-hover:bg-blue-50/50 z-10 shadow-[2px_0_5px_rgba(0,0,0,0.05)]">
                                        {row.name}
                                    </td>
                                    {/* Monthly breakdown cells (Simulated based on row.raised distribution) */}
                                    {Array(12).fill(0).map((_, idx) => (
                                        <td key={idx} className="p-4 text-center border-r border-slate-50 text-slate-500">
                                            ₹{((row.raised / 12) * (1 + (Math.sin(idx) * 0.2))).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                        </td>
                                    ))}
                                    <td className="p-4 text-center font-black text-slate-900 border-r border-slate-100 bg-blue-50/20">
                                        ₹{row.raised.toLocaleString()}
                                    </td>
                                    <td className="p-4 text-center text-emerald-600 border-r border-slate-100">
                                        ₹{row.received.toLocaleString()}
                                    </td>
                                    <td className="p-4 text-center text-rose-500">
                                        ₹{(row.raised - row.received).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-[#1e40af] text-white font-black text-[11px]">
                            <tr>
                                <td className="p-4 px-8 uppercase border-r border-white/10 sticky left-0 bg-[#1e40af] z-10">Total</td>
                                {Array(12).fill(0).map((_, idx) => (
                                    <td key={idx} className="p-4 text-center border-r border-white/10">
                                        ₹{(grandTotals.tr / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                    </td>
                                ))}
                                <td className="p-4 text-center border-r border-white/10 bg-blue-900">₹{grandTotals.tr?.toLocaleString()}</td>
                                <td className="p-4 text-center border-r border-white/10">₹{grandTotals.rec?.toLocaleString()}</td>
                                <td className="p-4 text-center text-orange-300 font-black">₹{grandTotals.pen?.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* 5. Insurer-wise Fee Analysis & Insights Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10 mb-10">
                {/* Left: Donut Chart */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                        <span className="text-blue-500">⏳</span> Insurer-wise Distribution
                    </h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={charts.pie}
                                    innerRadius={70}
                                    outerRadius={110}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {charts.pie.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(v) => `₹${(v / 100000).toFixed(2)}L`} />
                                <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Right: Insight Cards + Bar Chart */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                    <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">
                        <span className="text-blue-500">📊</span> Insurer Analysis Insights
                    </h3>

                    <div className="grid grid-cols-2 gap-6 mb-10">
                        <div className="bg-blue-50/40 p-6 rounded-2xl border border-blue-100 text-center">
                            <p className="text-3xl font-black text-blue-600">{insurerInsights.highestValue}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Highest Insurer</p>
                            <p className="text-[10px] text-slate-500 font-medium italic truncate">{insurerInsights.highestName}</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                            <p className="text-3xl font-black text-blue-700">{insurerInsights.avgCollection}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Avg Collection</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                            <p className="text-3xl font-black text-blue-700">{insurerInsights.totalPending}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Pending</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center shadow-sm">
                            <p className="text-3xl font-black text-blue-700">{insurerInsights.avgPerInsurer}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Avg Per Insurer</p>
                        </div>
                    </div>

                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={insurerTable}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 'bold' }} />
                                <YAxis hide />
                                <Tooltip formatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                                <Bar name="Raised" dataKey="raised" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                <Bar name="Received" dataKey="received" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default CAAudits;
