import { useState } from "react";

interface StatisticsPanelProps {
  sheetCount: number;
  selectedForAI: Set<string>;
  photoItems: Array<{ id: string; name: string }>;
  totalPhotosInSheets?: number;
  totalDocumentsInSheets?: number; // NEW: Separate counter for documents
  sheets: number[];
  sheetLayouts: { [key: number]: number };
  activeTab?: "photos" | "documents"; // Track current mode
  selectedDepartment?: string; // NEW: Track selected department for AI analysis
}

export function StatisticsPanel({
  sheetCount,
  selectedForAI,
  photoItems,
  totalPhotosInSheets = 0,
  totalDocumentsInSheets = 0, // NEW: Initialize documents counter
  sheets,
  sheetLayouts,
  activeTab = "photos",
  selectedDepartment = "default", // NEW: Default department
}: StatisticsPanelProps) {
  const [activeAITab, setActiveAITab] = useState<
    "ai-analysis" | "damaged-parts" | "approximate-loss"
  >("ai-analysis");

  // Calculate sheet breakdown by type
  const getSheetStatistics = () => {
    let photoSheetCount = 0;
    let docSheetCount = 0;
    let totalPhotoSlots = 0;
    let totalDocSlots = 0;

    sheets.forEach((sheetId) => {
      const layout = sheetLayouts[sheetId];
      if (layout) {
        // Photo sheets: layouts 2, 4, 6, 8 (standard photo layouts)
        // Document sheets: layout 1 (single doc) - clear indicator of document mode
        // Layout 2 and 4 can be either, but we'll use layout 1 as the doc identifier

        if (layout === 1) {
          // Definitely a document sheet (1-doc layout)
          docSheetCount++;
          totalDocSlots += layout;
        } else if (layout === 6 || layout === 8) {
          // Definitely photo sheets (6 and 8 photo layouts don't exist for docs)
          photoSheetCount++;
          totalPhotoSlots += layout;
        } else if (activeTab === "documents") {
          // In document mode, layouts 2 and 4 are document sheets
          docSheetCount++;
          totalDocSlots += layout;
        } else {
          // In photo mode, layouts 2 and 4 are photo sheets
          photoSheetCount++;
          totalPhotoSlots += layout;
        }
      }
    });

    return {
      photoSheetCount,
      docSheetCount,
      totalPhotoSlots,
      totalDocSlots,
    };
  };

  const stats = getSheetStatistics();

  return (
    <div className="w-full h-full bg-white border-l border-slate-200 p-4 overflow-y-auto flex-shrink-0">
      <div className="mb-4 text-slate-900">Analysis & Statistics</div>

      {/* Photo Sheet Count - Always Visible */}
      <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-md border-2 border-indigo-200 mb-3">
        <div className="text-sm text-slate-700 mb-1 font-semibold">
          Photo Sheet Count
        </div>
        <div className="flex items-baseline gap-2">
          <div className="text-3xl text-[#2c0066] font-bold">
            {stats.photoSheetCount}
          </div>
          <div className="text-xs text-slate-500">sheets</div>
        </div>
        {stats.totalPhotoSlots > 0 && (
          <>
            {/* Sheet Breakdown */}
            <div className="text-xs text-indigo-700 mt-2 mb-1.5 leading-relaxed">
              {(() => {
                // Get photo sheet layouts (exclude document layouts: 1 doc only)
                const photoSheetLayouts = sheets
                  .map((sheetId) => sheetLayouts[sheetId])
                  .filter((layout) => layout && layout !== 1) // Exclude 1-doc layout
                  .filter((layout) => [2, 4, 6, 8].includes(layout)); // Only valid photo layouts

                if (photoSheetLayouts.length === 0) return null;

                // Build breakdown string
                const breakdown = photoSheetLayouts
                  .map((layout) => `${layout} photos`)
                  .join(" + ");

                return (
                  <span>
                    {stats.photoSheetCount}{" "}
                    {stats.photoSheetCount === 1 ? "sheet" : "sheets"} (
                    {breakdown} = Total {stats.photoSheetCount}{" "}
                    {stats.photoSheetCount === 1 ? "Sheet" : "Sheets"})
                  </span>
                );
              })()}
            </div>

            {/* Total Capacity */}
            <div className="text-xs font-semibold text-indigo-800 mb-1">
              Total photo can be displayed = {stats.totalPhotoSlots}
            </div>

            {/* Currently Dragged */}
            <div className="text-xs font-semibold text-purple-800">
              Presently dragged photo total = {totalPhotosInSheets}
            </div>
          </>
        )}
      </div>

      {/* Docs Sheet Count - Always Visible */}
      {/* <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-md border-2 border-emerald-200 mb-3">
        <div className="text-sm text-slate-700 mb-1 font-semibold">
          Docs Sheet Count
        </div>
        <div className="flex items-baseline gap-2">
          <div className="text-3xl text-emerald-800 font-bold">
            {stats.docSheetCount}
          </div>
          <div className="text-xs text-slate-500">sheets</div>
        </div>
        {stats.totalDocSlots > 0 && (
          <>
            <div className="text-xs text-emerald-700 mt-2 mb-1.5 leading-relaxed">
              {(() => {
                // Get document sheet layouts (only 1, 2, 4 doc layouts)
                const docSheetLayouts = sheets
                  .map((sheetId) => sheetLayouts[sheetId])
                  .filter((layout) => layout && [1, 2, 4].includes(layout)); // Only valid doc layouts

                if (docSheetLayouts.length === 0) return null;

                // Build breakdown string
                const breakdown = docSheetLayouts
                  .map((layout) => `${layout} ${layout === 1 ? "doc" : "docs"}`)
                  .join(" + ");

                return (
                  <span>
                    {stats.docSheetCount}{" "}
                    {stats.docSheetCount === 1 ? "sheet" : "sheets"} (
                    {breakdown} = Total {stats.docSheetCount}{" "}
                    {stats.docSheetCount === 1 ? "Sheet" : "Sheets"})
                  </span>
                );
              })()}
            </div>

            <div className="text-xs font-semibold text-emerald-800 mb-1">
              Total docs can be displayed = {stats.totalDocSlots}
            </div>

            <div className="text-xs font-semibold text-teal-800">
              Presently dragged docs total = {totalDocumentsInSheets}
            </div>
          </>
        )}
      </div> */}

      {/* AI Damage Detection Section - Department Specific */}
      {false && (
        <div className="mt-4 bg-blue-50 rounded-md overflow-hidden border border-slate-200">
          {/* Department Badge - Dynamic Color Based on Department */}
          <div
            className={`text-white px-3 py-2 text-center ${
              selectedDepartment === "Motor" || selectedDepartment === "default"
                ? "bg-gradient-to-r from-violet-600 to-purple-600"
                : selectedDepartment === "Miscellaneous"
                ? "bg-gradient-to-r from-amber-500 to-yellow-500"
                : selectedDepartment === "Fire"
                ? "bg-gradient-to-r from-red-600 to-rose-600"
                : selectedDepartment === "Marine" ||
                  selectedDepartment === "Marine-Cargo"
                ? "bg-gradient-to-r from-blue-600 to-cyan-600"
                : selectedDepartment === "Engineering"
                ? "bg-gradient-to-r from-indigo-600 to-blue-700"
                : selectedDepartment === "Health"
                ? "bg-gradient-to-r from-pink-600 to-rose-600"
                : "bg-gradient-to-r from-slate-600 to-gray-600"
            }`}
          >
            <div className="text-sm font-bold">
              {selectedDepartment === "default" ? "Motor" : selectedDepartment}
            </div>
          </div>

          <div className="grid grid-cols-1 border-b border-slate-200">
            <button
              onClick={() => setActiveAITab("ai-analysis")}
              className={`p-2.5 text-center cursor-pointer text-sm transition-colors ${
                activeAITab === "ai-analysis"
                  ? "bg-[#2c0066] text-white"
                  : "bg-blue-100 hover:bg-blue-200"
              }`}
            >
              AI-Analysis
            </button>
          </div>
          <div className="grid grid-cols-2 border-b border-slate-200">
            <button
              onClick={() => setActiveAITab("damaged-parts")}
              className={`p-2.5 text-center cursor-pointer text-xs transition-colors ${
                activeAITab === "damaged-parts"
                  ? "bg-orange-600 text-white font-bold"
                  : "bg-orange-100 hover:bg-orange-200 text-slate-800 font-bold"
              }`}
            >
              AI-Damages
            </button>
            <button
              onClick={() => setActiveAITab("approximate-loss")}
              className={`p-2.5 text-center cursor-pointer text-xs transition-colors ${
                activeAITab === "approximate-loss"
                  ? "bg-emerald-600 text-white font-bold"
                  : "bg-emerald-100 hover:bg-emerald-200 text-slate-800 font-bold"
              }`}
            >
              AI-Estimate
            </button>
          </div>

          {/* AI ANALYSIS TAB - Department Specific Content */}
          {activeAITab === "ai-analysis" && (
            <div className="p-3">
              {/* MOTOR DEPARTMENT */}
              {(selectedDepartment === "Motor" ||
                selectedDepartment === "default") && (
                <>
                  <div className="text-sm text-slate-600 mb-2">
                    Vehicle Damage Assessment
                  </div>
                  <div className="space-y-1">
                    {photoItems.slice(0, 6).map((item, idx) => (
                      <div
                        key={item.id}
                        className="text-xs bg-white p-2 rounded border border-slate-200"
                      >
                        {idx + 1}. {item.name}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* MISCELLANEOUS DEPARTMENT - Cattle Muzzle Scan (YOLO Model) */}
              {selectedDepartment === "Miscellaneous" && (
                <>
                  <div className="text-sm text-slate-600 mb-2 flex items-center gap-2">
                    <span>Cattle Muzzle Scan</span>
                    <span className="text-xs bg-yellow-500 text-white px-2 py-0.5 rounded-full font-bold">
                      YOLO
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-purple-700 mb-1">
                        Cattle ID: MUZ-2025-001
                      </div>
                      <div className="text-slate-600">
                        Status:{" "}
                        <span className="text-green-600 font-semibold">
                          Verified ✓
                        </span>
                      </div>
                      <div className="text-slate-600">Confidence: 98.5%</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-purple-700 mb-1">
                        Muzzle Pattern Match
                      </div>
                      <div className="text-slate-600">Database Match: Yes</div>
                      <div className="text-slate-600">
                        Unique Features: 47 points
                      </div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-purple-700 mb-1">
                        Health Indicators
                      </div>
                      <div className="text-slate-600">Nose Texture: Normal</div>
                      <div className="text-slate-600">
                        Skin Condition: Healthy
                      </div>
                    </div>
                    <div className="text-xs bg-amber-50 p-2 rounded border border-amber-300">
                      <div className="font-semibold text-amber-800">
                        AI Model: YOLOv8
                      </div>
                      <div className="text-amber-700 text-[10px]">
                        Real-time cattle identification system
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* FIRE DEPARTMENT */}
              {selectedDepartment === "Fire" && (
                <>
                  <div className="text-sm text-slate-600 mb-2">
                    Fire Damage Assessment
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-red-700">
                        Burn Pattern Analysis
                      </div>
                      <div className="text-slate-600">Origin: Kitchen Area</div>
                      <div className="text-slate-600">Severity: High</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-red-700">
                        Smoke Damage
                      </div>
                      <div className="text-slate-600">
                        Living Room: Moderate
                      </div>
                      <div className="text-slate-600">Bedrooms: Low</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-red-700">
                        Structural Impact
                      </div>
                      <div className="text-slate-600">Roof: Partial Damage</div>
                      <div className="text-slate-600">Walls: Soot Covered</div>
                    </div>
                  </div>
                </>
              )}

              {/* MARINE DEPARTMENT */}
              {selectedDepartment === "Marine" && (
                <>
                  <div className="text-sm text-slate-600 mb-2">
                    Marine Hull Assessment
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-blue-700">
                        Hull Damage
                      </div>
                      <div className="text-slate-600">Port Side: Scratches</div>
                      <div className="text-slate-600">Depth: Superficial</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-blue-700">
                        Cargo Condition
                      </div>
                      <div className="text-slate-600">Water Ingress: None</div>
                      <div className="text-slate-600">
                        Container Status: Intact
                      </div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-blue-700">
                        Navigation Equipment
                      </div>
                      <div className="text-slate-600">Radar: Functional</div>
                      <div className="text-slate-600">GPS: Operational</div>
                    </div>
                  </div>
                </>
              )}

              {/* ENGINEERING DEPARTMENT */}
              {selectedDepartment === "Engineering" && (
                <>
                  <div className="text-sm text-slate-600 mb-2">
                    Machinery Failure Analysis
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-indigo-700">
                        Motor Breakdown
                      </div>
                      <div className="text-slate-600">Bearing: Seized</div>
                      <div className="text-slate-600">Cause: Overheating</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-indigo-700">
                        Electrical System
                      </div>
                      <div className="text-slate-600">Control Panel: Burnt</div>
                      <div className="text-slate-600">Wiring: Damaged</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-indigo-700">
                        Hydraulic System
                      </div>
                      <div className="text-slate-600">Pump: Leaking</div>
                      <div className="text-slate-600">
                        Pressure: Below Normal
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* HEALTH DEPARTMENT */}
              {selectedDepartment === "Health" && (
                <>
                  <div className="text-sm text-slate-600 mb-2">
                    Medical Assessment
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-pink-700">
                        Injury Assessment
                      </div>
                      <div className="text-slate-600">Type: Soft Tissue</div>
                      <div className="text-slate-600">Severity: Moderate</div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-pink-700">
                        Treatment Required
                      </div>
                      <div className="text-slate-600">
                        Hospitalization: 3 days
                      </div>
                      <div className="text-slate-600">
                        Medication: Prescribed
                      </div>
                    </div>
                    <div className="text-xs bg-white p-2 rounded border border-slate-200">
                      <div className="font-semibold text-pink-700">
                        Recovery Period
                      </div>
                      <div className="text-slate-600">Estimated: 2-3 weeks</div>
                      <div className="text-slate-600">Follow-up: Required</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* AI DAMAGES TAB - Department Specific Content */}
          {activeAITab === "damaged-parts" && (
            <div className="p-3 space-y-2.5">
              {/* MOTOR DEPARTMENT - Keep exact same data */}
              {(selectedDepartment === "Motor" ||
                selectedDepartment === "default") && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Front Bumper
                    </div>
                    <div className="text-slate-900">Severe Damage</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Headlight</div>
                    <div className="text-slate-900">Cracked</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Hood</div>
                    <div className="text-slate-900">Moderate Dent</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Windshield
                    </div>
                    <div className="text-slate-900">Minor Crack</div>
                  </div>
                </>
              )}

              {/* MISCELLANEOUS DEPARTMENT - Cattle specific */}
              {selectedDepartment === "Miscellaneous" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Left Hind Leg
                    </div>
                    <div className="text-slate-900">Fracture Detected</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Right Eye</div>
                    <div className="text-slate-900">Infection Signs</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Skin (Back)
                    </div>
                    <div className="text-slate-900">Lesions Present</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Overall Condition
                    </div>
                    <div className="text-slate-900">Requires Treatment</div>
                  </div>
                </>
              )}

              {/* FIRE DEPARTMENT */}
              {selectedDepartment === "Fire" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Kitchen</div>
                    <div className="text-slate-900">Completely Burnt</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Living Room
                    </div>
                    <div className="text-slate-900">Smoke Damage</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Ceiling</div>
                    <div className="text-slate-900">Partial Collapse</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Electrical Wiring
                    </div>
                    <div className="text-slate-900">Melted</div>
                  </div>
                </>
              )}

              {/* MARINE DEPARTMENT */}
              {selectedDepartment === "Marine" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Hull Bottom
                    </div>
                    <div className="text-slate-900">Impact Damage</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Propeller</div>
                    <div className="text-slate-900">Bent Blades</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Rudder</div>
                    <div className="text-slate-900">Misaligned</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">Deck</div>
                    <div className="text-slate-900">Water Damage</div>
                  </div>
                </>
              )}

              {/* ENGINEERING DEPARTMENT */}
              {selectedDepartment === "Engineering" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Main Motor
                    </div>
                    <div className="text-slate-900">Burnt Coils</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Gearbox</div>
                    <div className="text-slate-900">Teeth Broken</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Control Panel
                    </div>
                    <div className="text-slate-900">Circuit Failure</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Cooling System
                    </div>
                    <div className="text-slate-900">Pump Seized</div>
                  </div>
                </>
              )}

              {/* HEALTH DEPARTMENT */}
              {selectedDepartment === "Health" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Left Arm</div>
                    <div className="text-slate-900">Fracture</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Ribs</div>
                    <div className="text-slate-900">Bruised</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Head</div>
                    <div className="text-slate-900">Concussion</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">Spine</div>
                    <div className="text-slate-900">No Injury</div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* AI ESTIMATE TAB - Department Specific Content */}
          {activeAITab === "approximate-loss" && (
            <div className="p-3 space-y-2.5">
              {/* MOTOR DEPARTMENT - Keep exact same data */}
              {(selectedDepartment === "Motor" ||
                selectedDepartment === "default") && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Front Bumper
                    </div>
                    <div className="text-slate-900">₹62,000 - ₹93,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Headlight</div>
                    <div className="text-slate-900">₹23,000 - ₹39,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">Hood</div>
                    <div className="text-slate-900">₹46,000 - ₹70,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Windshield
                    </div>
                    <div className="text-slate-900">₹15,000 - ₹31,000</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Total Estimate
                    </div>
                    <div className="text-slate-900">₹1,89,000 - ₹2,40,000</div>
                  </div>
                </>
              )}

              {/* MISCELLANEOUS DEPARTMENT - Cattle Treatment */}
              {selectedDepartment === "Miscellaneous" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Veterinary Consultation
                    </div>
                    <div className="text-slate-900">₹5,000 - ₹8,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Leg Treatment & Cast
                    </div>
                    <div className="text-slate-900">₹15,000 - ₹25,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Eye Infection Treatment
                    </div>
                    <div className="text-slate-900">₹3,000 - ₹6,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Medication & Follow-up
                    </div>
                    <div className="text-slate-900">₹8,000 - ₹12,000</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Total Estimate
                    </div>
                    <div className="text-slate-900">₹31,000 - ₹51,000</div>
                  </div>
                </>
              )}

              {/* FIRE DEPARTMENT */}
              {selectedDepartment === "Fire" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Kitchen Restoration
                    </div>
                    <div className="text-slate-900">₹2,50,000 - ₹3,50,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Smoke Cleaning
                    </div>
                    <div className="text-slate-900">₹80,000 - ₹1,20,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Ceiling Repair
                    </div>
                    <div className="text-slate-900">₹1,50,000 - ₹2,00,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Electrical Rewiring
                    </div>
                    <div className="text-slate-900">₹60,000 - ₹90,000</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Total Estimate
                    </div>
                    <div className="text-slate-900">₹5,40,000 - ₹7,60,000</div>
                  </div>
                </>
              )}

              {/* MARINE DEPARTMENT */}
              {selectedDepartment === "Marine" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Hull Repair
                    </div>
                    <div className="text-slate-900">₹3,50,000 - ₹5,00,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Propeller Replacement
                    </div>
                    <div className="text-slate-900">₹1,80,000 - ₹2,50,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Rudder Alignment
                    </div>
                    <div className="text-slate-900">₹90,000 - ₹1,40,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Deck Restoration
                    </div>
                    <div className="text-slate-900">₹2,00,000 - ₹3,00,000</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Total Estimate
                    </div>
                    <div className="text-slate-900">₹8,20,000 - ₹11,90,000</div>
                  </div>
                </>
              )}

              {/* ENGINEERING DEPARTMENT */}
              {selectedDepartment === "Engineering" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Motor Rewinding
                    </div>
                    <div className="text-slate-900">₹1,20,000 - ₹1,80,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Gearbox Replacement
                    </div>
                    <div className="text-slate-900">₹2,50,000 - ₹3,50,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Control Panel
                    </div>
                    <div className="text-slate-900">₹80,000 - ₹1,20,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Cooling Pump
                    </div>
                    <div className="text-slate-900">₹40,000 - ₹60,000</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Total Estimate
                    </div>
                    <div className="text-slate-900">₹4,90,000 - ₹7,10,000</div>
                  </div>
                </>
              )}

              {/* HEALTH DEPARTMENT */}
              {selectedDepartment === "Health" && (
                <>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Arm Surgery
                    </div>
                    <div className="text-slate-900">₹80,000 - ₹1,20,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Hospitalization (5 days)
                    </div>
                    <div className="text-slate-900">₹50,000 - ₹75,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      CT Scan & X-rays
                    </div>
                    <div className="text-slate-900">₹15,000 - ₹25,000</div>
                  </div>
                  <div className="pb-2.5 border-b border-slate-200">
                    <div className="text-sm text-[#2c0066] mb-1">
                      Medication & Physiotherapy
                    </div>
                    <div className="text-slate-900">₹30,000 - ₹45,000</div>
                  </div>
                  <div>
                    <div className="text-sm text-[#2c0066] mb-1">
                      Total Estimate
                    </div>
                    <div className="text-slate-900">₹1,75,000 - ₹2,65,000</div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
