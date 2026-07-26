import React, { useState, useEffect } from "react";
import { useSurveys } from "../context/SurveyContext";
import { saveAs } from "file-saver";
import { useRef } from "react";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function IRDAForm12() {
  // --- Global Context Consumption ---
  const reportRef = useRef();
  const { surveys, counts, loading, error } = useSurveys();
  // --- Local Derivative State Management ---
  const [insurerStats, setInsurerStats] = useState([]);
  const [policyholderStats, setPolicyholderStats] = useState([]);
  const [riskAssessmentStats, setRiskAssessmentStats] = useState([]);
  const [quantumData, setQuantumData] = useState([]);
  const [financials, setFinancials] = useState({ income: 0, profit: 0, expenses: 0, margin: 0 });
  const [activeFilters, setActiveFilters] = useState({
    financialYear: "FY 2025-2026",
    entityType: "Company",
    selectedCompany: "TASK Insurance Surveyors & Loss Assessors"
  });
  const latestExpiry = surveys.length > 0 ? surveys[0].policyEndDate : "10-11-2025";

  const [qualificationsAcquired, setQualificationsAcquired] = useState("No");

  const { refreshData } = useSurveys();

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setActiveFilters(prev => ({ ...prev, [name]: value }));
  };


  useEffect(() => {
    if (!loading && surveys.length > 0) {

      const [startYear] = activeFilters.financialYear
        .replace("FY ", "")
        .split("-");

      const fyStart = new Date(`${startYear}-04-01T00:00:00`);
      const fyEnd = new Date(`${parseInt(startYear) + 1}-03-31T23:59:59`);

      const filteredByYear = surveys.filter(s => {
        if (!s.createdDate) return false;

        const surveyDate = new Date(s.createdDate);
        return surveyDate >= fyStart && surveyDate <= fyEnd;
      });

      processFilteredSections(filteredByYear);
    }
  }, [loading, surveys, activeFilters]);


  const processFilteredSections = (surveys) => {
    // 1. Initialize Maps
    const insurerMap = {};
    const policyholderMap = {};
    const riskMap = {};

    const quantumMap = {
      MOTOR: { title: "Motor Insurance", icon: "🚗", items: { "0 - 10k": 0, "10k - 50k": 0, "> 50k": 0 }, total: 0 },
      CATTLE: { title: "CATTLE", icon: "📦", items: { "0 - 25k": 0, "25k - 1 Lac": 0, "> 1 Lac": 0 }, total: 0 }
    };

    let totalIncome = 0;
    let totalExpenses = 0;

    // 2. Filter raw surveys to only process requested departments
    const filteredSurveys = surveys.filter(item => {
      const dept = (item.department || "").toUpperCase();
      return dept === "MOTOR" || dept === "CATTLE";
    });

    filteredSurveys.forEach((item) => {
      const insurer = item.insurerName || "N/A";
      const insured = item.insuredName || "N/A";
      const dept = (item.department || "").toUpperCase().includes("MOTOR") ? "MOTOR" : "CATTLE";
      const amount = Number(item.estimateAmount) || 0;
      const expense = Number(item.provisionAmount) || 0;

      // Cumulative Totals for Header Stats
      totalIncome += amount;
      totalExpenses += expense;


      if (!insurerMap[insurer]) insurerMap[insurer] = { name: insurer, cattle: 0, motor: 0, total: 0 };
      if (dept === "MOTOR") insurerMap[insurer].motor++;
      else insurerMap[insurer].cattle++;
      insurerMap[insurer].total = insurerMap[insurer].motor + insurerMap[insurer].cattle;


      if (!policyholderMap[insured]) policyholderMap[insured] = { name: insured, cattle: 0, motor: 0, total: 0 };
      if (dept === "MOTOR") policyholderMap[insured].motor++;
      else policyholderMap[insured].cattle++;
      policyholderMap[insured].total = policyholderMap[insured].motor + policyholderMap[insured].cattle;


      if (!riskMap[insured]) riskMap[insured] = { name: insured, cattle: 0, motor: 0, total: 0 };
      if (dept === "MOTOR") riskMap[insured].motor += amount;
      else riskMap[insured].cattle += amount;
      riskMap[insured].total = riskMap[insured].motor + riskMap[insured].cattle;


      quantumMap[dept].total++;
      if (dept === "MOTOR") {
        if (amount < 10000) quantumMap.MOTOR.items["0 - 10k"]++;
        else if (amount <= 50000) quantumMap.MOTOR.items["10k - 50k"]++;
        else quantumMap.MOTOR.items["> 50k"]++;
      } else {
        if (amount < 25000) quantumMap.CATTLE.items["0 - 25k"]++;
        else if (amount <= 100000) quantumMap.CATTLE.items["25k - 1 Lac"]++;
        else quantumMap.CATTLE.items["> 1 Lac"]++;
      }
    });


    setInsurerStats(Object.values(insurerMap));
    setPolicyholderStats(Object.values(policyholderMap));
    setRiskAssessmentStats(Object.values(riskMap));
    setQuantumData(Object.values(quantumMap));


    const profit = totalIncome - totalExpenses;
    const margin = totalIncome > 0
      ? ((profit / totalIncome) * 100).toFixed(2)
      : 0;

    setFinancials({
      income: totalIncome, // Sum(estimateAmount)
      expenses: totalExpenses, // Sum(provisionAmount)
      profit: profit, // Income - Expenses
      margin: margin // (Profit / Income) * 100
    });
  };


  const grandTotals = insurerStats.reduce(
    (acc, curr) => ({
      cattle: acc.cattle + (curr.cattle || 0),
      motor: acc.motor + (curr.motor || 0),
      total: acc.total + (curr.total || 0),
    }),
    { cattle: 0, motor: 0, total: 0 }
  );


  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();


      const summaryData = [
        ["IRDA Form 12 - Financial Summary"],
        ["Field", "Value"],
        ["Income", financials.income],
        ["Expenses", financials.expenses],
        ["Net Profit", financials.profit],
        ["Profit Margin", `${financials.margin}%`]
      ];
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Financial Summary");


      const insurerSheet = XLSX.utils.json_to_sheet(insurerStats);
      XLSX.utils.book_append_sheet(workbook, insurerSheet, "Insurers");


      const policySheet = XLSX.utils.json_to_sheet(policyholderStats);
      XLSX.utils.book_append_sheet(workbook, policySheet, "Policyholders");


      const riskSheet = XLSX.utils.json_to_sheet(riskAssessmentStats);
      XLSX.utils.book_append_sheet(workbook, riskSheet, "Risk Assessment");

      XLSX.writeFile(workbook, `SurveyMaster_Complete_Report_${activeFilters.financialYear}.xlsx`);
    } catch (error) {
      console.error("Excel Error:", error);
      alert("Excel export failed.");
    }
  };

  const handleExportPDF = () => {
    const element = reportRef.current;
    if (!element) {
      alert("Dashboard content not ready.");
      return;
    }

    const options = {
      scale: 2,
      useCORS: true,
      backgroundColor: "#f8fafc",
      onclone: (clonedDoc) => {

        const allElements = clonedDoc.getElementsByTagName("*");
        for (let i = 0; i < allElements.length; i++) {
          const el = allElements[i];

          if (el.classList.contains('bg-white')) {
            el.style.backgroundColor = '#ffffff';
          }

          if (el.classList.contains('border-emerald-400')) {
            el.style.borderColor = '#34d399';
          }
        }


        const buttons = clonedDoc.querySelectorAll('.print\\:hidden');
        buttons.forEach(btn => btn.style.display = 'none');
      }
    };

    console.log("PDF generation started...");

    html2canvas(element, options).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`IRDA_Form12_${activeFilters.financialYear}.pdf`);
      console.log("PDF Downloaded successfully!");
    }).catch(err => {
      console.error("PDF Logic Failure:", err);
      alert("PDF failed due to CSS 'oklch' incompatibility. Try again or check console.");
    });
  };

  const handleEditRow = (row) => {
    const newName = prompt("Edit Entity Name:", row.name);
    if (newName) {
      setInsurerStats(prev => prev.map(item =>
        item.name === row.name ? { ...item, name: newName } : item
      ));
    }
  };


  const handleAddInsurer = () => {
    const name = prompt("Enter New Insurer Name:");
    if (name) {
      const newEntry = { name, motor: 0, cattle: 0, total: 0 };
      setInsurerStats(prev => [...prev, newEntry]);
    }
  };


  const handleSaveDraft = () => {
    const draftData = { insurerStats, activeFilters, financials };
    localStorage.setItem("irda_form_draft", JSON.stringify(draftData));
    alert("Draft saved successfully to local storage!");
  };

  const handleGenerateForm = () => {
    alert("Generating official IRDA Form 12 annual statement...");
  };

  const handleSubmitIRDA = () => {
    const confirmSubmit = window.confirm("Are you sure you want to submit this statement to IRDA? This action cannot be undone.");
    if (confirmSubmit) {
      alert("Form 12 successfully queued for IRDA submission!");
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="text-blue-600 font-bold text-lg animate-pulse">Synchronizing Global IRDA Data...</div>
    </div>
  );

  if (error) return <div className="p-10 text-red-500 text-center font-bold">{error}</div>;

  return (
    <div
      ref={reportRef}
      id="irda-form-content" className="p-6 bg-[#f8fafc] min-h-screen text-slate-800 font-sans"
    >



      {/* 1. Header Banner */}
      <div className="bg-[#3b82f6] rounded-xl p-8 text-white flex justify-between items-center shadow-lg mb-6 print:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <span className="bg-white text-blue-600 p-2 rounded-lg">📄</span> SURVEYMASTER
          </h1>
          <p className="text-blue-100 mt-2 text-lg">IRDA Form 12 Generator</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold uppercase tracking-widest opacity-80">Financial Year</p>
          <span className="text-2xl font-bold">{activeFilters.financialYear}</span>
        </div>
      </div>

      {/* 2. Top Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8 print:grid-cols-3">
        {[
          { label: "Total Surveys", val: insurerStats.reduce((a, b) => a + b.total, 0), color: "text-blue-600" },
          { label: "Total Income", val: `₹${(financials.income / 1000000).toFixed(2)}M`, color: "text-emerald-600" },
          { label: "Total Expenses", val: `₹${(financials.expenses / 1000000).toFixed(2)}M`, color: "text-slate-600" },
          { label: "Net Profit", val: `₹${(financials.profit / 1000000).toFixed(2)}M`, color: "text-teal-600" },
          { label: "Profit Margin", val: `${financials.margin}%`, color: "text-cyan-600" },
        ].map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-teal-400 text-center">
            <p className="text-gray-400 text-xs font-bold uppercase mb-2">{s.label}</p>
            <p className={`text-2xl font-black ${s.color}`}>{s.val || "0"}</p>
          </div>
        ))}
      </div>
      {/* --- Filter Bar Section (New) --- */}
      <section className="bg-white rounded-2xl shadow-sm border-l-4 border-emerald-400 p-6 mb-8 flex flex-wrap items-end gap-6">
        {/* Financial Year */}
        <div className="flex-1 min-w-[200px]">
          <label className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase mb-2">
            📅 Financial Year
          </label>
          <select
            name="financialYear"
            value={activeFilters.financialYear}
            onChange={(e) => setActiveFilters(prev => ({ ...prev, financialYear: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>FY 2025-2026</option>
            <option>FY 2024-2025</option>
            <option>FY 2023-2024</option>
          </select>
        </div>

        {/* Entity Type */}
        <div className="flex-1 min-w-[200px]">
          <label className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase mb-2">
            👥 Entity Type
          </label>
          <select
            name="entityType"
            value={activeFilters.entityType}
            onChange={(e) => setActiveFilters(prev => ({ ...prev, entityType: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Company">Company</option>
            <option value="Partner Surveyor">Partner Surveyor</option>
            <option value="Employee Surveyor">Employee Surveyor</option>
          </select>
        </div>

        {/* Select Company */}
        <div className="flex-[1.5] min-w-[300px]">
          <label className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase mb-2">
            🏢 Select Company
          </label>
          <select
            name="selectedCompany"
            value={activeFilters.selectedCompany}
            onChange={(e) => setActiveFilters(prev => ({ ...prev, selectedCompany: e.target.value }))}
            className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>TASK Insurance Surveyors & Loss Assessors</option>
          </select>
        </div>

        {/* Refresh Button */}
        <button
          onClick={refreshData}
          className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100 transition-all"
        >
          <span className="text-lg">🔄</span> Refresh Data
        </button>
      </section>

      {/* 3. Entity Information Section */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        <div className="bg-[#1e293b] text-white p-4 px-6 flex justify-between">
          <h2 className="font-bold flex items-center gap-2">📑 Form 12 - Annual Return Statement</h2>
          <span className="opacity-70 font-medium">{activeFilters.financialYear}</span>
        </div>

        <div className="p-6">
          {/* Blue Status Bar */}
          <div className="bg-[#e0f2fe] p-3 px-6 rounded-xl border border-blue-100 mb-8 flex justify-between items-center">
            <p className="text-[#0369a1] font-bold text-sm flex items-center gap-2">
              <span>🏢</span> Company: TASK Insurance Surveyors & Loss Assessors
            </p>
            <p className="text-[#0369a1] font-bold text-sm">
              License Expiry: 10-11-2025
            </p>
          </div>

          <div className="flex items-center gap-2 mb-6 text-emerald-500 font-bold text-sm">
            <span className="bg-emerald-50 p-1.5 rounded-full text-xs">ⓘ</span> Entity Information
          </div>

          <div className="relative border-l-4 border-emerald-400 pl-8 ml-2">
            <div className="mb-8">
              <p className="text-slate-800 font-black text-lg">TASK Insurance Surveyors & Loss Assessors</p>
              <div className="flex items-center gap-4 mt-1">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  License No: IRDA/CORPSLA-200063 | Expiry: 10-11-2025
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-slate-500">Qualifications (Past Year): <span className="text-slate-800 font-black">No</span></span>
                  <span className="bg-emerald-100 text-emerald-600 text-[10px] px-2 py-0.5 rounded-full font-black uppercase">Active</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Entity Name</label>
                <input disabled className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-600" value="TASK Insurance Surveyors & Loss Assessors" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">License Number</label>
                <input disabled className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-600" value="IRDA/CORPSLA-200063" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">License Expiry Date</label>
                <input disabled className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-600" value={latestExpiry} />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Qualifications Acquired (Past 1 Year)</label>
                <select
                  value={qualificationsAcquired}
                  onChange={(e) => setQualificationsAcquired(e.target.value)}
                  className="w-full bg-white border border-slate-200 p-3.5 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* 4. Survey Statistics Table (Dynamic) */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        <div className="p-4 bg-white border-b px-6 flex justify-between items-center">
          <h3 className="font-bold text-slate-700">📊 Survey Statistics by Insurer</h3>
          <button onClick={handleAddInsurer} className="text-blue-600 text-xs font-bold border border-blue-100 px-4 py-2 rounded-lg hover:bg-blue-50">+ Add Insurer</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
              <tr><th className="p-4 px-6">Insurers</th><th className="p-4 text-center">Motor</th><th className="p-4 text-center">Cattle</th><th className="p-4 text-center">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {insurerStats.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 px-6 font-semibold text-slate-700">{row.name}</td>
                  <td className="p-4 text-center">{row.motor}</td>
                  <td className="p-4 text-center">{row.cattle}</td>
                  <td className="p-4 text-center font-bold">{row.total}</td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handleEditRow(row)}
                      className="text-blue-500 hover:text-blue-700 text-xs font-bold px-3 py-1 border border-blue-200 rounded-lg"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              <tr className="bg-[#1e293b] text-white font-bold">
                <td className="p-4 px-6">GRAND TOTAL</td>
                <td className="p-4 text-center">{grandTotals.motor}</td>
                <td className="p-4 text-center">{grandTotals.cattle}</td>
                <td className="p-4 text-center">{grandTotals.total}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Policyholders Table */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        <div className="p-4 bg-[#e0f2fe] border-b border-blue-100 px-6">
          <h3 className="font-bold text-slate-700 text-sm">
            No. of surveys done in last financial year as surveyor appointed by policyholders : {activeFilters.financialYear}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700 font-bold text-[11px] border-b">
              <tr>
                <th className="p-4 px-6 uppercase border-r">Name of Policyholder</th>
                <th className="p-4 text-center border-r">Motor</th>
                <th className="p-4 text-center border-r">Cattle</th>
                <th className="p-4 text-center border-r">Total</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {policyholderStats.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 px-6 text-slate-600 border-r">{row.name}</td>
                  <td className="p-4 text-center border-r">{row.motor}</td>
                  <td className="p-4 text-center border-r">{row.cattle}</td>
                  <td className="p-4 text-center font-black text-slate-900 border-r">{row.total}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => handleEditRow(row)} className="text-blue-500 text-[10px] border border-blue-200 px-3 py-1 rounded-md hover:bg-blue-50 flex items-center gap-1 mx-auto">
                      📝 Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Risk Assessment Table (Monetary) */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        <div className="p-4 bg-[#e0f2fe] border-b border-blue-100 px-6">
          <h3 className="font-bold text-slate-700 text-sm">Income from other risk assessment assignments during the last financial year</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700 font-bold text-[11px] border-b">
              <tr>
                <th className="p-4 px-6 uppercase border-r">Legal Entity</th>
                <th className="p-4 text-center border-r">Motor (₹)</th>
                <th className="p-4 text-center border-r">Cattle (₹)</th>
                <th className="p-4 text-center border-r">Total (₹)</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {riskAssessmentStats.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 px-6 text-slate-600 border-r">{row.name}</td>
                  <td className="p-4 text-center border-r">₹{row.motor.toLocaleString()}</td>
                  <td className="p-4 text-center border-r">₹{row.cattle.toLocaleString()}</td>
                  <td className="p-4 text-center font-black text-slate-900 border-r">₹{row.total.toLocaleString()}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => handleEditRow(row)} className="text-blue-500 text-[10px] border border-blue-200 px-3 py-1 rounded-md hover:bg-blue-50 flex items-center gap-1 mx-auto">
                      📝 Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {/* 7. Quantum of Loss Assessed (Motor & Cattle Only) */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b px-6"><h3 className="font-bold text-slate-700">⚖️ Quantum of Loss Assessed</h3></div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {quantumData.map((cat, i) => (
            <div key={i} className="border border-slate-100 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6 border-b pb-4">
                <span className="text-2xl">{cat.icon}</span>
                <h4 className="font-bold text-slate-700 uppercase">{cat.title}</h4>
              </div>
              <div className="space-y-6">
                {Object.entries(cat.items).map(([label, val]) => (
                  <div key={label}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase">{label}</span>
                      <span className="text-sm font-black text-slate-800">{val || "0"}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-400 h-full transition-all duration-1000" style={{ width: `${(val / (cat.total || 1)) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Financial Information */}
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b px-6 flex items-center gap-2">
          <span className="text-emerald-500 text-lg">$</span>
          <h3 className="font-bold text-slate-700">Financial Information</h3>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Income from Survey Work (₹)</label>
                <input readOnly value={financials.income.toLocaleString()} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-slate-700 shadow-inner" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Net Profit (₹)</label>
                <input readOnly value={financials.profit.toLocaleString()} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-slate-700 shadow-inner" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Management Expenses (₹)</label>
              <input readOnly value={financials.expenses.toLocaleString()} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-xl font-black text-slate-700 shadow-inner" />
            </div>
          </div>

          {/* Bottom Metric Cards within Financial Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: "Total Income", val: `₹${(financials.income / 1000000).toFixed(2)}M`, color: "border-emerald-400" },
              { label: "Total Expenses", val: `₹${(financials.expenses / 1000000).toFixed(2)}M`, color: "border-emerald-400" },
              { label: "Net Profit", val: `₹${(financials.profit / 1000000).toFixed(2)}M`, color: "border-emerald-400" },
              { label: "Profit Margin", val: `${financials.margin}%`, color: "border-emerald-400" },
            ].map((card, idx) => (
              <div key={idx} className={`bg-slate-50 p-6 rounded-2xl border-l-4 ${card.color} text-center shadow-sm`}>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2">{card.label}</p>
                <p className="text-2xl font-black text-slate-800">{card.val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* 9. Actions Section */}
      <div className="flex flex-col md:flex-row justify-between items-center pb-20 pt-6 gap-6 print:hidden">
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleExportPDF}
            className="bg-white border border-slate-200 px-6 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors"
          >
            Export as PDF
          </button>
          <button
            onClick={handleExportExcel}
            className="bg-white border border-slate-200 px-6 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors"
          >
            Export as Excel
          </button>
          <button
            onClick={handlePrint}
            className="bg-white border border-slate-200 px-6 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-slate-50 transition-colors"
          >
            Print Form
          </button>
        </div>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleSaveDraft}
            className="px-8 py-3 rounded-xl font-bold text-slate-400 hover:text-slate-600 transition-colors"
          >
            Save Draft
          </button>
          <button
            onClick={handleGenerateForm}
            className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
          >
            Generate Form 12
          </button>
          <button
            onClick={handleSubmitIRDA}
            className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-600 transition-all"
          >
            Submit to IRDA
          </button>
        </div>
      </div>
    </div>
  );
}