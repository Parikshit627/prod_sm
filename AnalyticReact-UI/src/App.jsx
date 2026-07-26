import { useState } from "react";
import Header from "./components/Header";
import Overview from "./pages/Overview";
import IRDAForm12 from "./pages/IRDAForm12"; 
import StaffWiseDetail from "./pages/StaffWiseDetail"; 
import SurveyWiseDetail from "./pages/SurveyWiseDetail";
import CAAudits from "./pages/CAAudits";
import MISReports from "./pages/MISReports";
import Tabs from "./components/Tabs";
// 1. Import the Provider
import { SurveyProvider } from "./context/SurveyContext";

export default function App() {
  const [activeTab, setActiveTab] = useState("Overview");

  return (
    // 2. Wrap the entire application
    <SurveyProvider>
      <div className="min-h-screen bg-gray-50 font-sans">
        <Header />
        {/* Pass state and setter to Tabs */}
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main className="p-4">
          {/* Conditional Rendering logic */}
          {activeTab === "Overview" && <Overview />}
          {activeTab === "IRDA Form-12" && <IRDAForm12 />}
          {activeTab === "Staff-wise Detail" && <StaffWiseDetail />}
          {activeTab === "Survey-wise Detail" && <SurveyWiseDetail />}
          {activeTab === "CA & Audits" && <CAAudits />}
          {activeTab === "MIS Reports" && <MISReports />}
          
          {/* Placeholder for other tabs */}
          {!["Overview", "IRDA Form-12", "Staff-wise Detail","Survey-wise Detail", "CA & Audits", "MIS Reports"].includes(activeTab) && (
            <div className="p-20 text-center text-gray-500">
              {activeTab} Content Coming Soon...
            </div>
          )}
        </main>
      </div>
    </SurveyProvider>
  );
}