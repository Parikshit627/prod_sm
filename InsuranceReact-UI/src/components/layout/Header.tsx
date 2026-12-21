import React, { useState, useEffect, useRef } from "react";
import {
  ClipboardList,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { ANGULAR_APP_URL } from "../../api-constants/baseUrls";
import { useAppDispatch } from "../../store/hooks";
import { setActiveTab } from "../../store/slices/uiSlice";
import { APP_CONSTANTS } from "../../constants/app-constant";

interface HeaderProps {
  currentTime: Date;
  activeMainTab: string;
  onMainTabChange: (tabName: string) => void;
}

export function Header({
  currentTime,
  activeMainTab,
  onMainTabChange,
}: HeaderProps) {
  console.log("[Header] Component rendered");

  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const activeTab = useSelector((state: RootState) => state.ui.activeTab);
  const [services, setServices] = useState<string[]>([]);

  useEffect(() => {
    const serviceData = localStorage.getItem("service")?.split(",") || [];
    setServices(serviceData);
  }, []);
  // const services = useSelector((state: RootState) => localStorage.getItem("services"));
  // Get company name from Redux
  const companyName = useSelector(
    (state: RootState) => state.companyRegistration.fullName,
  );

  console.log("[Header] Company name from Redux:", companyName);

  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    // Check localStorage or default to false (light mode)
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      return saved === "dark";
    }
    return false;
  });

  useEffect(() => {
    if (isDarkTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
    const event = new CustomEvent("themeToggle", {
      detail: { isDark: isDarkTheme },
    });
    window.dispatchEvent(event);
  }, [isDarkTheme]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const getActiveTab = () => {
    // Lock Accounts tab
    if (location.pathname.startsWith("/accounts")) {
      return "accounts";
    }
    if (location.pathname.startsWith("/misc/pi-dashboard") || location.pathname.startsWith("/pi-dashboard")) {
      return "pi";
    }

    const urlType = query.get("type");

    // ✅ Priority 1: URL
    if (urlType) {
      return urlType;
    }

    // ✅ Priority 2: Redux state (persist last tab)
    if (activeTab) {
      return activeTab;
    }

    // ✅ Final fallback
    return "dashboard";
  };
  const isAccountPage = location.pathname === "/accounts";
  const typeLabelMap: Record<string, string> = {
    marine: "Marine-Cargo",
    fire: "Fire",
    engineering: "Engineering",
    misc: "Cattle",
    pi: "PI & Valuation",
  };
  const dispatch = useAppDispatch();

  const handleNavigation = (item: any) => {
    dispatch(setActiveTab(item.id));

    if (item.type === "angular") {
      if (item.id === "dashboard") {
        window.location.href = `${ANGULAR_APP_URL}/insuretech/dashboard`;
      } else if (item.id === "motor") {
        window.location.href = `${ANGULAR_APP_URL}/insuretech/moter_dashboard`;
      }
    } else {
      if (item.id === "accounts") {
        dispatch(setActiveTab("accounts"));
        navigate("/accounts");
        return;
      }
      // if (item.id === "pi") {
      //   dispatch(setActiveTab("pi"));
      //   navigate("/pi-dashboard");
      //   return;
      // }

      navigate(`/misc/dashboard?type=${item.id}`);
    }
  };
  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  const navItems = [
    { name: "Dashboard", id: "dashboard", type: "angular" },
    { name: "Motor", id: "motor", type: "angular" },
    { name: "Engineering", id: "engineering", type: "react" },
    { name: "Fire", id: "fire", type: "react" },
    { name: "Marine-Cargo", id: "marine", type: "react" },
    { name: "Cattle", id: "misc", type: "react" },
  ];

  const handleLogout = () => {
    console.log("[Header] Logout clicked");
    localStorage.clear();
    setIsDropdownOpen(false);
    navigate("/login");
  };

  const handleProfile = () => {
    console.log("[Header] Profile clicked");
    setIsDropdownOpen(false);
    console.log("[Header] Navigating to profile page");
    navigate("/user-profile");
  };

  const handleSettings = () => {
    console.log("[Header] Settings clicked");
    setIsDropdownOpen(false);
    console.log("[Header] Navigating to settings page");
    navigate("/user-settings");
  };

  const toggleDropdown = () => {
    console.log("[Header] User icon clicked, toggling dropdown");
    setIsDropdownOpen(!isDropdownOpen);
  };

  useEffect(() => {
    const currentRef = dropdownRef.current;
    const handleClickOutside = (event: MouseEvent) => {
      if (currentRef && !currentRef.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="app-header bg-slate-900 text-white px-4 py-2 flex items-center justify-between fixed left-0 right-0 top-0 h-14 z-50 print:hidden">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="text-blue-400 w-5 h-5" />
          <span className="font-bold text-sm">SURVEYMASTER</span>
        </div>

        <nav className="flex gap-2 items-center overflow-x-auto whitespace-nowrap">
          {navItems.map((item) => (
            (
              item.id === "dashboard"
              || (services.includes(APP_CONSTANTS.featureCode.motor_dashboard) && item.id === "motor")
              || (services.includes(APP_CONSTANTS.featureCode.eng) && item.id === "engineering")
              || (services.includes(APP_CONSTANTS.featureCode.fire) && item.id === "fire")
              || (services.includes(APP_CONSTANTS.featureCode.marine) && item.id === "marine")
              || (services.includes(APP_CONSTANTS.featureCode.cattle) && item.id === "misc")
            )

            && <button
              key={item.name}
              onClick={() => handleNavigation(item)}
              className={`px-2 py-1.5 rounded text-xs font-semibold transition-colors ...
                 ${!isAccountPage && getActiveTab() === item.id
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:text-white hover:bg-slate-700"
                }`}
            >
              {item.name}
            </button>
          ))}
          <button
            onClick={() => navigate("/accounts")}
            className={`px-2 py-1.5 rounded text-xs font-semibold transition-colors ...
               ${isAccountPage
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:text-white hover:bg-slate-700"
              }`}
          >
            Accounts
          </button>
          {services.includes(APP_CONSTANTS.featureCode.pi_valuation) && (
            <button
              onClick={() => navigate("/misc/pi-dashboard")}
              className={`px-2 py-1.5 rounded text-xs font-semibold transition-colors ${getActiveTab() === "pi"
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:text-white hover:bg-slate-700'
                }`}
            >
              PI & Valuation
            </button>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="p-2 rounded hover:bg-slate-700 transition-colors"
          title="Toggle grid theme"
        >
          {isDarkTheme ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>

        <div className="text-xs text-blue-100">{companyName}</div>
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleDropdown}
            className="w-9 h-9 rounded-full bg-white text-slate-900 flex items-center justify-center font-bold text-sm hover:bg-gray-200 transition-colors cursor-pointer"
            title="User menu"
          >
            AT
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 top-12 bg-slate-800 text-white rounded-lg shadow-lg border border-slate-700 min-w-[180px] overflow-hidden z-50">
              <button
                className="w-full text-left px-4 py-3 text-sm hover:bg-slate-700 transition-colors flex items-center gap-3 border-b border-slate-700"
                onClick={handleProfile}
              >
                <User className="w-4 h-4" />
                <span>Profile</span>
              </button>
              <button
                className="w-full text-left px-4 py-3 text-sm hover:bg-slate-700 transition-colors flex items-center gap-3 border-b border-slate-700"
                onClick={handleSettings}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <button
                className="w-full text-left px-4 py-3 text-sm hover:bg-slate-700 transition-colors flex items-center gap-3 text-red-400 hover:text-red-300"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
