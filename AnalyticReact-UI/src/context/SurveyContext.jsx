import React, { createContext, useState, useEffect, useContext } from 'react';
import { fetchModuleRequests } from '../api/dashboardApi';

const SurveyContext = createContext();

export const SurveyProvider = ({ children }) => {
  const [data, setData] = useState({ 
    surveys: [], 
    counts: { all_count: 0, closed_count: 0, cancelled_count: 0, pending_count: 0, today_count: 0 }, 
    loading: true, 
    error: null 
  });

  const refreshData = async () => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));
      
      // CALL ONLY THE ONE NEW API AS PER TL INSTRUCTIONS
      const response = await fetchModuleRequests();
      
      // Correct extraction based on your JSON structure: data -> data -> data
      const allData = response.data?.data?.data || [];
      const totalRecords = response.data?.data?.totalRecords || allData.length;

      // Manually calculate counts for the StatCards since we removed the counts API
      const todayStr = new Date().toISOString().split('T')[0];
      
      const calculatedCounts = {
        all_count: totalRecords,
        closed_count: allData.filter(s => s.currentStatus === 26 || s.status === 'Closed').length,
        cancelled_count: allData.filter(s => s.currentStatus === 30 || s.status?.toLowerCase().includes('cancelled')).length,
        pending_count: allData.filter(s => s.currentStatus !== 26 && s.currentStatus !== 30).length,
        today_count: allData.filter(s => s.createdDate?.startsWith(todayStr)).length
      };

      setData({
        counts: calculatedCounts,
        surveys: allData,
        loading: false,
        error: null
      });
    } catch (err) {
      console.error("Single API Sync Error:", err);
      setData(prev => ({ ...prev, loading: false, error: "Failed to sync live data." }));
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  return (
    <SurveyContext.Provider value={{ ...data, refreshData }}>
      {children}
    </SurveyContext.Provider>
  );
};

export const useSurveys = () => {
  const context = useContext(SurveyContext);
  if (!context) {
    throw new Error("useSurveys must be used within a SurveyProvider");
  }
  return context;
};