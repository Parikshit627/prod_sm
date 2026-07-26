import React, { useState, useEffect } from "react";
import { useSurveys } from "../context/SurveyContext";
import Filters from "../components/Filters";
import StatCard from "../components/StatCard";
import SurveyTable from "../components/SurveyTable";

export default function Overview() {
  const { counts, surveys, loading, error } = useSurveys();
  const [filteredSurveys, setFilteredSurveys] = useState([]);

  const [activeFilters, setActiveFilters] = useState({
    financialYear: "2025-2026",
    insurer: "All",
    department: "All",
    fromDate: "",
    toDate: ""
  });

  const handleFilterChange = (name, value) => {
    setActiveFilters(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    
    if (!surveys || !Array.isArray(surveys)) return;

    let result = [...surveys];

    if (activeFilters.insurer !== "All") {
      result = result.filter(s => {
        const insurerVal = activeFilters.insurer.toUpperCase();

        
        const matchAbbr = s.insurerAbbreviation?.toUpperCase() === insurerVal;   
        const matchFullName = s.insurerName?.toUpperCase().includes(insurerVal);
        const isNIA = insurerVal === "NIA" && s.insurerName?.toUpperCase().includes("NEW INDIA");

        return matchAbbr || matchFullName || isNIA;
      });
    }

    // 2. Filter by Department
    if (activeFilters.department !== "All") {
      result = result.filter(s => s.department === activeFilters.department);
    }

    // 3. Filter by Date Range
    if (activeFilters.fromDate && activeFilters.toDate) {
      const from = new Date(activeFilters.fromDate);
      const to = new Date(activeFilters.toDate);
      to.setHours(23, 59, 59, 999);

      result = result.filter(s => {
        if (!s.createdDate) return false;
        const d = new Date(s.createdDate);
        return d >= from && d <= to;
      });
    }

    // 4. Filter by Financial Year
    const [startYear] = activeFilters.financialYear.split("-");
    const fyStart = new Date(`${startYear}-04-01`);
    const fyEnd = new Date(`${parseInt(startYear) + 1}-03-31`);

    result = result.filter(s => {
      if (!s.createdDate) return false;
      const d = new Date(s.createdDate);
      return d >= fyStart && d <= fyEnd;
    });

    setFilteredSurveys(result);
  }, [surveys, activeFilters]);

  // Derive display counts based on current filters
  const filteredCounts = {
    all: filteredSurveys.length,
    pending: filteredSurveys.filter(s => s.currentStatus !== 26 && s.currentStatus !== 30).length,
    closed: filteredSurveys.filter(s => s.currentStatus === 26).length,
    cancelled: filteredSurveys.filter(s => s.currentStatus === 30).length,
    today: filteredSurveys.filter(s => {
      const today = new Date().toISOString().split('T')[0];
      return s.createdDate?.startsWith(today);
    }).length
  };

  if (loading) return <div className="p-8 text-center animate-pulse text-blue-600 font-bold">Synchronizing Dashboard...</div>;
  if (error) return <div className="p-8 text-center text-red-500 font-bold">{error}</div>;

  return (
    <div className="px-8 py-6 space-y-6 animate-fadeIn">
      <Filters onFilterChange={handleFilterChange} />

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <StatCard title="All" count={filteredCounts.all} color="bg-blue-600" />
        <StatCard title="Pending" count={filteredCounts.pending} color="bg-yellow-500" />
        <StatCard title="Closed" count={filteredCounts.closed} color="bg-green-600" />
        <StatCard title="Cancelled" count={filteredCounts.cancelled} color="bg-red-500" />
        <StatCard title="Today" count={filteredCounts.today} color="bg-purple-600" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100">
        <SurveyTable surveys={filteredSurveys} />
      </div>
    </div>
  );
}