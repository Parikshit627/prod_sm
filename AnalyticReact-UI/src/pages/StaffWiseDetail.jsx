import React, { useState, useEffect } from "react";
import { useSurveys } from "../context/SurveyContext";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function StaffWiseDetail() {
  // --- Global Context Consumption ---
  const { surveys, loading, error } = useSurveys();

  // --- Local States for Processed Data ---
  const [staffData, setStaffData] = useState([]);
  const [monthlyStaffData, setMonthlyStaffData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [summaryStats, setSummaryStats] = useState([]);
  const [barData, setBarData] = useState([]);
  const [monthlyInsights, setMonthlyInsights] = useState({
    peakMonth: "N/A",
    peakValue: 0,
    lowestMonth: "N/A",
    lowestValue: 0,
    avg: 0,
    highestSingle: "N/A"
  });
  const [quarterlyData, setQuarterlyData] = useState([]);
  const [activeYear, setActiveYear] = useState("FY 2025-2026");

  const handleYearChange = (e) => {
    setActiveYear(e.target.value);
  };
  const [activeSubTab, setActiveSubTab] = useState("Staff Performance");

  // --- Sync local state whenever global surveys update ---
  useEffect(() => {

    if (!loading && surveys && surveys.length > 0 && activeYear) {
      try {

        const [startYear] = activeYear.replace("FY ", "").split("-");

        const fyStart = new Date(`${startYear}-04-01T00:00:00`);
        const fyEnd = new Date(`${parseInt(startYear) + 1}-03-31T23:59:59`);

        const filteredSurveys = surveys.filter(s => {
          if (!s.createdDate) return false;

          const surveyDate = new Date(s.createdDate);
          return surveyDate >= fyStart && surveyDate <= fyEnd;
        });

        processStaffData(filteredSurveys);

      } catch (err) {
        console.error("Filtering logic error:", err);
      }
    }

  }, [loading, surveys, activeYear]);

  const processStaffData = (surveys) => {
    const staffMap = {};
    const monthlyMap = {};
    const deptMap = { MOTOR: 0, FIRE: 0, CATTLE: 0, ENGG: 0, CARGO: 0, HULL: 0 };
    const monthTrends = Array(12).fill(0);
    const monthNames = ["APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"];
    const quarters = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };

    surveys.forEach((item) => {
      const name = item.surveyor || "Unknown";
      const dept = (item.department || "CATTLE").toUpperCase();
      const date = new Date(item.createdDate);

      // Financial Year adjustment (April is index 0)
      const monthIdx = (date.getMonth() + 9) % 12;

      // 1. Staff Wise Table Logic
      if (!staffMap[name]) {
        staffMap[name] = { name, fire: 0, motor: 0, cattle: 0, total: 0 };
      }
      staffMap[name].total++;
      if (dept.includes("MOTOR")) staffMap[name].motor++;
      else if (dept.includes("FIRE")) staffMap[name].fire++;
      else if (dept.includes("CATTLE")) staffMap[name].cattle++;

      // 2. Monthly Table Logic
      if (!monthlyMap[name]) {
        monthlyMap[name] = { name, apr: 0, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0, jan: 0, feb: 0, mar: 0, total: 0 };
      }
      const mKey = monthNames[monthIdx].toLowerCase();
      monthlyMap[name][mKey]++;
      monthlyMap[name].total++;

      // 3. Trends & Quarters
      if (deptMap[dept] !== undefined) deptMap[dept]++;
      monthTrends[monthIdx]++;
      if (monthIdx < 3) quarters.Q1++;
      else if (monthIdx < 6) quarters.Q2++;
      else if (monthIdx < 9) quarters.Q3++;
      else quarters.Q4++;
    });

    // Peak/Low Metrics
    const peakVal = Math.max(...monthTrends);
    const validTrends = monthTrends.filter(v => v > 0);
    const lowVal = validTrends.length > 0 ? Math.min(...validTrends) : 0;

    const sortedStaff = Object.values(staffMap).sort((a, b) => b.total - a.total);

    setMonthlyInsights({
      peakMonth: monthNames[monthTrends.indexOf(peakVal)],
      peakValue: peakVal,
      lowestMonth: monthNames[monthTrends.indexOf(lowVal)],
      lowestValue: lowVal,
      avg: (surveys.length / 12).toFixed(1),
      highestSingle: sortedStaff[0]?.name || "N/A"
    });

    setTrendData(monthNames.map((m, i) => ({ month: m, surveys: monthTrends[i] })));
    setQuarterlyData(Object.keys(quarters).map(q => ({ q, current: quarters[q], previous: Math.floor(quarters[q] * 0.8) })));

    setPieData([

      { name: 'Motor', value: deptMap.MOTOR, color: '#8b5cf6' },
      { name: 'Cattle', value: deptMap.CATTLE, color: '#06b6d4' },
    ]);

    setStaffData(sortedStaff.map(s => ({ ...s, perf: s.total > 15 ? "HIGH" : "MEDIUM" })));
    setMonthlyStaffData(Object.values(monthlyMap));

    setSummaryStats([
      { label: "Total Surveys", val: surveys.length, color: "border-blue-400" },
      { label: "Active Staff", val: sortedStaff.length, color: "border-purple-400" },
      { label: "Top Total", val: sortedStaff[0]?.total || 0, color: "border-green-400" },
      { label: "Monthly Avg", val: (surveys.length / 12).toFixed(1), color: "border-orange-400" },
    ]);

    setBarData([

      { name: 'Motor', current: deptMap.MOTOR, previous: Math.floor(deptMap.MOTOR * 0.9) },
      { name: 'Cattle', current: deptMap.CATTLE, previous: Math.floor(deptMap.CATTLE * 0.9) },
    ]);


    setSummaryStats([
      { label: "Total Surveys", val: surveys.length, color: "border-blue-400" },
      { label: "Active Staff", val: sortedStaff.length, color: "border-purple-400" },
      { label: "Top Performer", val: sortedStaff[0]?.total || 0, color: "border-green-400" },
      { label: "Monthly Avg", val: (surveys.length / 12).toFixed(1), color: "border-orange-400" },
    ]);
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-bold text-blue-600 animate-pulse">Syncing Staff Performance...</div>;
  if (error) return <div className="p-10 text-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="p-6 bg-[#f8fafc] min-h-screen">
      {/* 1. Header & Financial Year Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-blue-600 tracking-tight">SurveyMaster Analytics</h1>
          <p className="text-slate-500 font-medium text-sm">Staff Performance Dashboard & Insights</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-3 shadow-sm">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Financial Year:</label>
          <select value={activeYear} onChange={(e) => setActiveYear(e.target.value)} className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer">
            <option value="FY 2025-2026">FY 2025-2026</option>
            <option value="FY 2024-2025">FY 2024-2025</option>
            <option value="FY 2023-2024">FY 2023-2024</option>
          </select>
        </div>
      </div>

      {/* 2. Dynamic Sub-Tabs Container */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden mb-12">

        <div className="bg-[#3b82f6] p-1 flex">
          {["Staff Performance", "Survey Trends", "Department Analysis", "Reports"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`px-6 py-3 text-sm font-bold transition-all rounded-2xl ${activeSubTab === tab ? "bg-white text-blue-600 shadow-sm" : "text-white hover:bg-blue-500"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* --- Tab Content --- */}
        <div className="p-6">
          {activeSubTab === "Staff Performance" ? (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {summaryStats.map((s, i) => (
                  <div key={i} className={`bg-slate-50 p-6 rounded-2xl border-b-4 ${s.color} text-center`}>
                    <p className="text-3xl font-black text-slate-800 tracking-tighter">{s.val}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* --- 3. Department Table Section --- */}
              <div className="bg-blue-600 p-4 rounded-t-2xl flex justify-between items-center px-6 shadow-lg">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <span className="text-xl">📊</span> Department-wise Staff Performance
                </h2>
                <button className="bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-2 border border-blue-400 transition-all">
                  📥 Export Data
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-b-2xl shadow-sm overflow-hidden mb-12">
                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Surveyor Type</label>
                    <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm">
                      <option>All Types</option>
                      <option>Partner</option>
                      <option>Employee</option>
                      <option>Staff</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</label>
                    <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm">
                      <option>Name</option>
                      <option>Total Surveys (High to Low)</option>
                      <option>Performance</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#3b82f6] text-white font-bold uppercase tracking-tighter text-[11px]">
                      <tr>
                        <th className="p-4 px-6 border-r border-blue-400/30">Surveyor Type</th>
                        <th className="p-4 px-6 border-r border-blue-400/30">Surveyor</th>
                        <th className="p-4 text-center border-r border-blue-400/30">Motor</th>
                        <th className="p-4 text-center border-r border-blue-400/30">Cattle</th>
                        <th className="p-4 text-center border-r border-blue-400/30">Total</th>
                        <th className="p-4 text-center">Performance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                      {staffData.map((row, i) => (
                        <tr key={i} className="hover:bg-blue-50/50 transition-colors group">
                          <td className="p-4 px-6 border-r border-slate-100">
                            <select className="bg-transparent border border-slate-200 rounded-md px-2 py-1 text-[10px] font-bold outline-none focus:bg-white">
                              <option>Employee</option>
                              <option>Partner</option>
                              <option>Staff</option>
                            </select>
                          </td>
                          <td className="p-4 px-6 font-bold text-slate-800 border-r border-slate-100">{row.name}</td>
                          <td className="p-4 text-center border-r border-slate-100">{row.motor}</td>
                          <td className="p-4 text-center border-r border-slate-100">{row.cattle}</td>
                          <td className="p-4 text-center font-black text-blue-600 border-r border-slate-100 bg-blue-50/20">{row.total}</td>
                          <td className="p-4 text-center">
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest ${row.perf === "HIGH" ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600 shadow-sm"
                              }`}>
                              {row.perf}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-[#1e40af] text-white font-black text-sm">
                      <tr>
                        <td colSpan="2" className="p-4 px-6 text-right uppercase tracking-widest">Grand Total</td>
                        <td className="p-4 text-center">{staffData.reduce((sum, s) => sum + s.motor, 0)}</td>
                        <td className="p-4 text-center">{staffData.reduce((sum, s) => sum + s.cattle, 0)}</td>
                        <td className="p-4 text-center bg-blue-900">{staffData.reduce((sum, s) => sum + s.total, 0)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* 4. Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                <div className="bg-white rounded-3xl border shadow-sm p-8">
                  <h3 className="text-sm font-bold text-slate-700 mb-8">📑 Department Distribution</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                          {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border shadow-sm p-8">
                  <h3 className="text-sm font-bold text-slate-700 mb-8">📈 Comparison Trends</h3>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip />
                        <Legend />
                        <Bar name="Current" dataKey="current" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                        <Bar name="Previous" dataKey="previous" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>



              {/* --- 5. Monthly Surveyor Table Section --- */}
              <div className="bg-blue-600 p-4 rounded-t-2xl flex justify-between items-center px-6 shadow-lg mt-8">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <span className="text-xl">📅</span> Monthly-wise Staff Performance
                </h2>
                <div className="flex gap-2">
                  <span className="bg-blue-500 text-white text-[10px] px-3 py-1 rounded-full border border-blue-400 font-bold">
                    FY {activeYear}
                  </span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-b-2xl shadow-sm overflow-hidden mb-12">
                <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex gap-8">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Surveyor Type</label>
                    <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm cursor-pointer">
                      <option>All Types</option>
                      <option>Partner</option>
                      <option>Employee</option>
                      <option>Staff</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sort By</label>
                    <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 w-48 shadow-sm cursor-pointer">
                      <option>Name (A-Z)</option>
                      <option>Total Surveys (Descending)</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[10px] border-collapse">
                    <thead className="bg-[#3b82f6] text-white font-bold uppercase tracking-tighter">
                      <tr>
                        <th className="p-3 border-r border-blue-400/30">Type</th>
                        <th className="p-3 border-r border-blue-400/30">Surveyor</th>
                        {["APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"].map(m => (
                          <th key={m} className="p-3 text-center border-r border-blue-400/30">{m}</th>
                        ))}
                        <th className="p-3 text-center">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-bold text-slate-600">
                      {monthlyStaffData.map((r, i) => (
                        <tr key={i} className="hover:bg-blue-50/50 transition-colors">
                          <td className="p-2 border-r border-slate-100">
                            <select className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9px] font-black outline-none focus:ring-1 focus:ring-blue-500 w-24">
                              <option>Employee</option>
                              <option>Partner</option>
                              <option>Staff</option>
                            </select>
                          </td>
                          <td className="p-2 px-4 font-black text-slate-800 border-r border-slate-100 whitespace-nowrap">
                            {r.name}
                          </td>
                          <td className="text-center border-r border-slate-50">{r.apr}</td>
                          <td className="text-center border-r border-slate-50">{r.may}</td>
                          <td className="text-center border-r border-slate-50">{r.jun}</td>
                          <td className="text-center border-r border-slate-50">{r.jul}</td>
                          <td className="text-center border-r border-slate-50">{r.aug}</td>
                          <td className="text-center border-r border-slate-50">{r.sep}</td>
                          <td className="text-center border-r border-slate-50">{r.oct}</td>
                          <td className="text-center border-r border-slate-50">{r.nov}</td>
                          <td className="text-center border-r border-slate-50">{r.dec}</td>
                          <td className="text-center border-r border-slate-50">{r.jan}</td>
                          <td className="text-center border-r border-slate-50">{r.feb}</td>
                          <td className="text-center border-r border-slate-50">{r.mar}</td>
                          <td className="text-center font-black text-blue-600 bg-blue-50/40">
                            {r.total}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-[#1e40af] text-white font-black">
                      <tr>
                        <td colSpan="2" className="p-3 text-right uppercase tracking-widest text-xs">Monthly Totals</td>
                        {["apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec", "jan", "feb", "mar"].map(m => (
                          <td key={m} className="text-center border-r border-white/10">
                            {monthlyStaffData.reduce((sum, row) => sum + (row[m] || 0), 0)}
                          </td>
                        ))}
                        <td className="text-center bg-blue-900 text-sm">
                          {monthlyStaffData.reduce((sum, row) => sum + row.total, 0)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* 6. Monthly Trend & Insights Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h3 className="text-sm font-bold text-slate-700 mb-8 flex items-center gap-2">📅 Monthly Trends</h3>
                  <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                        <YAxis axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Line type="monotone" dataKey="surveys" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, fill: '#3b82f6', stroke: '#fff' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h3 className="text-sm font-bold text-slate-700 mb-6 flex items-center gap-2">📊 Monthly Performance Insights</h3>
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 text-center">
                      <p className="text-3xl font-black text-blue-600">{monthlyInsights.peakValue}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Peak Month</p>
                      <p className="text-[10px] text-slate-500 font-medium">{monthlyInsights.peakMonth}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
                      <p className="text-3xl font-black text-slate-800">{monthlyInsights.lowestValue}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lowest Month</p>
                      <p className="text-[10px] text-slate-500 font-medium">{monthlyInsights.lowestMonth}</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
                      <p className="text-3xl font-black text-slate-800">{monthlyInsights.avg}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monthly Average</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-center">
                      <p className="text-lg font-black text-slate-800 truncate px-1">{monthlyInsights.highestSingle}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Top Contributor</p>
                    </div>
                  </div>
                  <div className="h-[180px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={quarterlyData}>
                        <XAxis dataKey="q" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                        <Bar name="Current" dataKey="current" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={25} />
                        <Bar name="Previous" dataKey="previous" fill="#a855f7" radius={[4, 4, 0, 0]} barSize={25} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="p-20 text-center text-slate-400 font-bold bg-slate-50 rounded-3xl animate-pulse">
              {activeSubTab} content will be displayed here...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}