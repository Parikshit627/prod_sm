import { X, Plus, Trash2, Save, RotateCcw, Info, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import type { Department } from "./config/nomenclature";
import { NOMENCLATURE_CONFIG } from "./config/nomenclature";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (config: any) => void;
  initialDepartment?: Department;
}

export function SettingsModal({
  isOpen,
  onClose,
  onSave,
  initialDepartment,
}: SettingsModalProps) {
  const [selectedDepartment, setSelectedDepartment] = useState<Department>(
    initialDepartment || "Motor",
  );
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [documentNames, setDocumentNames] = useState<string[]>([]);
  const [newPhotoName, setNewPhotoName] = useState("");
  const [newDocumentName, setNewDocumentName] = useState("");
  const [hasChanges, setHasChanges] = useState(false);

  const departments: Department[] = [
    "Motor",
    "Miscellaneous",
    "Marine-Cargo",
    "Engineering",
    "Fire",
    "Others",
  ];

  // Update department when initialDepartment prop changes
  useEffect(() => {
    console.log("initialDepartment =", initialDepartment);
    console.log("isOpen =", isOpen);

    if (initialDepartment && isOpen) {
      console.log("Setting selectedDepartment =", initialDepartment);
      setSelectedDepartment(initialDepartment);
    }
  }, [initialDepartment, isOpen]);
  // Load saved configuration from localStorage or use defaults
  useEffect(() => {
    if (isOpen) {
      loadConfiguration(selectedDepartment);
    }
  }, [isOpen, selectedDepartment]);

  const loadConfiguration = (dept: Department) => {
    const savedConfig = localStorage.getItem("nomenclature_config");
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        if (config[dept]) {
          setPhotoNames([...config[dept].photoNames]);
          setDocumentNames([...config[dept].documentNames]);
          return;
        }
      } catch (e) {
        console.error("Error loading saved config:", e);
      }
    }

    // Load defaults
    setPhotoNames([...NOMENCLATURE_CONFIG[dept].photoNames]);
    setDocumentNames([...NOMENCLATURE_CONFIG[dept].documentNames]);
  };

  const handleSave = () => {
    // Get existing configuration or create new
    const savedConfig = localStorage.getItem("nomenclature_config");
    let config: any = {};

    if (savedConfig) {
      try {
        config = JSON.parse(savedConfig);
      } catch (e) {
        console.error("Error parsing saved config:", e);
      }
    }

    // Update configuration for current department
    config[selectedDepartment] = {
      photoNames: photoNames.filter((name) => name.trim() !== ""),
      documentNames: documentNames.filter((name) => name.trim() !== ""),
    };

    // Save to localStorage
    localStorage.setItem("nomenclature_config", JSON.stringify(config));

    setHasChanges(false);

    // Notify parent component
    if (onSave) {
      onSave(config);
    }

    // Modern success notification
    const notification = document.createElement("div");
    notification.className =
      "fixed top-20 right-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 animate-slide-in z-[1001]";
    notification.innerHTML = `
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
      </svg>
      <span class="font-semibold">Settings saved for ${selectedDepartment}!</span>
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  const handleReset = () => {
    if (
      confirm(`Reset ${selectedDepartment} department to default settings?`)
    ) {
      setPhotoNames([...NOMENCLATURE_CONFIG[selectedDepartment].photoNames]);
      setDocumentNames([
        ...NOMENCLATURE_CONFIG[selectedDepartment].documentNames,
      ]);
      setHasChanges(true);
    }
  };

  const handleAddPhotoName = () => {
    if (newPhotoName.trim()) {
      setPhotoNames([...photoNames, newPhotoName.trim()]);
      setNewPhotoName("");
      setHasChanges(true);
    }
  };

  const handleRemovePhotoName = (index: number) => {
    setPhotoNames(photoNames.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const handleAddDocumentName = () => {
    if (newDocumentName.trim()) {
      setDocumentNames([...documentNames, newDocumentName.trim()]);
      setNewDocumentName("");
      setHasChanges(true);
    }
  };

  const handleRemoveDocumentName = (index: number) => {
    setDocumentNames(documentNames.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const handlePhotoNameChange = (index: number, value: string) => {
    const updated = [...photoNames];
    updated[index] = value;
    setPhotoNames(updated);
    setHasChanges(true);
  };

  const handleDocumentNameChange = (index: number, value: string) => {
    const updated = [...documentNames];
    updated[index] = value;
    setDocumentNames(updated);
    setHasChanges(true);
  };

  const handleDepartmentSwitch = (dept: Department) => {
    if (hasChanges) {
      if (confirm("You have unsaved changes. Save before switching?")) {
        handleSave();
      }
    }
    setSelectedDepartment(dept);
    setHasChanges(false);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 print:hidden transition-opacity backdrop-blur-sm z-[999]"
        onClick={onClose}
      />

      {/* Modal - 2025 Enhanced Design */}
      <div className="fixed inset-0 flex items-center justify-center p-3 print:hidden z-[1000]">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl max-h-[95vh] flex flex-col overflow-hidden border border-slate-200 animate-modal-in">
          {/* Compact Header - Modern 2025 Design */}
          <div className="bg-gradient-to-r from-[#2c0066] via-[#3d0088] to-[#4a00b8] text-white px-5 py-3 flex items-center justify-between flex-shrink-0 border-b-2 border-purple-400/30">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm ring-2 ring-white/30">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  Department Settings
                </h2>
                <p className="text-xs text-white/75 mt-0.5">
                  Configure nomenclature master lists
                </p>
              </div>
              <Sparkles className="ml-2 w-5 h-5 text-yellow-300 animate-pulse" />
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all hover:rotate-90 duration-300 ring-2 ring-white/20"
              title="Close"
            >
              <X size={20} strokeWidth={2.5} />
            </button>
          </div>

          {/* Compact Department Tabs - Modern Pills Design */}
          <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white px-4 py-2 flex gap-1.5 overflow-x-auto flex-shrink-0 scrollbar-thin">
            {departments.map((dept) => {
              // Department-specific color configurations
              const getDepartmentColors = (
                department: string,
                isActive: boolean,
              ) => {
                const colorMap: Record<
                  string,
                  { active: string; inactive: string; hover: string }
                > = {
                  Motor: {
                    active:
                      "bg-gradient-to-r from-purple-600 via-purple-700 to-purple-600 text-white shadow-lg shadow-purple-500/50 ring-2 ring-purple-400",
                    inactive:
                      "bg-white text-purple-700 border-2 border-purple-300 hover:border-purple-500 hover:bg-purple-50",
                    hover: "hover:shadow-md hover:scale-102",
                  },
                  Miscellaneous: {
                    active:
                      "bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 text-white shadow-lg shadow-amber-500/50 ring-2 ring-amber-400",
                    inactive:
                      "bg-white text-amber-700 border-2 border-amber-300 hover:border-amber-500 hover:bg-amber-50",
                    hover: "hover:shadow-md hover:scale-102",
                  },
                  Fire: {
                    active:
                      "bg-gradient-to-r from-red-600 via-red-700 to-red-600 text-white shadow-lg shadow-red-500/50 ring-2 ring-red-400",
                    inactive:
                      "bg-white text-red-700 border-2 border-red-300 hover:border-red-500 hover:bg-red-50",
                    hover: "hover:shadow-md hover:scale-102",
                  },
                  Marine: {
                    active:
                      "bg-gradient-to-r from-blue-600 via-blue-700 to-blue-600 text-white shadow-lg shadow-blue-500/50 ring-2 ring-blue-400",
                    inactive:
                      "bg-white text-blue-700 border-2 border-blue-300 hover:border-blue-500 hover:bg-blue-50",
                    hover: "hover:shadow-md hover:scale-102",
                  },
                  Engineering: {
                    active:
                      "bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-600 text-white shadow-lg shadow-indigo-500/50 ring-2 ring-indigo-400",
                    inactive:
                      "bg-white text-indigo-700 border-2 border-indigo-300 hover:border-indigo-500 hover:bg-indigo-50",
                    hover: "hover:shadow-md hover:scale-102",
                  },
                  Health: {
                    active:
                      "bg-gradient-to-r from-pink-600 via-pink-700 to-pink-600 text-white shadow-lg shadow-pink-500/50 ring-2 ring-pink-400",
                    inactive:
                      "bg-white text-pink-700 border-2 border-pink-300 hover:border-pink-500 hover:bg-pink-50",
                    hover: "hover:shadow-md hover:scale-102",
                  },
                };

                const colors = colorMap[department] || colorMap["Motor"];
                return isActive
                  ? colors.active
                  : `${colors.inactive} ${colors.hover}`;
              };

              return (
                <button
                  key={dept}
                  onClick={() => handleDepartmentSwitch(dept)}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap duration-300 ${getDepartmentColors(
                    dept,
                    selectedDepartment === dept,
                  )} ${selectedDepartment === dept ? "scale-105" : ""}`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          {/* Content Area - Maximized for Visibility */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Photo Names Section - Half Width */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3.5 border border-blue-200 shadow-sm">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold text-blue-900 flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center text-white shadow-md">
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    Photo Names
                  </h3>
                  <span className="text-xs font-bold text-blue-700 bg-blue-200 px-2 py-0.5 rounded-full shadow-sm">
                    {photoNames.length}
                  </span>
                </div>

                {/* Photo Names List - Maximized Height */}
                <div className="space-y-1.5 mb-2.5 max-h-[calc(100vh-380px)] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100">
                  {photoNames.map((name, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1.5 bg-white rounded-lg p-1.5 shadow-sm border border-blue-100 hover:border-blue-300 transition-all group"
                    >
                      <input
                        type="text"
                        value={name}
                        onChange={(e) =>
                          handlePhotoNameChange(index, e.target.value)
                        }
                        className="flex-1 px-2 py-1 border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      />
                      <button
                        onClick={() => handleRemovePhotoName(index)}
                        className="w-6 h-6 bg-red-50 hover:bg-red-100 text-red-600 rounded-md flex items-center justify-center transition-all opacity-70 group-hover:opacity-100 hover:scale-110"
                        title="Remove"
                      >
                        <Trash2 size={12} strokeWidth={2.5} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Photo Name - Compact */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newPhotoName}
                    onChange={(e) => setNewPhotoName(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && handleAddPhotoName()
                    }
                    placeholder="Add new..."
                    className="flex-1 px-2 py-1.5 border border-blue-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                  <button
                    onClick={handleAddPhotoName}
                    className="px-2.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 font-semibold flex items-center gap-1 transition-all shadow-md hover:shadow-lg text-xs"
                  >
                    <Plus size={14} strokeWidth={2.5} />
                    Add
                  </button>
                </div>
              </div>

              {/* Document Names Section - Half Width */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-3.5 border border-green-200 shadow-sm">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold text-green-900 flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-gradient-to-br from-green-600 to-green-700 rounded-lg flex items-center justify-center text-white shadow-md">
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    Doc Names
                  </h3>
                  <span className="text-xs font-bold text-green-700 bg-green-200 px-2 py-0.5 rounded-full shadow-sm">
                    {documentNames.length}
                  </span>
                </div>

                {/* Document Names List - Maximized Height */}
                <div className="space-y-1.5 mb-2.5 max-h-[calc(100vh-380px)] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-green-300 scrollbar-track-green-100">
                  {documentNames.map((name, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1.5 bg-white rounded-lg p-1.5 shadow-sm border border-green-100 hover:border-green-300 transition-all group"
                    >
                      <input
                        type="text"
                        value={name}
                        onChange={(e) =>
                          handleDocumentNameChange(index, e.target.value)
                        }
                        className="flex-1 px-2 py-1 border border-slate-200 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                      />
                      <button
                        onClick={() => handleRemoveDocumentName(index)}
                        className="w-6 h-6 bg-red-50 hover:bg-red-100 text-red-600 rounded-md flex items-center justify-center transition-all opacity-70 group-hover:opacity-100 hover:scale-110"
                        title="Remove"
                      >
                        <Trash2 size={12} strokeWidth={2.5} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Document Name - Compact */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newDocumentName}
                    onChange={(e) => setNewDocumentName(e.target.value)}
                    onKeyPress={(e) =>
                      e.key === "Enter" && handleAddDocumentName()
                    }
                    placeholder="Add new..."
                    className="flex-1 px-2 py-1.5 border border-green-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                  />
                  <button
                    onClick={handleAddDocumentName}
                    className="px-2.5 py-1.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 font-semibold flex items-center gap-1 transition-all shadow-md hover:shadow-lg text-xs"
                  >
                    <Plus size={14} strokeWidth={2.5} />
                    Add
                  </button>
                </div>
              </div>

              {/* AI Analysis Section - Department Specific */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-3.5 border border-purple-200 shadow-sm">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold text-purple-900 flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center text-white shadow-md">
                      <Sparkles size={14} strokeWidth={2.5} />
                    </div>
                    AI Analysis
                  </h3>
                  <span className="text-xs font-bold text-purple-700 bg-purple-200 px-2 py-0.5 rounded-full shadow-sm">
                    {selectedDepartment}
                  </span>
                </div>

                {/* Department-Specific AI Features */}
                <div className="max-h-[calc(100vh-380px)] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-purple-300 scrollbar-track-purple-100">
                  {selectedDepartment === "Motor" && (
                    <div className="space-y-2">
                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-blue-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Damage Detection
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          AI-powered vehicle damage identification and severity
                          assessment
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-green-500 to-green-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Part Recognition
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          Automatic identification of vehicle parts and
                          components
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-amber-500 to-amber-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Cost Estimation
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          ML-based repair cost prediction and estimation
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-red-500 to-red-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            VIN Decoder
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          Vehicle identification number extraction and decoding
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedDepartment === "Miscellaneous" && (
                    <div className="space-y-2">
                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-teal-500 to-teal-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Muzzle Scan
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          High-precision cattle muzzle pattern scanning
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-blue-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Muzzle Match
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          AI-powered muzzle pattern matching and verification
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-green-500 to-green-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Cattle Identification
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          Unique cattle identification and tracking system
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-red-500 to-red-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Cattle Disease Detection
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          Visual disease detection and health assessment
                        </p>
                      </div>

                      <div className="bg-white rounded-lg p-2.5 border border-purple-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-5 h-5 bg-gradient-to-br from-purple-500 to-purple-600 rounded flex items-center justify-center text-white">
                            <svg
                              className="w-3 h-3"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800">
                            Age Estimation
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 ml-7">
                          AI-based cattle age estimation from photos
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedDepartment === "Marine-Cargo" && (
                    <div className="space-y-2">
                      <div className="bg-gradient-to-r from-slate-100 to-slate-200 rounded-lg p-3 border border-slate-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles
                            size={16}
                            className="text-slate-400"
                            strokeWidth={2}
                          />
                          <p className="text-xs font-bold text-slate-600">
                            Coming Soon
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          AI analysis features for Marine-Cargo department are
                          under development.
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedDepartment === "Fire" && (
                    <div className="space-y-2">
                      <div className="bg-gradient-to-r from-slate-100 to-slate-200 rounded-lg p-3 border border-slate-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles
                            size={16}
                            className="text-slate-400"
                            strokeWidth={2}
                          />
                          <p className="text-xs font-bold text-slate-600">
                            Coming Soon
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          AI analysis features for Fire department are under
                          development.
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedDepartment === "Engineering" && (
                    <div className="space-y-2">
                      <div className="bg-gradient-to-r from-slate-100 to-slate-200 rounded-lg p-3 border border-slate-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles
                            size={16}
                            className="text-slate-400"
                            strokeWidth={2}
                          />
                          <p className="text-xs font-bold text-slate-600">
                            Coming Soon
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          AI analysis features for Engineering department are
                          under development.
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedDepartment === "Others" && (
                    <div className="space-y-2">
                      <div className="bg-gradient-to-r from-slate-100 to-slate-200 rounded-lg p-3 border border-slate-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles
                            size={16}
                            className="text-slate-400"
                            strokeWidth={2}
                          />
                          <p className="text-xs font-bold text-slate-600">
                            Coming Soon
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          AI analysis features for Others department are under
                          development.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Info Footer */}
                <div className="mt-3 bg-purple-100 rounded-lg p-2 border border-purple-200">
                  <p className="text-xs text-purple-800 leading-relaxed">
                    <span className="font-bold">AI Features:</span>{" "}
                    Department-specific analysis tools powered by machine
                    learning
                  </p>
                </div>
              </div>
            </div>

            {/* Compact Info Box - Modern 2025 Design */}
            <div className="mt-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-300 rounded-lg p-2.5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-amber-500 rounded-md flex items-center justify-center text-white flex-shrink-0">
                  <Info size={14} strokeWidth={2.5} />
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold">Category Types:</span> Spot, Ini,
                  Int, Com remain consistent across all departments. These
                  settings define dropdown lists for renaming items in the
                  gallery.
                </p>
              </div>
            </div>
          </div>

          {/* Compact Footer Actions - Modern 2025 */}
          <div className="border-t border-slate-200 bg-gradient-to-b from-white to-slate-50 px-4 py-2.5 flex items-center justify-between flex-shrink-0 shadow-inner">
            <button
              onClick={handleReset}
              className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-semibold flex items-center gap-1.5 transition-all border border-slate-300 text-sm hover:scale-105"
            >
              <RotateCcw size={16} strokeWidth={2.5} />
              Reset
            </button>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-lg font-semibold border border-slate-300 transition-all text-sm hover:scale-105"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className={`px-4 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all shadow-md hover:shadow-lg text-sm hover:scale-105 ${
                  hasChanges
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 ring-2 ring-green-400 animate-pulse"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                }`}
              >
                <Save size={16} strokeWidth={2.5} />
                {hasChanges ? "Save Changes" : "Save"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .animate-modal-in {
          animation: modal-in 0.3s ease-out;
        }
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          border-radius: 10px;
        }
        .scrollbar-thumb-blue-300::-webkit-scrollbar-thumb {
          background: #93c5fd;
        }
        .scrollbar-track-blue-100::-webkit-scrollbar-track {
          background: #dbeafe;
        }
        .scrollbar-thumb-green-300::-webkit-scrollbar-thumb {
          background: #86efac;
        }
        .scrollbar-track-green-100::-webkit-scrollbar-track {
          background: #dcfce7;
        }
        .scale-102 {
          transform: scale(1.02);
        }
      `}</style>
    </>
  );
}
