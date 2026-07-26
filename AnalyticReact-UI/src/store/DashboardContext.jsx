import { createContext, useContext, useEffect, useState } from "react";
import { fetchDashboardCounts, fetchSurveyList } from "../api/dashboardApi";

const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
  const [counts, setCounts] = useState(null);
  const [surveys, setSurveys] = useState([]);
  const [filteredSurveys, setFilteredSurveys] = useState([]);

  useEffect(() => {
    async function loadData() {
      const countRes = await fetchDashboardCounts();
      const listRes = await fetchSurveyList();

      setCounts(countRes.data);
      setSurveys(listRes.data);
      setFilteredSurveys(listRes.data);
    }
    loadData();
  }, []);

  return (
    <DashboardContext.Provider
      value={{ counts, surveys, filteredSurveys, setFilteredSurveys }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => useContext(DashboardContext);
