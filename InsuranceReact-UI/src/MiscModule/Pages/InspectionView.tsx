// console.log("[InspectionView] caseType:", caseType);

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { API_BASE_URL } from '../../api-constants/baseUrls';


/* ============================================================
   This component is the "view / edit" counterpart of the create
   InspectionForm. It is mounted at:

     <Route path="/inspection/view" element={<InspectionView />} />

   and expects an `inspectionGenId` query param, e.g.:

     /inspection/view?inspectionGenId=123

   On mount it calls GET_INSPECTION_URL to fetch the saved record,
   hydrates the exact same form fields used on the create page, and
   lets the user edit + save changes back through the same
   POST /inspection/saveInspectionDetails endpoint (which the backend
   treats as an update because metaData.inspectionGenId is present).
   ============================================================ */

/* ============================================================
   TYPES
   ============================================================ */
type CaseType = "Pre-Inspection" | "Valuation";
type AssignmentSource = "Insurer" | "Owner" | "Bank";
type Status = "valid" | "invalid" | null;

interface ComboOpt {
  code?: string;
  name: string;
  address?: string;
}


interface ComboState {
  text: string;
  code: string;
  address?: string;
  ifsc?: string;
}


interface VahanRecord {
  ownerName: string;
  regDate: string;
  chassisNo: string;
  engineNo: string;
  make: string;
  model: string;
  variant: string;
  manufYear: string;
  bodyType: string;
  fuelType: string;
  colour: string;
}

interface VahanDiff {
  key: keyof VahanRecord;
  label: string;
  entered: string;
  vahanVal: string;
  match: boolean | null;
}

interface BranchOpt {
  id: number;
  name: string;
}

interface StaffOpt {
  regId: number;
  fullName: string;
  phoneNo: string;
  emailId: string;
}

interface NoteItem {
  id: string;
  text: string;
  createdBy?: string;
  timestamp: string;
}

/* ============================================================
   MOCK MASTER DATA (simulates calls to a backend)
   ============================================================ */
const VEHICLE_CATEGORIES_MASTER = ["Private Car", "Taxi", "Commercial", "Two Wheeler", "Three Wheeler", "Misc"];


const INSURERS: ComboOpt[] = [
  { code: "NIC", name: "National Insurance Co." },
  { code: "NIA", name: "New India Assurance" },
  { code: "UIIC", name: "United India Insurance" },
  { code: "OIC", name: "Oriental Insurance Co." },
  { code: "ICICIL", name: "ICICI Lombard" },
  { code: "HDFCERGO", name: "HDFC Ergo General Insurance" },
  { code: "BAGIC", name: "Bajaj Allianz General Insurance" },
  { code: "TATAAIG", name: "Tata AIG General Insurance" },
  { code: "RGICL", name: "Reliance General Insurance" },
  { code: "SBIG", name: "SBI General Insurance" },
];

const BANKS: ComboOpt[] = [
  { code: "SBI", name: "State Bank of India" },
  { code: "HDFCB", name: "HDFC Bank" },
  { code: "ICICIB", name: "ICICI Bank" },
  { code: "AXIS", name: "Axis Bank" },
  { code: "PNB", name: "Punjab National Bank" },
  { code: "BAJFIN", name: "Bajaj Finserv" },
  { code: "TATACAP", name: "Tata Capital" },
  { code: "MAHFIN", name: "Mahindra Finance" },
  { code: "SUNDFIN", name: "Sundaram Finance" },
  { code: "CHOLA", name: "Cholamandalam Finance" },
];

const MAKES = [
  "Maruti Suzuki", "Hyundai", "Tata Motors", "Mahindra", "Honda", "Toyota",
  "Kia", "Ford", "Renault", "Skoda", "Volkswagen", "Hero MotoCorp",
  "Bajaj Auto", "TVS Motor", "Royal Enfield", "Ashok Leyland", "Eicher Motors",
];

const MODELS_BY_MAKE: Record<string, string[]> = {
  "Maruti Suzuki": ["Swift", "Baleno", "Dzire", "WagonR", "Alto K10", "Ertiga", "Brezza"],
  Hyundai: ["i20", "Creta", "Venue", "Grand i10 Nios", "Verna", "Exter"],
  "Tata Motors": ["Nexon", "Punch", "Harrier", "Altroz", "Tiago", "Safari"],
  Mahindra: ["XUV700", "Scorpio-N", "Bolero", "Thar", "XUV300"],
  Honda: ["City", "Amaze", "WR-V", "Elevate"],
  Toyota: ["Innova Crysta", "Fortuner", "Glanza", "Urban Cruiser"],
  Kia: ["Seltos", "Sonet", "Carens"],
  Ford: ["EcoSport", "Endeavour", "Figo"],
  Renault: ["Kwid", "Triber", "Kiger"],
  Skoda: ["Slavia", "Kushaq", "Octavia"],
  Volkswagen: ["Virtus", "Taigun", "Polo"],
  "Hero MotoCorp": ["Splendor Plus", "HF Deluxe", "Passion Pro", "Glamour"],
  "Bajaj Auto": ["Pulsar 150", "Platina 110", "CT 100", "Avenger"],
  "TVS Motor": ["Apache RTR", "Jupiter", "Ntorq"],
  "Royal Enfield": ["Classic 350", "Bullet 350", "Hunter 350"],
  "Ashok Leyland": ["Dost+", "Boss 1512", "Partner"],
  "Eicher Motors": ["Pro 2049", "Pro 3015"],
};

const VARIANTS_BY_MODEL: Record<string, string[]> = {
  Swift: ["LXi", "VXi", "ZXi", "ZXi+"],
  Baleno: ["Sigma", "Delta", "Zeta", "Alpha"],
  Dzire: ["LXi", "VXi", "ZXi", "ZXi+"],
  Creta: ["E", "EX", "S", "SX", "SX(O)"],
  i20: ["Magna", "Sportz", "Asta"],
  Nexon: ["Smart", "Pure", "Creative", "Fearless"],
  Harrier: ["Smart", "Pure", "Adventure", "Fearless+"],
  City: ["SV", "V", "VX", "ZX"],
  XUV700: ["MX", "AX3", "AX5", "AX7"],
  "Innova Crysta": ["GX", "VX", "ZX"],
  Fortuner: ["4x2", "4x2 MT", "4x4 AT", "Legender"],
  "Splendor Plus": ["Drum", "i3S Disc"],
  "Pulsar 150": ["Single Disc", "Dual Disc"],
  "Classic 350": ["Halcyon", "Signals", "Chrome"],
};
const GENERIC_VARIANTS = ["Base", "Mid", "Top"];

const BODY_TYPES = ["Sedan", "Hatchback", "SUV", "MUV", "Pickup", "Truck", "Bus", "Van / Tempo"];
const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "LPG", "Hybrid"];
const COLOURS = ["White", "Silver", "Grey", "Black", "Red", "Blue", "Brown", "Green", "Other"];

const STATE_CODES: Record<string, string> = {
  UP: "Uttar Pradesh", DL: "Delhi", MH: "Maharashtra", KA: "Karnataka", TN: "Tamil Nadu",
  GJ: "Gujarat", RJ: "Rajasthan", HR: "Haryana", PB: "Punjab", WB: "West Bengal",
  AP: "Andhra Pradesh", TS: "Telangana", MP: "Madhya Pradesh", BR: "Bihar", OD: "Odisha",
  KL: "Kerala", JH: "Jharkhand", CG: "Chhattisgarh", UK: "Uttarakhand", HP: "Himachal Pradesh",
  JK: "Jammu & Kashmir", AS: "Assam", GA: "Goa",
};

const VAHAN_FIELDS: { key: keyof VahanRecord; label: string }[] = [
  { key: "ownerName", label: "Owner Name" },
  { key: "regDate", label: "Reg. Date" },
  { key: "chassisNo", label: "Chassis No." },
  { key: "engineNo", label: "Engine No." },
  { key: "make", label: "Make" },
  { key: "model", label: "Model" },
  { key: "variant", label: "Variant" },
  { key: "manufYear", label: "Manuf. Year" },
  { key: "bodyType", label: "Body Type" },
  { key: "fuelType", label: "Fuel Type" },
  { key: "colour", label: "Colour" },
];

const BRANCHES_MASTER: BranchOpt[] = [
  { id: 1, name: "Panipat Branch" },
  { id: 2, name: "Karnal Branch" },
  { id: 3, name: "Sonipat Branch" },
  { id: 4, name: "Rohtak Branch" },
  { id: 5, name: "Delhi Central Branch" },
];

const SURVEYORS_BY_BRANCH: Record<number, StaffOpt[]> = {
  1: [
    { regId: 101, fullName: "Rohit Malhotra", phoneNo: "9876543210", emailId: "rohit.malhotra@surveyors.in" },
    { regId: 102, fullName: "Suman Yadav", phoneNo: "9812345678", emailId: "suman.yadav@surveyors.in" },
  ],
  2: [
    { regId: 103, fullName: "Ashok Bishnoi", phoneNo: "9911223344", emailId: "ashok.bishnoi@surveyors.in" },
  ],
  3: [
    { regId: 104, fullName: "Neelam Kadian", phoneNo: "9898989898", emailId: "neelam.kadian@surveyors.in" },
  ],
  4: [
    { regId: 105, fullName: "Vikas Dahiya", phoneNo: "9765432109", emailId: "vikas.dahiya@surveyors.in" },
  ],
  5: [
    { regId: 106, fullName: "Priyanka Sethi", phoneNo: "9654321098", emailId: "priyanka.sethi@surveyors.in" },
  ],
};

const BACK_OFFICERS_BY_BRANCH: Record<number, StaffOpt[]> = {
  1: [
    { regId: 201, fullName: "Karan Mehta", phoneNo: "9988776655", emailId: "karan.mehta@backoffice.in" },
    { regId: 202, fullName: "Deepika Rana", phoneNo: "9977665544", emailId: "deepika.rana@backoffice.in" },
  ],
  2: [
    { regId: 203, fullName: "Sandeep Chhikara", phoneNo: "9966554433", emailId: "sandeep.chhikara@backoffice.in" },
  ],
  3: [
    { regId: 204, fullName: "Poonam Antil", phoneNo: "9955443322", emailId: "poonam.antil@backoffice.in" },
  ],
  4: [
    { regId: 205, fullName: "Ramesh Kundu", phoneNo: "9944332211", emailId: "ramesh.kundu@backoffice.in" },
  ],
  5: [
    { regId: 206, fullName: "Aarti Bhatia", phoneNo: "9933221100", emailId: "aarti.bhatia@backoffice.in" },
  ],
};

function simulateFetch<T>(data: T, delay?: number): Promise<T> {
  const d = delay === undefined ? 280 + Math.random() * 380 : delay;
  return new Promise((resolve) => setTimeout(() => resolve(data), d));
}

/* ============================================================
   DATE / MISC HELPERS
   ============================================================ */
const pad2 = (n: number) => String(n).padStart(2, "0");

function nowParts() {
  const d = new Date();
  return {
    date: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`,
    time: `${pad2(d.getHours())}:${pad2(d.getMinutes())}`,
    display: d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }),
    clock: `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`,
  };
}
function isoToDisplay(iso: string) {
  if (!iso) return "";
  const p = iso.split("-");
  if (p.length !== 3) return "";
  return `${p[2]}/${p[1]}/${p[0]}`;
}
function displayToISO(disp: string) {
  const m = (disp || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "";
  return `${m[3]}-${m[2]}-${m[1]}`;
}
function isValidDisplayDate(disp: string) {
  const m = (disp || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return false;
  const d = parseInt(m[1], 10), mo = parseInt(m[2], 10), y = parseInt(m[3], 10);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}
function maskDateInput(raw: string) {
  const digits = raw.replace(/[^0-9]/g, "").slice(0, 8);
  let out = digits.slice(0, 2);
  if (digits.length > 2) out += "/" + digits.slice(2, 4);
  if (digits.length > 4) out += "/" + digits.slice(4, 8);
  return out;
}
function hashSeed(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}
function normalize(v: string) {
  return (v || "").toString().trim().toLowerCase();
}
function formatRTO(v: string) {
  const stateCode = v.slice(0, 2);
  if (!STATE_CODES[stateCode]) return "";
  const digits = (v.match(/^[A-Z]{2}([0-9]{1,2})/) || [])[1] || "";
  return STATE_CODES[stateCode] + (digits ? ` • RTO Code ${digits}` : "");
}
function mockVahanRecord(regNo: string): VahanRecord {
  const seed = hashSeed(regNo);
  const pick = <T,>(arr: T[], offset: number) => arr[(seed + offset) % arr.length];
  const firstNames = ["Rajesh", "Sunita", "Vikram", "Anita", "Manoj", "Priya", "Deepak", "Kavita"];
  const lastNames = ["Sharma", "Verma", "Gupta", "Singh", "Yadav", "Kapoor", "Mehta", "Chauhan"];
  const make = pick(MAKES, 3);
  const models = MODELS_BY_MAKE[make] || ["Base Model"];
  const model = pick(models, 7);
  const variants = VARIANTS_BY_MODEL[model] || GENERIC_VARIANTS;
  const year = new Date().getFullYear() - (seed % 6);
  const day = 1 + (seed % 27);
  const month = 1 + (seed % 12);
  return {
    ownerName: `${pick(firstNames, 1)} ${pick(lastNames, 2)}`,
    regDate: `${pad2(day)}/${pad2(month)}/${year}`,
    chassisNo: "MA3" + (seed % 100000).toString().padStart(5, "0") + "ABCDE".slice(0, 17 - 8),
    engineNo: "ENG" + (seed % 100000).toString().padStart(6, "0"),
    make,
    model,
    variant: pick(variants, 4),
    manufYear: String(year),
    bodyType: pick(BODY_TYPES, 5),
    fuelType: pick(FUEL_TYPES, 6),
    colour: pick(COLOURS, 8),
  };
}

/* ============================================================
   ICONS
   ============================================================ */
const IconCalendar = (p: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={p.size ?? 18} height={p.size ?? 18} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="16" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="8" y1="3" x2="8" y2="7" /><line x1="16" y1="3" x2="16" y2="7" />
  </svg>
);
const IconCase = () => (
  <svg className="icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="5" width="19" height="14" rx="2" /><line x1="2.5" y1="10" x2="21.5" y2="10" /><line x1="6" y1="14" x2="11" y2="14" />
  </svg>
);
const IconUser = () => (
  <svg className="icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c1.5-4 4-6 7.5-6s6 2 7.5 6" />
  </svg>
);
const IconSearch = (p: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={p.size ?? 15} height={p.size ?? 15} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconCar = () => (
  <svg className="icon" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 16l1.5-5A2 2 0 0 1 7.4 9.5h9.2a2 2 0 0 1 1.9 1.5L20 16" />
    <rect x="2.5" y="16" width="19" height="4" rx="1.2" /><circle cx="7" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" />
  </svg>
);

const IconEdit = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);
const IconSave = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
    <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
  </svg>
);
const IconReset = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" /><polyline points="21 3 21 9 15 9" />
  </svg>
);
const IconClose = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/* ============================================================
   REUSABLE SUBCOMPONENTS
   ============================================================ */
function Segmented({
  options, value, onChange, loading, loadingLabel,
}: { options: string[]; value: string; onChange: (v: string) => void; loading?: boolean; loadingLabel?: string }) {
  const segRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);

  const positionThumb = useCallback(() => {
    const seg = segRef.current, thumb = thumbRef.current;
    if (!seg || !thumb) return;
    const active = seg.querySelector<HTMLButtonElement>(".seg-btn.active");
    if (!active) return;
    thumb.style.width = active.offsetWidth + "px";
    thumb.style.transform = `translateX(${active.offsetLeft}px)`;
  }, []);

  useEffect(() => { positionThumb(); }, [value, options, loading, positionThumb]);
  useEffect(() => {
    window.addEventListener("resize", positionThumb);
    return () => window.removeEventListener("resize", positionThumb);
  }, [positionThumb]);

  if (loading) {
    return (
      <div className="segmented">
        <div className="seg-loading"><span className="spinner" /> {loadingLabel || "Loading…"}</div>
      </div>
    );
  }

  return (
    <div className="segmented" ref={segRef}>
      <span className="seg-thumb" ref={thumbRef} />
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          className={"seg-btn" + (opt === value ? " active" : "")}
          onClick={() => onChange(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function YesNoSwitch({
  checked, onChange, label, style,
}: { checked: boolean; onChange: (v: boolean) => void; label: string; style?: React.CSSProperties }) {
  return (
    <div className="field yn-row" style={style}>
      <label>{label}<span className="req">*</span></label>
      <button type="button" className="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
        <span className="switch-track"><span className="switch-thumb" /></span>
        <span className="switch-label">{checked ? "Yes" : "No"}</span>
      </button>
    </div>
  );
}

function ComboBox({
  label, required, items, combo, placeholder, disabled, invalid, errorMsg,
  onTextChange, onSelect,
}: {
  label?: string;
  required?: boolean;
  items: ComboOpt[];
  combo: ComboState;
  placeholder: string;
  disabled?: boolean;
  invalid?: boolean;
  errorMsg?: string;
  onTextChange: (v: string) => void;
  onSelect: (item: ComboOpt) => void;
}) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = combo.text.toLowerCase().trim();
    return items
      .filter((it) => (it.code ? `${it.code} ${it.name}` : it.name).toLowerCase().includes(q))
      .slice(0, 40);
  }, [items, combo.text]);

  return (
    <div className={"field combo" + (invalid ? " invalid" : "")}>
      {label && <label>{label}{required && <span className="req">*</span>}</label>}
      <input
        type="text"
        className="combo-input"
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={combo.text}
        onFocus={() => setOpen(true)}
        onChange={(e) => { onTextChange(e.target.value); setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
      />
      <input type="hidden" value={combo.code} readOnly />
      <div className={"combo-list" + (open ? " open" : "")}>
        {filtered.length === 0 ? (
          <div className="combo-empty">No matches — try a different code or name.</div>
        ) : (
          filtered.map((it, i) => (
            <div
              key={i}
              className="combo-opt"
              onMouseDown={(e) => { e.preventDefault(); onSelect(it); setOpen(false); }}
            >
              {it.code ? (<><span className="code">{it.code}</span><span>{it.name}</span></>) : it.name}
            </div>
          ))
        )}
      </div>
      {invalid && errorMsg && <div className="error-msg">{errorMsg}</div>}
    </div>
  );
}

function DateField({
  value, onChange, status, onBlurValidate, maxISO,
}: {
  value: string;
  onChange: (display: string, iso: string) => void;
  status: Status;
  onBlurValidate: (display: string) => void;
  maxISO?: string;
}) {
  const nativeRef = useRef<HTMLInputElement>(null);

  return (
    <div className={"field date-field" + (status === "invalid" ? " invalid" : status === "valid" ? " valid" : "")}>
      <input
        type="text"
        className="mono-input date-text"
        placeholder="DD/MM/YYYY"
        maxLength={10}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(maskDateInput(e.target.value), "")}
        onBlur={() => onBlurValidate(value)}
      />
      <button
        type="button"
        className="date-pick-btn"
        aria-label="Pick date"
        onClick={() => {
          const el = nativeRef.current;
          if (!el) return;
          try {
            // @ts-ignore - showPicker not in all TS lib versions
            if (el.showPicker) { el.showPicker(); return; }
          } catch { /* noop */ }
          el.focus();
        }}
      >
        <IconCalendar size={14} />
      </button>
      <input
        ref={nativeRef}
        type="date"
        className="date-native-hidden"
        tabIndex={-1}
        max={maxISO}
        onChange={(e) => {
          if (e.target.value) onChange(isoToDisplay(e.target.value), e.target.value);
        }}
      />
      <div className="error-msg">Enter a valid date as DD/MM/YYYY.</div>
    </div>
  );
}

/* ============================================================
   BACKEND API INTEGRATION
   - GET_INSPECTION_URL loads an existing record by inspectionGenId
   - SAVE_INSPECTION_URL is reused for updates (same endpoint as the
     create page — the backend updates instead of inserting because
     metaData.inspectionGenId is present on the payload)
   ============================================================ */
const GET_INSPECTION_URL = `${API_BASE_URL}/inspection/getInspectionDetails`;
const SAVE_INSPECTION_URL = `${API_BASE_URL}/inspection/saveInspectionDetails`;

// UI label <-> backend enum value.
const CASE_TYPE_API_MAP: Record<CaseType, string> = {
  "Pre-Inspection": "Fresh Inspection",
  "Valuation": "Valuation",
};
const CASE_TYPE_UI_MAP: Record<string, CaseType> = Object.fromEntries(
  Object.entries(CASE_TYPE_API_MAP).map(([ui, api]) => [api, ui as CaseType])
);
const ASSIGNMENT_SOURCE_API_MAP: Record<AssignmentSource, string> = {
  Insurer: "Ins",
  Owner: "Own",
  Bank: "Bk",
};
const ASSIGNMENT_SOURCE_UI_MAP: Record<string, AssignmentSource> = Object.fromEntries(
  Object.entries(ASSIGNMENT_SOURCE_API_MAP).map(([ui, api]) => [api, ui as AssignmentSource])
);

// ComboBox selections are stored as "CODE — Name" once picked from
// the list. This pulls just the human-readable name back out.
function comboDisplayName(combo: ComboState): string {
  if (!combo || !combo.text) return "";
  const idx = combo.text.indexOf(" — ");
  return idx >= 0 ? combo.text.slice(idx + 3) : combo.text;
}

// Rebuilds a ComboState from a saved code/name pair coming back from
// the API. If only a name is available (some fields on the payload
// only ever stored the name, not a code) we still show it, just
// without a machine code attached.
function comboFromCodeName(code?: string | null, name?: string | null): ComboState {
  const c = (code || "").trim();
  const n = (name || "").trim();
  if (!c && !n) return { text: "", code: "" };
  if (c && n) return { text: `${c} — ${n}`, code: c };
  return { text: n || c, code: c };
}

// Combines a DD/MM/YYYY display date with an optional HH:MM (24h)
// time into an ISO-ish "YYYY-MM-DDTHH:MM:SS" string the API expects.
function toISODateTime(dateDisplay: string, time24?: string): string {
  const iso = displayToISO(dateDisplay);
  if (!iso) return "";
  const t = time24 && /^\d{2}:\d{2}$/.test(time24) ? time24 : "00:00";
  return `${iso}T${t}:00`;
}

// Reverse of toISODateTime: "YYYY-MM-DDTHH:MM:SS" -> { display, time24 }
function fromISODateTime(iso?: string | null): { display: string; time24: string } {
  if (!iso) return { display: "", time24: "" };
  const [datePart, timePart] = String(iso).split("T");
  return {
    display: isoToDisplay(datePart || ""),
    time24: timePart ? timePart.slice(0, 5) : "",
  };
}

// "14:05" (24h, from <input type="time">) -> "02:05 PM"
function formatTime12h(time24: string): string {
  if (!time24 || !/^\d{2}:\d{2}$/.test(time24)) return "";
  const [hStr, mStr] = time24.split(":");
  let h = parseInt(hStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${pad2(h)}:${mStr} ${suffix}`;
}

// GET the saved record. Matches the actual backend contract:
//   GET /inspection/getInspectionDetails?InspectionGenId=1&referenceNo=
// referenceNo is optional and defaults to an empty string when not
// supplied on our own URL.
async function callGetInspectionApi(inspectionGenId: string, referenceNo: string) {
  const params = new URLSearchParams();
  params.set("InspectionGenId", inspectionGenId);
  params.set("referenceNo", referenceNo || "");
  const url = `${GET_INSPECTION_URL}?${params.toString()}`;
  const res = await fetch(url, { method: "GET" });
  if (!res.ok) {
    const bodyText = await res.text().catch(() => "");
    throw new Error(`Fetch failed (HTTP ${res.status}): ${bodyText || res.statusText}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// POST to the save/update endpoint (shared with the create page).
async function callSaveInspectionApi(payload: Record<string, unknown>) {
  const res = await fetch(SAVE_INSPECTION_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const bodyText = await res.text().catch(() => "");
    throw new Error(`Save failed (HTTP ${res.status}): ${bodyText || res.statusText}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/* ============================================================
   MAIN COMPONENT
   ============================================================ */
type InspectionViewProps = {
  caseType: "Pre-Inspection" | "Valuation";
  setCaseType: React.Dispatch<
    React.SetStateAction<"Pre-Inspection" | "Valuation">
  >;
};

export default function InspectionView({
  caseType,
  setCaseType,
}: InspectionViewProps) {
  console.log("[InspectionView] caseType:", caseType);
  const [searchParams] = useSearchParams();
  const inspectionGenIdParam = searchParams.get("inspectionGenId") || searchParams.get("InspectionGenId");
  const referenceNoParam = searchParams.get("referenceNo") || "";

  /* ---- record load state ---- */
  const [recordLoading, setRecordLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isDirty, setIsDirty] = useState(false);

  /* ---- top-level case state ---- */
  const [assignmentSource, setAssignmentSource] = useState<AssignmentSource>("Insurer");
  const [vehicleCategory, setVehicleCategory] = useState("");
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [previouslyInsured, setPreviouslyInsured] = useState(false);
  const [hypothecation, setHypothecation] = useState(false);

  /* ---- date/time ---- */
  const n0 = useRef(nowParts()).current;
  const [assignmentDateDisplay, setAssignmentDateDisplay] = useState("");
  const [assignmentDateStatus, setAssignmentDateStatus] = useState<Status>(null);
  const [assignmentTime, setAssignmentTime] = useState(n0.time);
  const [clock, setClock] = useState(nowParts());

  /* ---- owner ---- */
  const [ownerName, setOwnerName] = useState("");
  const [ownerNameStatus, setOwnerNameStatus] = useState<Status>(null);
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerPhoneStatus, setOwnerPhoneStatus] = useState<Status>(null);
  const [ownerAddress, setOwnerAddress] = useState("");

  /* ---- insurer / bank combos ---- */
  const [insurers, setInsurers] = useState<ComboOpt[]>([]);
  const [insurersLoading, setInsurersLoading] = useState(true);
  const [banks, setBanks] = useState<ComboOpt[]>([]);
  const [banksLoading, setBanksLoading] = useState(true);

  const [insuranceCompany, setInsuranceCompany] = useState<ComboState>({ text: "", code: "", address: "" });
  const [previousInsurer, setPreviousInsurer] = useState<ComboState>({ text: "", code: "" });
  const [assigningBank, setAssigningBank] = useState<ComboState>({ text: "", code: "", address: "", ifsc: "" });
  const [hpaBank, setHpaBank] = useState<ComboState>({ text: "", code: "" });
  const [sameAsAssigningBank, setSameAsAssigningBank] = useState(true);

  /* ---- VAHAN / reg no ---- */
  const [regNo, setRegNo] = useState("");
  const [regNoStatus, setRegNoStatus] = useState<Status>(null);
  const [tempRegOpen, setTempRegOpen] = useState(false);
  const [tempRegNo, setTempRegNo] = useState("");
  const [regDateDisplay, setRegDateDisplay] = useState("");
  const [regDateStatus, setRegDateStatus] = useState<Status>(null);

  /* ---- vehicle specs ---- */
  const [chassisNo, setChassisNo] = useState("");
  const [chassisStatus, setChassisStatus] = useState<Status>(null);
  const [engineNo, setEngineNo] = useState("");
  const [engineStatus, setEngineStatus] = useState<Status>(null);
  const [odometer, setOdometer] = useState("");
  const [manufYear, setManufYear] = useState("");
  const [manufYearStatus, setManufYearStatus] = useState<Status>(null);

  const [makes, setMakes] = useState<ComboOpt[]>([]);
  const [makesLoading, setMakesLoading] = useState(true);
  const [make, setMake] = useState<ComboState>({ text: "", code: "" });
  const [models, setModels] = useState<ComboOpt[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [model, setModel] = useState<ComboState>({ text: "", code: "" });
  const [variants, setVariants] = useState<ComboOpt[]>([]);
  const [variantsLoading, setVariantsLoading] = useState(false);
  const [variant, setVariant] = useState<ComboState>({ text: "", code: "" });

  const [bodyType, setBodyType] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [colour, setColour] = useState("");

  /* ---- sidebar: branch / surveyor / back officer ---- */
  const [branches, setBranches] = useState<BranchOpt[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [branchName, setBranchName] = useState("");
  const [branchTouched, setBranchTouched] = useState(false);

  const [surveyorOptions, setSurveyorOptions] = useState<StaffOpt[]>([]);
  const [surveyorsLoading, setSurveyorsLoading] = useState(false);
  const [surveyorName, setSurveyorName] = useState("");
  const [surveyorTouched, setSurveyorTouched] = useState(false);
  const [surveyorMobile, setSurveyorMobile] = useState("");
  const [surveyorEmail, setSurveyorEmail] = useState("");

  const [backOfficerOptions, setBackOfficerOptions] = useState<StaffOpt[]>([]);
  const [backOfficersLoading, setBackOfficersLoading] = useState(false);
  const [backOfficerName, setBackOfficerName] = useState("");
  const [backOfficerTouched, setBackOfficerTouched] = useState(false);
  const [backOfficerMobile, setBackOfficerMobile] = useState("");
  const [backOfficerEmail, setBackOfficerEmail] = useState("");

  const [sidebarEditMode, setSidebarEditMode] = useState(false);

  /* ---- sidebar: comments & notes ---- */
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [newNoteText, setNewNoteText] = useState("");

  /* ---- backend save/update ---- */
  // Set from the loaded record's metaData.inspectionGenId. Its
  // presence is what makes "Save Changes" call the API as an update.
  const [inspectionGenId, setInspectionGenId] = useState<number | null>(null);
  const [savingApi, setSavingApi] = useState(false);

  /* ---- misc UI ---- */
  const [requiredErrors, setRequiredErrors] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeNav, setActiveNav] = useState("sec-case");

  const secCaseRef = useRef<HTMLDivElement>(null);
  const secOwnerRef = useRef<HTMLDivElement>(null);
  const secRegRef = useRef<HTMLDivElement>(null);
  const secVehicleRef = useRef<HTMLDivElement>(null);
  const ownerNameInputRef = useRef<HTMLInputElement>(null);

  const companyGenId = localStorage.getItem('companyGenId') || '';

  const GET_INSURER_DETAILS_URL =
    `${API_BASE_URL}/defineDataIntimation/getInsurerAllDetails?abbreviation=`;

  async function fetchInsurerOptions(): Promise<ComboOpt[]> {
    const res = await fetch(GET_INSURER_DETAILS_URL);
    if (!res.ok) throw new Error(`Failed to load insurers (HTTP ${res.status})`);
    const json = await res.json();
    const rows: any[] = Array.isArray(json?.data) ? json.data : [];
    return rows
      .filter((row) => row.abbreviation && row.insurer)
      .map((row) => ({ code: row.abbreviation, name: row.insurer, address: row.address || "" }));
  }

  const GET_BRANCH_DETAILS_URL =
    `${API_BASE_URL}/defineDataIntimation/getBranchMasterDetails?companyGenId=${companyGenId}&branchName=`;

  async function fetchBranchOptions(): Promise<BranchOpt[]> {
    const res = await fetch(GET_BRANCH_DETAILS_URL);
    if (!res.ok) throw new Error(`Failed to load branches (HTTP ${res.status})`);
    const json = await res.json();
    const rows: any[] = Array.isArray(json?.data) ? json.data : [];
    return rows
      .filter((row) => row.branchGenId != null && row.branchName)
      .map((row) => ({ id: row.branchGenId, name: row.branchName }));
  }

  const GET_USERS_BY_BRANCH_URL = `${API_BASE_URL}/registration/getUserByBranch`;

  async function fetchStaffByBranch(
    branchId: number,
    professionalType: "Surveyor" | "back-office"
  ): Promise<StaffOpt[]> {
    const url = `${GET_USERS_BY_BRANCH_URL}?branchId=${branchId}&companyGenId=${companyGenId}&professionalType=${professionalType}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${professionalType} list (HTTP ${res.status})`);
    const json = await res.json();
    const rows: any[] = Array.isArray(json?.data) ? json.data : [];
    return rows
      .filter((row) => row.regId != null && row.fullName)
      .map((row) => ({
        regId: row.regId,
        fullName: row.fullName,
        phoneNo: row.phoneNo != null ? String(row.phoneNo) : "",
        emailId: row.emailId || "",
      }));
  }
  /* ---- initial master data loads ---- */
  useEffect(() => {
    simulateFetch(VEHICLE_CATEGORIES_MASTER).then((cats) => {
      setCategories(cats);
      setCategoriesLoading(false);
    });
    fetchBranchOptions()
      .then((list) => { setBranches(list); setBranchesLoading(false); })
      .catch((err) => {
        console.error("Failed to load branch list", err);
        setBranches([]);
        setBranchesLoading(false);
      });
    fetchInsurerOptions()
      .then((list) => { setInsurers(list); setInsurersLoading(false); })
      .catch((err) => {
        console.error("Failed to load insurer list", err);
        setInsurers([]);
        setInsurersLoading(false);
      });
    simulateFetch(BANKS).then((list) => { setBanks(list); setBanksLoading(false); });
    simulateFetch(MAKES.map((m) => ({ name: m }))).then((list) => { setMakes(list); setMakesLoading(false); });
  }, []);

  /* ---- live clock ---- */
  useEffect(() => {
    const id = setInterval(() => setClock(nowParts()), 1000);
    return () => clearInterval(id);
  }, []);

  /* ---- section-nav scroll highlight ---- */
  useEffect(() => {
    if (recordLoading) return;
    const els = [secCaseRef.current, secOwnerRef.current, secRegRef.current, secVehicleRef.current].filter(Boolean) as HTMLDivElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-15% 0px -70% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [recordLoading]);

  const markDirty = useCallback(() => {
    setIsDirty(true);
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3200);
  }, []);

  /* ---- sidebar: branch selection ---- */
  const handleBranchChange = (name: string) => {
    setBranchName(name);
    setBranchTouched(true);

    setSurveyorName(""); setSurveyorMobile(""); setSurveyorEmail(""); setSurveyorTouched(false);
    setBackOfficerName(""); setBackOfficerMobile(""); setBackOfficerEmail(""); setBackOfficerTouched(false);
    setSurveyorOptions([]); setBackOfficerOptions([]);

    const branch = branches.find((b) => b.name === name);
    if (!branch) { setSelectedBranchId(null); return; }
    setSelectedBranchId(branch.id);

    setSurveyorsLoading(true);
    setBackOfficersLoading(true);

    fetchStaffByBranch(branch.id, "Surveyor")
      .then((list) => setSurveyorOptions(list))
      .catch((err) => { console.error("Failed to load surveyors", err); setSurveyorOptions([]); })
      .finally(() => setSurveyorsLoading(false));

    fetchStaffByBranch(branch.id, "back-office")
      .then((list) => setBackOfficerOptions(list))
      .catch((err) => { console.error("Failed to load back officers", err); setBackOfficerOptions([]); })
      .finally(() => setBackOfficersLoading(false));

    markDirty();
  };

  const handleSurveyorChange = (name: string) => {
    setSurveyorName(name);
    setSurveyorTouched(true);
    const staff = surveyorOptions.find((s) => s.fullName === name);
    if (staff) {
      setSurveyorMobile(staff.phoneNo);
      setSurveyorEmail(staff.emailId);
    }
    markDirty();
  };

  const handleBackOfficerChange = (name: string) => {
    setBackOfficerName(name);
    setBackOfficerTouched(true);
    const staff = backOfficerOptions.find((s) => s.fullName === name);
    if (staff) {
      setBackOfficerMobile(staff.phoneNo);
      setBackOfficerEmail(staff.emailId);
    }
    markDirty();
  };

  /* ---- sidebar: comments & notes ---- */
  const handleAddNote = () => {
    const text = newNoteText.trim();
    if (!text || text.length > 500) return;
    const note: NoteItem = {
      id: `${Date.now()}`,
      text,
      timestamp: nowParts().display,
    };
    setNotes((prev) => [note, ...prev]);
    setNewNoteText("");
    markDirty();
  };

  const handleRemoveNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    markDirty();
  };

  /* ---- build the request body for POST /inspection/saveInspectionDetails ----
     Mirrors the create page exactly, so the same backend endpoint can
     treat this as an update via metaData.inspectionGenId. */
  const buildApiPayload = useCallback(() => {
    const now = new Date();
    const nowISO = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}T${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

    const assigningCombo = insuranceCompany.code ? insuranceCompany : assigningBank;
    const surveyor = surveyorOptions.find((s) => s.fullName === surveyorName) || null;
    const backOfficer = backOfficerOptions.find((o) => o.fullName === backOfficerName) || null;

    let assigningBankCode = "";
    let assigningBankNameVal = "";
    let assigningBankAddressVal = "";
    let assigningBankIfscVal = "";

    if (assignmentSource === "Insurer") {
      assigningBankCode = insuranceCompany.code;
      assigningBankNameVal = comboDisplayName(insuranceCompany);
      assigningBankAddressVal = insuranceCompany.address || "";
      assigningBankIfscVal = " ";
    } else if (assignmentSource === "Bank") {
      assigningBankCode = assigningBank.text;
      assigningBankNameVal = assigningBank.text;
      assigningBankAddressVal = assigningBank.address || "";
      assigningBankIfscVal = assigningBank.ifsc || "";
    }

    const payload: Record<string, unknown> = {
      assignmentDate: toISODateTime(assignmentDateDisplay, assignmentTime),
      assignmentTime: formatTime12h(assignmentTime),

      caseType: CASE_TYPE_API_MAP[caseType] || caseType,
      assignmentSource: ASSIGNMENT_SOURCE_API_MAP[assignmentSource] || assignmentSource,
      vehicleCategory,
      assigningBank: assigningBankCode,
      assigningBankName: assigningBankNameVal,
      assigningBankAddress: assigningBankAddressVal,
      assigningBankIfsc: assigningBankIfscVal,
      previousInsured: previouslyInsured,
      previousAssigningBankName: comboDisplayName(previousInsurer),
      hypothecation,
      hypothecatingBank: comboDisplayName(hpaBank),

      ownerName,
      ownerPhone,
      ownerAddress,

      registrationNumber: regNo,
      tempRegNumber: tempRegNo,
      registrationDate: toISODateTime(regDateDisplay),
      chassisNumber: chassisNo,
      engineNumber: engineNo,
      odometer: odometer,
      make: make.text,
      model: model.text,
      variant: variant.text,
      year: manufYear,
      bodyType,
      fuelType,
      color: colour,

      branchId: selectedBranchId,
      branch: branchName,

      surveyorRegId: surveyor?.regId ?? null,
      surveyor: surveyorName,
      surveyorMobile,
      surveyorEmail,

      backOfficerRegId: backOfficer?.regId ?? null,
      backOfficer: backOfficerName,
      backOfficerMobile,
      backOfficerEmail,

      currentStatus: 1,
      docSubmitted: false,

      inspectionCommentsModel: notes.map((n) => ({ comments: n.text })),

      metaData: {
        companyGenId: companyGenId,
        createdBy: "admin",
        updatedBy: "admin",
        modifiedBy: "admin",
        modifiedDate: nowISO,
        inspectionGenId: inspectionGenId ?? undefined,
      },
    };

    return payload;
  }, [
    assignmentDateDisplay, assignmentTime, caseType, assignmentSource, vehicleCategory,
    insuranceCompany, assigningBank, previouslyInsured, previousInsurer, hypothecation, hpaBank,
    ownerName, ownerPhone, ownerAddress,
    regNo, tempRegNo, regDateDisplay, chassisNo, engineNo, odometer,
    make, model, variant, manufYear, bodyType, fuelType, colour,
    selectedBranchId, branchName,
    surveyorOptions, surveyorName, surveyorMobile, surveyorEmail,
    backOfficerOptions, backOfficerName, backOfficerMobile, backOfficerEmail,
    notes, inspectionGenId,
  ]);

  /* ---- hydrate the whole form from the API record ----
     This is the reverse of buildApiPayload. Field names are assumed
     to mirror the save payload 1:1 — adjust the property lookups
     below if your backend's getInspectionDetails response uses
     different keys or wraps the record (e.g. `{ data: {...} }`). */
  const hydrateFormFromApi = useCallback((record: any) => {
    const genId = record?.metaData?.inspectionGenId ?? record?.inspectionGenId ?? null;
    console.log("GET Response =", record);
    console.log("GET inspectionGenId =", genId);
    setInspectionGenId(genId != null ? Number(genId) : null);

    const assignDt = fromISODateTime(record.assignmentDate);
    setCaseType(CASE_TYPE_UI_MAP[record.caseType] || "Pre-Inspection");
    const assignSrc = ASSIGNMENT_SOURCE_UI_MAP[record.assignmentSource] || "Insurer";
    setAssignmentSource(assignSrc);
    setVehicleCategory(record.vehicleCategory || "");
    setPreviouslyInsured(!!record.previousInsured);
    setHypothecation(!!record.hypothecation);
    setAssignmentDateDisplay(assignDt.display);
    setAssignmentDateStatus(assignDt.display ? "valid" : null);
    setAssignmentTime(assignDt.time24 || nowParts().time);

    setOwnerName(record.ownerName || "");
    setOwnerNameStatus(record.ownerName ? "valid" : null);
    setOwnerPhone(record.ownerPhone || "");
    setOwnerPhoneStatus(record.ownerPhone ? "valid" : null);
    setOwnerAddress(record.ownerAddress || "");

    // The visible "Assigning Bank / NBFC" combo is `insuranceCompany`
    // for both the Insurer and Bank assignment sources (see the note
    // in buildApiPayload), so hydrate that one from the saved values.
    if (assignSrc === "Insurer") {
      setInsuranceCompany({
        text: record.assigningBankName
          ? `${record.assigningBank || ""} — ${record.assigningBankName}`
          : (record.assigningBank || ""),
        code: record.assigningBank || "",
        address: record.assigningBankAddress || "",
      });
      setAssigningBank({ text: "", code: "", address: "", ifsc: "" });
    } else if (assignSrc === "Bank") {
      setAssigningBank({
        text: record.assigningBankName || record.assigningBank || "",
        code: record.assigningBank || "",
        address: record.assigningBankAddress || "",
        ifsc: record.assigningBankIfsc || "",
      });
      setInsuranceCompany({ text: "", code: "", address: "" });
    } else {
      // Owner
      setInsuranceCompany({ text: "", code: "", address: "" });
      setAssigningBank({ text: "", code: "", address: "", ifsc: "" });
    }

    setPreviousInsurer(comboFromCodeName(null, record.previousAssigningBankName));
    setHpaBank(comboFromCodeName(null, record.hypothecatingBank));
    setRegNo(record.registrationNumber || "");
    setRegNoStatus(!record.registrationNumber ? null : record.registrationNumber.length >= 8 ? "valid" : "invalid");
    setTempRegNo(record.tempRegNumber || "");
    setTempRegOpen(!!record.tempRegNumber);
    const regDt = fromISODateTime(record.registrationDate);
    setRegDateDisplay(regDt.display);
    setRegDateStatus(regDt.display ? "valid" : null);

    setChassisNo(record.chassisNumber || "");
    setChassisStatus(record.chassisNumber ? "valid" : null);
    setEngineNo(record.engineNumber || "");
    setEngineStatus(record.engineNumber ? "valid" : null);
    setOdometer(record.odometer != null ? String(record.odometer) : "");
    setManufYear(record.year != null ? String(record.year) : "");
    setManufYearStatus(record.year ? "valid" : null);
    setBodyType(record.bodyType || "");
    setFuelType(record.fuelType || "");
    setColour(record.color || "");

    const makeVal = record.make || "";
    setMake({ text: makeVal, code: makeVal });
    if (makeVal) {
      setModelsLoading(true);
      simulateFetch((MODELS_BY_MAKE[makeVal] || []).map((m) => ({ name: m }))).then((list) => {
        setModels(list);
        setModelsLoading(false);
        const modelVal = record.model || "";
        setModel({ text: modelVal, code: modelVal });
        if (modelVal) {
          setVariantsLoading(true);
          simulateFetch((VARIANTS_BY_MODEL[modelVal] || GENERIC_VARIANTS).map((v) => ({ name: v }))).then((vlist) => {
            setVariants(vlist);
            setVariantsLoading(false);
            const variantVal = record.variant || "";
            setVariant({ text: variantVal, code: variantVal });
          });
        }
      });
    }

    setBranchName(record.branch || "");
    if (record.branchId) {
      setSelectedBranchId(record.branchId);
      setSurveyorsLoading(true);
      setBackOfficersLoading(true);

      fetchStaffByBranch(record.branchId, "Surveyor")
        .then((list) => {
          setSurveyorOptions(list);
          setSurveyorName(record.surveyor || "");
          const s = list.find((x) => x.fullName === record.surveyor);
          setSurveyorMobile(s?.phoneNo || record.surveyorMobile || "");
          setSurveyorEmail(s?.emailId || record.surveyorEmail || "");
        })
        .catch((err) => {
          console.error("Failed to load surveyors", err);
          setSurveyorOptions([]);
          // API fail ho bhi jaye to saved record ka data dikhta rahe
          setSurveyorName(record.surveyor || "");
          setSurveyorMobile(record.surveyorMobile || "");
          setSurveyorEmail(record.surveyorEmail || "");
        })
        .finally(() => setSurveyorsLoading(false));

      fetchStaffByBranch(record.branchId, "back-office")
        .then((list) => {
          setBackOfficerOptions(list);
          setBackOfficerName(record.backOfficer || "");
          const o = list.find((x) => x.fullName === record.backOfficer);
          setBackOfficerMobile(o?.phoneNo || record.backOfficerMobile || "");
          setBackOfficerEmail(o?.emailId || record.backOfficerEmail || "");
        })
        .catch((err) => {
          console.error("Failed to load back officers", err);
          setBackOfficerOptions([]);
          setBackOfficerName(record.backOfficer || "");
          setBackOfficerMobile(record.backOfficerMobile || "");
          setBackOfficerEmail(record.backOfficerEmail || "");
        })
        .finally(() => setBackOfficersLoading(false));
    }

    const savedNotes = Array.isArray(record.inspectionCommentsModel) ? record.inspectionCommentsModel : [];
    setNotes(savedNotes.map((c: any, i: number) => ({
      id: `existing-${i}-${Date.now()}`,
      text: c?.comments ?? c?.text ?? "",
      timestamp: nowParts().display,
    })));
  }, []);

  /* ---- fetch the record once master data (makes list) is ready ---- */
  const loadRecord = useCallback(() => {
    if (!inspectionGenIdParam) {
      setLoadError("no-id");
      setRecordLoading(false);
      return;
    }
    setRecordLoading(true);
    setLoadError(null);
    callGetInspectionApi(inspectionGenIdParam, referenceNoParam)
      .then((result) => {
        // Adjust this unwrap if your backend wraps the record, e.g.
        // `{ data: {...} }` or `{ inspectionDetails: {...} }`.
        const record = (result && (result.data ?? result.inspectionDetails ?? result)) || null;
        if (!record) throw new Error("No inspection found for this ID.");
        hydrateFormFromApi(record);
        setIsDirty(false);
        setRecordLoading(false);
      })
      .catch((err) => {
        console.error("getInspectionDetails failed", err);
        setLoadError(err?.message || "Couldn't load this inspection.");
        setRecordLoading(false);
      });
  }, [inspectionGenIdParam, referenceNoParam, hydrateFormFromApi]);

  useEffect(() => {
    if (makesLoading) return; // wait until master data is loaded so make/model/variant cascades resolve correctly
    loadRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [makesLoading, loadAttempt]);

  /* ---- make -> model -> variant cascade ---- */
  const handleSelectMake = (item: ComboOpt) => {
    setMake({ text: item.name, code: item.name });
    setModel({ text: "", code: "" });
    setVariant({ text: "", code: "" });
    setModels([]);
    setModelsLoading(true);
    simulateFetch((MODELS_BY_MAKE[item.name] || []).map((m) => ({ name: m }))).then((list) => {
      setModels(list);
      setModelsLoading(false);
    });
    markDirty();
  };
  const handleSelectModel = (item: ComboOpt) => {
    setModel({ text: item.name, code: item.name });
    setVariant({ text: "", code: "" });
    setVariants([]);
    setVariantsLoading(true);
    simulateFetch((VARIANTS_BY_MODEL[item.name] || GENERIC_VARIANTS).map((v) => ({ name: v }))).then((list) => {
      setVariants(list);
      setVariantsLoading(false);
    });
    markDirty();
  };
  const handleModelTextChange = (text: string) => {
  setModel({
    text,
    code: "",
  });

  setVariant({
    text: "",
    code: "",
  });

  const matchedModel = Object.keys(VARIANTS_BY_MODEL).find(
    (name) => name.toLowerCase() === text.trim().toLowerCase()
  );

  if (matchedModel) {
    setVariantsLoading(true);

    simulateFetch(
      (VARIANTS_BY_MODEL[matchedModel] || GENERIC_VARIANTS).map((v) => ({
        name: v,
      }))
    ).then((list) => {
      setVariants(list);
      setVariantsLoading(false);
    });
  } else {
    // Manual / unknown model
    // Keep Variant usable and allow user to type manually
    setVariants(
      GENERIC_VARIANTS.map((v) => ({
        name: v,
      }))
    );
    setVariantsLoading(false);
  }

  markDirty();
};
  const handleSelectVariant = (item: ComboOpt) => {
    setVariant({ text: item.name, code: item.name });
    markDirty();
  };

  /* ---- assigning bank <-> hpa bank sync ---- */
  const linked = (assignmentSource === "Bank" || assignmentSource === "Insurer") && hypothecation && sameAsAssigningBank;
  useEffect(() => {
    if (linked) {
      const source = assignmentSource === "Bank" ? assigningBank : insuranceCompany;
      setHpaBank(source);
    }
  }, [linked, assigningBank, insuranceCompany, assignmentSource]);

  /* ---- registration number ---- */
  const regBoxWidth = Math.max(168, Math.min(260, 46 + regNo.length * 9.6));

  /* ---- generic validation helpers ---- */
  const validateChassis = (v: string) => {
    const clean = v.toUpperCase().replace(/[IOQ]/g, "");
    setChassisNo(clean);
    setChassisStatus(clean.length === 0 ? null : /^[A-HJ-NPR-Z0-9]{17}$/.test(clean) ? "valid" : "invalid");
    markDirty();
  };
  const validateEngine = (v: string) => {
    const clean = v.toUpperCase().replace(/[IOQ]/g, "");
    setEngineNo(clean);
    setEngineStatus(clean.length === 0 ? null : /^[A-HJ-NPR-Z0-9]{5,10}$/.test(clean) ? "valid" : "invalid");
    markDirty();
  };
  const validatePhone = (v: string) => {
    const clean = v.replace(/[^0-9]/g, "").slice(0, 10);
    setOwnerPhone(clean);
    setOwnerPhoneStatus(clean.length === 0 ? null : /^[6-9][0-9]{9}$/.test(clean) ? "valid" : "invalid");
    markDirty();
  };
  const validateYear = (v: string) => {
    setManufYear(v);
    const y = parseInt(v, 10);
    const currentYear = new Date().getFullYear();
    setManufYearStatus(isNaN(y) ? null : y >= currentYear - 50 && y <= currentYear ? "valid" : "invalid");
    markDirty();
  };

  /* ---- conditionals ---- */
  const showBodyType = vehicleCategory !== "Two-Wheeler";
  const showSameBankRow = (assignmentSource === "Bank" || assignmentSource === "Insurer") && hypothecation;

  /* ---- save changes (update) ---- */
  const scrollToRef = (ref: React.RefObject<HTMLElement>) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSaveChanges = async () => {
    const errs: Record<string, boolean> = {};

    if (!assignmentDateDisplay.trim()) errs.assignmentDate = true;
    if (!assignmentTime.trim()) errs.assignmentTime = true;
    if (!ownerName.trim()) { errs.ownerName = true; setOwnerNameStatus("invalid"); }
    if (!regNo.trim()) errs.regNo = true;
    if (!regDateDisplay.trim()) errs.regDate = true;
    if (!chassisNo.trim()) errs.chassisNo = true;
    if (!engineNo.trim()) errs.engineNo = true;
    if (!manufYear.trim()) errs.manufYear = true;
    if (!fuelType) errs.fuelType = true;
    if (!colour) errs.colour = true;
    if (!odometer.trim()) errs.odometer = true;
    if (showBodyType && !bodyType) errs.bodyType = true;
   if (!make.text.trim()) errs.make = true;
if (!model.text.trim()) errs.model = true;

    if (assignmentDateDisplay && !isValidDisplayDate(assignmentDateDisplay)) { errs.assignmentDate = true; setAssignmentDateStatus("invalid"); }
    if (regDateDisplay && !isValidDisplayDate(regDateDisplay)) { errs.regDate = true; setRegDateStatus("invalid"); }

    if (assignmentSource === "Insurer" && !insuranceCompany.code) errs.insuranceCompany = true;
    if (assignmentSource === "Bank" && !assigningBank.text.trim()) errs.assigningBank = true;
    if (hypothecation && !hpaBank.code) errs.hpaBank = true;

    if (!branchName.trim()) { errs.branch = true; setBranchTouched(true); }
    if (!surveyorName.trim()) { errs.surveyor = true; setSurveyorTouched(true); }
    if (!backOfficerName.trim()) { errs.backOfficer = true; setBackOfficerTouched(true); }

    setRequiredErrors(errs);

    if (Object.keys(errs).length > 0) {
      if (errs.branch || errs.surveyor || errs.backOfficer) {
        toast("Please select a branch, surveyor and back officer.");
        return;
      }
      if (errs.ownerName) { scrollToRef(secOwnerRef); ownerNameInputRef.current?.focus(); }
      else if (errs.regNo || errs.regDate || errs.insuranceCompany || errs.assigningBank || errs.hpaBank) scrollToRef(secRegRef);
      else if (errs.assignmentDate || errs.assignmentTime) scrollToRef(secCaseRef);
      else scrollToRef(secVehicleRef);
      toast("Please complete the highlighted fields.");
      return;
    }

    setSavingApi(true);
    try {
      const payload = buildApiPayload();
      console.log("State inspectionGenId =", inspectionGenId);
      console.log("Payload =", payload);
      console.log("Payload inspectionGenId =", inspectionGenId);
      const result = await callSaveInspectionApi(payload);
      const returnedId =
        (result && (result.metaData?.inspectionGenId ?? result.inspectionGenId)) ?? inspectionGenId;
      if (returnedId) setInspectionGenId(Number(returnedId));
      setIsDirty(false);
      toast("Inspection details updated successfully.");
    } catch (err) {
      console.error("saveInspectionDetails failed", err);
      toast("Couldn't reach the save API — check that it's running and reachable.");
    } finally {
      setSavingApi(false);
    }
  };

  /* ---- discard local edits, reload the saved record from the API ---- */
  const handleDiscardChanges = () => {
    setLoadAttempt((n) => n + 1);
    toast("Reloaded the saved values from the server.");
  };

  /* ============================================================
     RENDER — loading / error states
     ============================================================ */
  if (!inspectionGenIdParam) {
    return (
      <div className="if-app">
        <style>{CSS}</style>
        <div className="center-screen">
          <h2>No inspection selected</h2>
          <p>Open this page with an inspection ID in the URL, e.g. <code>/inspection/view?inspectionGenId=123</code>.</p>
        </div>
      </div>
    );
  }

  if (recordLoading) {
    return (
      <div className="if-app">
        <style>{CSS}</style>
        <div className="center-screen">
          <span className="big-spinner" />
          <h2>Loading inspection…</h2>
          <p>Fetching details for inspection #{inspectionGenIdParam}.</p>
        </div>
      </div>
    );
  }

  if (loadError && loadError !== "no-id") {
    return (
      <div className="if-app">
        <style>{CSS}</style>
        <div className="center-screen">
          <h2>Couldn't load this inspection</h2>
          <p>{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={() => setLoadAttempt((n) => n + 1)}>
            <IconReset />Try Again
          </button>
        </div>
      </div>
    );
  }

  /* ============================================================
     RENDER — form
     ============================================================ */
  return (
    <div className="if-app">
      <style>{CSS}</style>

      <div className="view-header">
        <div>
          <div className="view-header-title">Inspection #{inspectionGenId ?? inspectionGenIdParam}</div>
          <div className="view-header-sub">Review and edit the details below, then save your changes.</div>
        </div>
        {isDirty ? (
          <span className="unsaved-badge"><span className="dot" />Unsaved changes</span>
        ) : (
          <span className="saved-badge">✓ Up to date</span>
        )}
      </div>

      <div className="layout-grid">
        <div className="main-col">

          <div className="section-nav">
            {[
              { id: "sec-case", label: "Case" },
              { id: "sec-owner", label: "Owner" },
              { id: "sec-reg", label: "VAHAN" },
              { id: "sec-vehicle", label: "Vehicle" },
            ].map((s) => (
              <div
                key={s.id}
                className={"nav-chip" + (activeNav === s.id ? " active" : "")}
                onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                {s.label}
              </div>
            ))}
          </div>

          {/* DATE & TIME OF ASSIGNMENT */}
          <div className="datetime-strip">
            <span className="icon"><IconCalendar /></span>
            <div style={{ flex: 1 }}>
              <div className="dt-label">Date &amp; Time of Assignment<span className="req">*</span></div>
              <div className="dt-fields">
                <DateField
                  value={assignmentDateDisplay}
                  status={requiredErrors.assignmentDate ? "invalid" : assignmentDateStatus}
                  onChange={(disp) => { setAssignmentDateDisplay(disp); setAssignmentDateStatus(null); }}
                  onBlurValidate={(disp) => {
                    if (disp === "") { setAssignmentDateStatus(null); return; }
                    if (!isValidDisplayDate(disp)) { setAssignmentDateStatus("invalid"); return; }
                    setAssignmentDateStatus("valid");
                    markDirty();
                  }}
                  maxISO={nowParts().date}
                />
                <input
                  type="time"
                  className="mono-input"
                  value={assignmentTime}
                  onChange={(e) => { setAssignmentTime(e.target.value); markDirty(); }}
                />
              </div>
            </div>
            <div className="live-clock">
              <span>{clock.display}</span>
              <b>{clock.clock}</b>
            </div>
          </div>

          {/* SECTION 1: CASE & ASSIGNMENT */}
          <div className="card" id="sec-case" ref={secCaseRef}>
            <h2 className="accent-primary"><IconCase />Case &amp; Assignment<span className="num">01</span></h2>

            <div className="row-2">
              <div className="field">
                <label>Case Type<span className="req">*</span></label>
                <Segmented options={["Pre-Inspection", "Valuation"]} value={caseType} onChange={(v) => { setCaseType(v as CaseType); markDirty(); }} />
              </div>
              <div className="field">
                <label>Assignment Source<span className="req">*</span></label>
                <Segmented
                  options={["Insurer", "Owner", "Bank"]}
                  value={assignmentSource}
                  onChange={(v) => { setAssignmentSource(v as AssignmentSource); markDirty(); }}
                />
              </div>
            </div>

            <div className="field">
              <label>Vehicle Category<span className="req">*</span></label>
              <Segmented
                options={categories}
                value={vehicleCategory}
                loading={categoriesLoading}
                loadingLabel="Loading categories from database…"
                onChange={(v) => { setVehicleCategory(v); markDirty(); }}
              />

              {/* Insurer path */}
              <div className={"cond" + (assignmentSource === "Insurer" ? " open" : "")}>
                <div className="cond-inner">
                  <div className="row-insurer-toggle">
                    {assignmentSource === "Insurer" && (
                      <ComboBox
                        label="Insurance Company"
                        required
                        items={insurers}
                        combo={insuranceCompany}
                        disabled={insurersLoading}
                        invalid={!!requiredErrors.insuranceCompany}
                        errorMsg="Please select an insurer."
                        placeholder={insurersLoading ? "Loading insurers…" : "e.g. NIC, NIA…"}
                        onTextChange={(t) => setInsuranceCompany({ text: t, code: "", address: "" })}
                        onSelect={(it) => { setInsuranceCompany({ text: `${it.code} — ${it.name}`, code: it.code || it.name, address: it.address || "" }); markDirty(); }}
                      />
                    )}
                    <div className="field yn-row" style={{ paddingBottom: 8 }}>
                      <label style={{ fontSize: 10.5 }}>Prev. insured?</label>
                      <button
                        type="button"
                        className="switch"
                        aria-checked={previouslyInsured}
                        onClick={() => { setPreviouslyInsured((v) => !v); markDirty(); }}
                      >
                        <span className="switch-track"><span className="switch-thumb" /></span>
                        <span className="switch-label">{previouslyInsured ? "Yes" : "No"}</span>
                      </button>
                    </div>
                  </div>

                  <div className={"cond" + (previouslyInsured ? " open" : "")}>
                    <div className="cond-inner">
                      <ComboBox
                        label="Previous Insurer"
                        items={insurers}
                        combo={previousInsurer}
                        disabled={insurersLoading}
                        placeholder={insurersLoading ? "Loading insurers…" : "e.g. NIC, NIA…"}
                        onTextChange={(t) => setPreviousInsurer({ text: t, code: "" })}
                        onSelect={(it) => { setPreviousInsurer({ text: `${it.code} — ${it.name}`, code: it.code || it.name }); markDirty(); }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bank path */}
              <div className={"cond" + (assignmentSource === "Bank" ? " open" : "")}>
                <div className="cond-inner">
                  {assignmentSource === "Bank" && (
                    <div className="row-3">
                      <div className={"field" + (requiredErrors.assigningBank && !assigningBank.text.trim() ? " invalid" : "")}>
                        <label>Bank / NBFC Name<span className="req">*</span></label>
                        <input
                          type="text"
                          placeholder="e.g. HDFC Bank Ltd."
                          value={assigningBank.text}
                          onChange={(e) => {
                            const v = e.target.value;
                            setAssigningBank((prev) => ({ ...prev, text: v, code: v }));
                            markDirty();
                          }}
                        />
                        <div className="error-msg">Please enter the bank / NBFC name.</div>
                      </div>

                      <div className="field">
                        <label>Bank Address</label>
                        <input
                          type="text"
                          placeholder="Branch address"
                          value={assigningBank.address || ""}
                          onChange={(e) => {
                            const v = e.target.value;
                            setAssigningBank((prev) => ({ ...prev, address: v }));
                            markDirty();
                          }}
                        />
                      </div>

                      <div className="field">
                        <label>IFSC Code</label>
                        <input
                          type="text"
                          className="mono-input"
                          placeholder="e.g. HDFC0001234"
                          value={assigningBank.ifsc || ""}
                          onChange={(e) => {
                            const v = e.target.value.toUpperCase();
                            setAssigningBank((prev) => ({ ...prev, ifsc: v }));
                            markDirty();
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <YesNoSwitch
              label="Hypothecation"
              checked={hypothecation}
              onChange={(v) => { setHypothecation(v); markDirty(); }}
              style={{ marginTop: 14 }}
            />

            <div className={"cond" + (hypothecation ? " open" : "")}>
              <div className="cond-inner">
                {showSameBankRow && (
                  <label className="same-bank">
                    <input
                      type="checkbox"
                      checked={sameAsAssigningBank}
                      onChange={(e) => { setSameAsAssigningBank(e.target.checked); markDirty(); }}
                    />
                    Hypothecating bank is the same as the assigning bank
                  </label>
                )}
                <ComboBox
                  label="Hypothecating Bank / NBFC"
                  required
                  items={banks}
                  combo={hpaBank}
                  disabled={banksLoading || linked}
                  invalid={!!requiredErrors.hpaBank}
                  errorMsg="Please select the hypothecating bank / NBFC."
                  placeholder={linked ? "Same as assigning bank" : banksLoading ? "Loading banks…" : "e.g. SBI, HDFC…"}
                  onTextChange={(t) => setHpaBank({ text: t, code: "" })}
                  onSelect={(it) => { setHpaBank({ text: `${it.code} — ${it.name}`, code: it.code || it.name }); markDirty(); }}
                />
                {(assignmentSource === "Bank" || assignmentSource === "Insurer") && (
                  <p className="hint">The financing bank can differ from the assigning bank — both are captured separately.</p>
                )}
              </div>
            </div>

          </div>

          {/* SECTION 2: OWNER DETAILS */}
          <div className="card" id="sec-owner" ref={secOwnerRef}>
            <h2 className="accent-magenta"><IconUser />Owner Details<span className="num">02</span></h2>

            <div className="row-name-phone">
              <div className={"field" + (requiredErrors.ownerName || ownerNameStatus === "invalid" ? " invalid" : ownerNameStatus === "valid" ? " valid" : "")}>
                <label>Registered Owner Name<span className="req">*</span></label>
                <input
                  ref={ownerNameInputRef}
                  type="text"
                  placeholder="As per RC / registration certificate"
                  value={ownerName}
                  onChange={(e) => { setOwnerName(e.target.value); markDirty(); }}
                  onBlur={() => setOwnerNameStatus(ownerName.trim().length > 0 ? "valid" : "invalid")}
                />
                <div className="error-msg">Enter the owner's name.</div>
              </div>
              <div className={"field" + (ownerPhoneStatus === "invalid" ? " invalid" : ownerPhoneStatus === "valid" ? " valid" : "")}>
                <label>Phone</label>
                <input
                  type="tel"
                  className="mono-input"
                  maxLength={10}
                  placeholder="10-digit"
                  value={ownerPhone}
                  onChange={(e) => validatePhone(e.target.value)}
                />
                <div className="error-msg">Enter a valid 10-digit number.</div>
              </div>
              <div className="field">
                <label>Address</label>
                <textarea
                  placeholder="Full postal address"
                  rows={2}
                  value={ownerAddress}
                  onChange={(e) => { setOwnerAddress(e.target.value); markDirty(); }}
                />
              </div>
            </div>

          </div>

          {/* SECTION 3: VAHAN SEARCH */}
          <div className="card" id="sec-reg" ref={secRegRef}>
            <h2 className="accent-cyan">
              Registration Details
              <span className="num">03</span>
            </h2>

            <div className="row-3">

              {/* Registration Number */}
              <div
                className={
                  "field" +
                  (requiredErrors.regNo || regNoStatus === "invalid"
                    ? " invalid"
                    : regNoStatus === "valid"
                      ? " valid"
                      : "")
                }
              >
                <label>
                  Registration Number<span className="req">*</span>
                </label>

                <input
                  type="text"
                  className="mono-input"
                  maxLength={13}
                  placeholder="e.g. UP14AB1234"
                  autoComplete="off"
                  value={regNo}
                  onChange={(e) => {
                    setRegNo(e.target.value.toUpperCase());
                    markDirty();
                  }}
                />
              </div>

              {/* Temporary Registration Number */}
              <div className="field">
                <label>Temp. Registration Number</label>

                <input
                  type="text"
                  className="mono-input"
                  placeholder="e.g. T1122AB1234"
                  value={tempRegNo}
                  onChange={(e) => {
                    setTempRegNo(e.target.value);
                    markDirty();
                  }}
                />
              </div>

              {/* Registration Date */}
              <div
                className={
                  "field" +
                  (requiredErrors.regDate || regDateStatus === "invalid"
                    ? " invalid"
                    : regDateStatus === "valid"
                      ? " valid"
                      : "")
                }
              >
                <label>
                  Registration Date<span className="req">*</span>
                </label>

                <DateField
                  value={regDateDisplay}
                  status={requiredErrors.regDate ? "invalid" : regDateStatus}
                  onChange={(disp) => {
                    setRegDateDisplay(disp);
                    setRegDateStatus(null);
                  }}
                  onBlurValidate={(disp) => {
                    if (disp === "") {
                      setRegDateStatus(null);
                      return;
                    }

                    if (!isValidDisplayDate(disp)) {
                      setRegDateStatus("invalid");
                      return;
                    }

                    setRegDateStatus("valid");
                    markDirty();
                  }}
                  maxISO={nowParts().date}
                />
              </div>

            </div>
          </div>

          {/* SECTION 4: VEHICLE SPECIFICATIONS */}
          <div className="card" id="sec-vehicle" ref={secVehicleRef}>
            <h2 className="accent-amber"><IconCar />Vehicle Specifications<span className="num">04</span></h2>

            <div className={"field" + (requiredErrors.chassisNo || chassisStatus === "invalid" ? " invalid" : chassisStatus === "valid" ? " valid" : "")}>
              <label>Chassis Number (VIN)<span className="req">*</span></label>
              <input
                type="text"
                className="mono-input"
                maxLength={17}
                placeholder="17 characters — no I, O, Q"
                value={chassisNo}
                onChange={(e) => validateChassis(e.target.value)}
              />
              <div className="error-msg">VIN must be exactly 17 characters (no I, O, Q).</div>
            </div>

            <div className="row-2">
              <div className={"field" + (requiredErrors.engineNo || engineStatus === "invalid" ? " invalid" : engineStatus === "valid" ? " valid" : "")}>
                <label>Engine / Motor No.<span className="req">*</span></label>
                <input
                  type="text"
                  className="mono-input"
                  placeholder="As stamped on engine block"
                  value={engineNo}
                  onChange={(e) => validateEngine(e.target.value)}
                />
                <div className="error-msg">Enter a valid engine number (no I, O, Q).</div>
              </div>
              <div className={"field" + (requiredErrors.odometer ? " invalid" : "")}>
                <label>Odometer Reading<span className="req">*</span></label>
                <div className="suffix-field">
                  <input
                    type="number"
                    className="mono-input"
                    placeholder="e.g. 21452"
                    value={odometer}
                    onChange={(e) => { setOdometer(e.target.value); markDirty(); }}
                  />
                  <span className="suffix-label">Km</span>
                </div>
                <div className="error-msg">This field is required.</div>
              </div>
            </div>

            <div className="row-make-model-variant-year">
              <ComboBox
                label="Make"
                required
                items={makes}
                combo={make}
                disabled={makesLoading}
                invalid={!!requiredErrors.make}
                errorMsg="Please select from the list."
                placeholder={makesLoading ? "Loading makes…" : "Search…"}
                onTextChange={(t) => setMake({ text: t, code: "" })}
                onSelect={handleSelectMake}
              />
              <ComboBox
  label="Model"
  required
  items={models}
  combo={model}
  disabled={modelsLoading}
  invalid={!!requiredErrors.model}
  errorMsg="Please enter a model."
  placeholder={modelsLoading ? "Loading models…" : "Search or type..."}
  onTextChange={(t) => {
    setModel({ text: t, code: "" });
    markDirty();
  }}
  onSelect={handleSelectModel}
/>
              <ComboBox
                label="Variant"
                items={variants}
                combo={variant}
                disabled={variantsLoading }
                placeholder={!model.code ? "Pick a model first" : variantsLoading ? "Loading variants…" : "Search…"}
                onTextChange={(t) => setVariant({ text: t, code: "" })}
                onSelect={handleSelectVariant}
              />
              <div className={"field" + (requiredErrors.manufYear || manufYearStatus === "invalid" ? " invalid" : manufYearStatus === "valid" ? " valid" : "")}>
                <label>Year<span className="req">*</span></label>
                <input
                  type="number"
                  className="mono-input"
                  value={manufYear}
                  onChange={(e) => validateYear(e.target.value)}
                />
                <div className="error-msg">Up to current year.</div>
              </div>
            </div>

            <div className="row-3">
              {showBodyType && (
               <ComboBox
  label="Body Type"
  required
  items={BODY_TYPES.map((b) => ({ name: b }))}
  combo={{
    text: bodyType,
    code: bodyType,
  }}
  invalid={!!requiredErrors.bodyType}
  errorMsg="Please enter a body type."
  placeholder="Search or type..."
  onTextChange={(value) => {
    setBodyType(value);
    markDirty();
  }}
  onSelect={(item) => {
    setBodyType(item.name);
    markDirty();
  }}
/>
              )}
             <ComboBox
  label="Fuel Type"
  required
  items={FUEL_TYPES.map((f) => ({ name: f }))}
  combo={{
    text: fuelType,
    code: fuelType,
  }}
  invalid={!!requiredErrors.fuelType}
  errorMsg="Please enter a fuel type."
  placeholder="Search or type..."
  onTextChange={(value) => {
    setFuelType(value);
    markDirty();
  }}
  onSelect={(item) => {
    setFuelType(item.name);
    markDirty();
  }}
/>
             <ComboBox
  label="Colour"
  required
  items={COLOURS.map((c) => ({ name: c }))}
  combo={{
    text: colour,
    code: colour,
  }}
  invalid={!!requiredErrors.colour}
  errorMsg="Please enter a colour."
  placeholder="Search or type..."
  onTextChange={(value) => {
    setColour(value);
    markDirty();
  }}
  onSelect={(item) => {
    setColour(item.name);
    markDirty();
  }}
/>
            </div>
          </div>

          <p className="required-note">Fields marked <span className="req">*</span> are required before changes can be saved.</p>

        </div>{/* /main-col */}

        {/* RIGHT SIDEBAR */}
        <aside className="sidebar-col">
          <div className="side-card">
            <div className={"field" + (requiredErrors.branch && !branchName ? " invalid" : "")}>
              <label>Branch<span className="req">*</span></label>
              <select
                className="select-branch"
                value={branchName}
                onChange={(e) => handleBranchChange(e.target.value)}
              >
                <option value="">Select Branch</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
              {requiredErrors.branch && !branchName && <div className="error-msg">Branch selection is required.</div>}
            </div>

            <div className={"field" + (requiredErrors.surveyor && !surveyorName ? " invalid" : "")}>
              <label>Surveyor Name<span className="req">*</span></label>
              <select
                className="select-teal"
                value={surveyorName}
                onChange={(e) => handleSurveyorChange(e.target.value)}
                disabled={!selectedBranchId || surveyorsLoading}
              >
                <option value="">
                  {surveyorsLoading ? "Loading surveyors…" : !selectedBranchId ? "Select branch first" : "Select Surveyor"}
                </option>
                {surveyorOptions.map((s) => (
                  <option key={s.regId} value={s.fullName}>{s.fullName}</option>
                ))}
              </select>
              {requiredErrors.surveyor && !surveyorName && <div className="error-msg">Surveyor selection is required.</div>}
            </div>

            <div className="field">
              <label>Surveyor Mobile</label>
              <input type="text" className="readonly-field" value={surveyorMobile} readOnly placeholder="e.g. 9876543210" />
            </div>

            <div className="field">
              <label>Surveyor Email</label>
              <input type="email" className="readonly-field" value={surveyorEmail} readOnly placeholder="Auto-populated when surveyor is selected" />
            </div>

            <div className={"field" + (requiredErrors.backOfficer && !backOfficerName ? " invalid" : "")}>
              <label>Back Officer<span className="req">*</span></label>
              <select
                className="select-teal"
                value={backOfficerName}
                onChange={(e) => handleBackOfficerChange(e.target.value)}
                disabled={!selectedBranchId || backOfficersLoading}
              >
                <option value="">
                  {backOfficersLoading ? "Loading officers…" : !selectedBranchId ? "Select branch first" : "Select Back Officer"}
                </option>
                {backOfficerOptions.map((o) => (
                  <option key={o.regId} value={o.fullName}>{o.fullName}</option>
                ))}
              </select>
              {requiredErrors.backOfficer && !backOfficerName && <div className="error-msg">Back Officer selection is required.</div>}
            </div>

            <div className="field">
              <label>Back Officer Mobile</label>
              <input type="text" className="readonly-field" value={backOfficerMobile} readOnly placeholder="e.g. 9988776655" />
            </div>

            <div className="field">
              <label>Back Officer Email</label>
              <input type="email" className="readonly-field" value={backOfficerEmail} readOnly placeholder="Auto-populated when back officer is selected" />
            </div>

            <button
              type="button"
              className="btn btn-side-edit"
              onClick={() => { setSidebarEditMode((v) => !v); markDirty(); }}
            >
              {sidebarEditMode ? (<><IconSave />Save</>) : (<><IconEdit />Edit</>)}
            </button>
          </div>

          <div className="side-card">
            <div className="side-card-head">
              <h3>Comments &amp; Notes</h3>
              <span className="note-count">{notes.length} {notes.length === 1 ? "note" : "notes"}</span>
            </div>

            <div className="note-compose">
              <textarea
                className="note-textarea"
                placeholder="Add important notes, observations, or follow-up actions here…"
                value={newNoteText}
                maxLength={500}
                onChange={(e) => setNewNoteText(e.target.value)}
                rows={4}
              />
              <div className="note-charcount">{newNoteText.length}/500</div>
            </div>
            <button
              type="button"
              className="btn btn-add-note"
              disabled={!newNoteText.trim()}
              onClick={handleAddNote}
            >
              Add Note
            </button>

            {notes.length > 0 ? (
              <div className="note-list">
                {notes.map((n) => (
                  <div key={n.id} className="note-item">
                    <div className="note-item-head">
                      <span className="note-tag">Note</span>
                      <div className="note-item-meta">
                        <span>{n.timestamp}</span>
                        <button type="button" className="note-remove" onClick={() => handleRemoveNote(n.id)} title="Remove this note">
                          <IconClose />
                        </button>
                      </div>
                    </div>
                    <p>{n.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="note-empty">
                <p>No notes added yet</p>
                <p className="note-empty-sub">Add your first note above</p>
              </div>
            )}
          </div>
        </aside>

      </div>{/* /layout-grid */}

      {/* FOOTER */}
      <div className="footer-bar">
        <div className="footer-inner">
          <button type="button" className="btn btn-footer-outline" onClick={() => { setSidebarEditMode((v) => !v); markDirty(); }}>
            <IconEdit />Edit
          </button>
          <div className="footer-actions">
            <button type="button" className="btn btn-footer-reset" onClick={handleDiscardChanges} disabled={savingApi}>
              <IconReset />Discard Changes
            </button>
            <button type="button" className="btn btn-footer-create" onClick={handleSaveChanges} disabled={savingApi}>
              {savingApi ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>



      <div className={"toast" + (toastMsg ? " show" : "")}>{toastMsg}</div>
    </div>
  );
}

/* ============================================================
   STYLES (shared visual language with the create page, plus a few
   additions for the load/error screens and the header badges)
   ============================================================ */
const CSS = `
.if-app{
  --bg:#F5F4FC; --card:#FFFFFF; --ink:#181B2E; --ink-soft:#5B5F76; --ink-faint:#9598AC;
  --line:#E3E0F3; --line-soft:#EEECFA;
  --primary:#5B4FE8; --primary-dark:#4636C7; --primary-wash:#EFEDFC;
  --cyan:#06AED4; --cyan-dark:#0B8AAE; --cyan-wash:#E1F6FB;
  --magenta:#D6409F; --magenta-wash:#FBE7F3;
  --amber:#DB8B12; --amber-wash:#FCF0DA;
  --green:#12B76A; --green-wash:#E7F9EF;
  --red:#F04438; --red-wash:#FDEAE8;
  --plate-yellow:#FFD23F; --plate-ev:#1E9E51; --plate-code-blue:#0B2E6B;
  --radius-card:14px; --radius-field:8px;
  --font-display:'Space Grotesk', sans-serif; --font-body:'Inter', sans-serif; --font-mono:'IBM Plex Mono', monospace;

  width:100%;margin:0 auto;padding:16px 16px 108px;
  background:
    radial-gradient(1000px 380px at 12% -10%, rgba(91,79,232,.08), transparent 60%),
    radial-gradient(900px 360px at 100% 0%, rgba(6,174,212,.06), transparent 55%),
    var(--bg);
  color:var(--ink); font-family:var(--font-body); -webkit-font-smoothing:antialiased;
  position:relative;
  min-height:100vh;
}
.if-app *{box-sizing:border-box;}

.if-app .view-header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap;}
.if-app .view-header-title{font-family:var(--font-display);font-size:15px;font-weight:700;color:var(--ink);}
.if-app .view-header-sub{font-size:11px;color:var(--ink-faint);margin-top:2px;}
.if-app .unsaved-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:var(--amber);background:var(--amber-wash);padding:5px 11px;border-radius:20px;}
.if-app .unsaved-badge .dot{width:6px;height:6px;border-radius:50%;background:var(--amber);}
.if-app .saved-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:var(--green);background:var(--green-wash);padding:5px 11px;border-radius:20px;}

.if-app .center-screen{min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;padding:40px 20px;}
.if-app .center-screen .big-spinner{width:34px;height:34px;border:3px solid var(--line);border-top-color:var(--primary);border-radius:50%;animation:if-spin .8s linear infinite;}
.if-app .center-screen h2{font-family:var(--font-display);font-size:16px;margin:0;color:var(--ink);}
.if-app .center-screen p{font-size:12.5px;color:var(--ink-faint);margin:0;max-width:360px;}
.if-app .center-screen code{font-family:var(--font-mono);background:var(--line-soft);padding:1px 6px;border-radius:5px;}
.if-app .center-screen .btn{margin-top:4px;}

.if-app .section-nav{position:sticky;top:0;z-index:30;background:rgba(217, 213, 240, 0.85);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:8px 0 10px;display:flex;gap:5px;border-bottom:1px solid var(--line);margin-bottom:14px;}
.if-app .nav-chip{flex:1;text-align:center;font-family:var(--font-display);font-size:10.5px;font-weight:600;color:var(--ink-faint);padding:6px 4px;border-radius:20px;cursor:pointer;border:1px solid transparent;transition:color .2s ease, background .2s ease;}
.if-app .nav-chip.active{color:var(--primary-dark);background:var(--primary-wash);border-color:var(--primary);}

.if-app .datetime-strip{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--primary);border-radius:var(--radius-card);padding:12px 16px;margin-bottom:14px;}
.if-app .datetime-strip .icon{color:var(--primary);flex-shrink:0;}
.if-app .dt-label{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-faint);margin-bottom:5px;}
.if-app .dt-fields{display:flex;gap:8px;flex:1;flex-wrap:wrap;}
.if-app .dt-fields .date-field{width:128px;}
.if-app .dt-fields input[type=time]{max-width:150px;}
.if-app .live-clock{margin-left:auto;text-align:right;font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);white-space:nowrap;}
.if-app .live-clock b{display:block;font-size:14px;color:var(--primary-dark);font-weight:600;}
@media (max-width:520px){ .if-app .live-clock{display:none;} }

.if-app .card{background:var(--card);border:1px solid var(--line);border-left:4px solid var(--line);border-radius:var(--radius-card);padding:18px 18px 20px;margin-bottom:14px;scroll-margin-top:58px;box-shadow:0 1px 3px rgba(24,27,46,.04);}
.if-app #sec-case{border-left-color:var(--primary);}
.if-app #sec-owner{border-left-color:var(--magenta);}
.if-app #sec-reg{border-left-color:var(--cyan);}
.if-app #sec-vehicle{border-left-color:var(--amber);}
.if-app .card h2{font-family:var(--font-display);font-size:13.5px;font-weight:700;margin:0 0 14px;display:flex;align-items:center;gap:7px;}
.if-app .card h2 .num{font-family:var(--font-mono);font-size:10px;border-radius:5px;padding:2px 6px;margin-left:auto;}
.if-app .accent-primary .icon{color:var(--primary);} .if-app .accent-primary .num{color:var(--primary-dark);background:var(--primary-wash);}
.if-app .accent-magenta .icon{color:var(--magenta);} .if-app .accent-magenta .num{color:var(--magenta);background:var(--magenta-wash);}
.if-app .accent-cyan .icon{color:var(--cyan-dark);} .if-app .accent-cyan .num{color:var(--cyan-dark);background:var(--cyan-wash);}
.if-app .accent-amber .icon{color:var(--amber);} .if-app .accent-amber .num{color:var(--amber);background:var(--amber-wash);}

.if-app .field{margin-bottom:12px;} .if-app .field:last-child{margin-bottom:0;}
.if-app .field label{display:block;font-size:11.5px;font-weight:600;color:var(--ink-soft);margin-bottom:5px;letter-spacing:.01em;}
.if-app .field label .req{color:var(--red);margin-left:2px;}
.if-app .field .hint{font-size:10.8px;color:var(--ink-faint);margin-top:4px;}
.if-app .field .error-msg{font-size:10.8px;color:var(--red);margin-top:4px;display:none;}
.if-app .field.invalid .error-msg{display:block;}
.if-app .field.invalid input,.if-app .field.invalid select{border-color:var(--red) !important;background:var(--red-wash);}
.if-app .field.valid input{border-color:var(--green);}

.if-app input[type=text],.if-app input[type=tel],.if-app input[type=number],.if-app input[type=date],.if-app input[type=time],
.if-app textarea,.if-app select{width:100%;font-family:var(--font-body);font-size:13px;color:var(--ink);background:#FCFBFF;border:1px solid var(--line);border-radius:var(--radius-field);padding:8px 10px;outline:none;transition:border-color .15s ease, box-shadow .15s ease;height:36px;}
.if-app textarea{height:auto;min-height:44px;padding-top:8px;resize:vertical;}
.if-app input:focus,.if-app select:focus,.if-app textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-wash);}
.if-app input:disabled,.if-app select:disabled{opacity:.6;cursor:not-allowed;}
.if-app .mono-input{font-family:var(--font-mono);letter-spacing:.03em;}

.if-app .row-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.if-app .row-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;}
.if-app .row-name-phone{
    display:grid;
    grid-template-columns:2fr 1fr 2fr;
    gap:10px;
    align-items:start;
}

.if-app .row-name-phone .field{
    width:100%;
}

.if-app .row-make-model-variant-year{display:grid;grid-template-columns:1.2fr 1.2fr 1.1fr 84px;gap:10px;}
.if-app .row-insurer-toggle{display:grid;grid-template-columns:1fr 120px;gap:10px;align-items:end;}
@media (max-width:560px){
  .if-app .row-2, .if-app .row-3, .if-app .row-make-model-variant-year, .if-app .row-insurer-toggle{grid-template-columns:1fr 1fr;}
  .if-app .row-name-phone{grid-template-columns:1fr;}
}
@media (max-width:400px){ .if-app .row-3, .if-app .row-make-model-variant-year{grid-template-columns:1fr 1fr;} }

.if-app .segmented{position:relative;display:flex;background:#F0EEFA;border:1px solid var(--line);border-radius:10px;padding:3px;gap:0;min-height:36px;}
.if-app .seg-thumb{position:absolute;top:3px;bottom:3px;left:3px;width:0;background:var(--primary);border-radius:7px;transition:transform .25s cubic-bezier(.4,0,.2,1), width .25s cubic-bezier(.4,0,.2,1);z-index:0;}
.if-app .seg-btn{position:relative;z-index:1;flex:1;border:none;background:transparent;font-family:var(--font-display);font-size:11.5px;font-weight:600;color:var(--ink-soft);padding:8px 4px;border-radius:7px;cursor:pointer;transition:color .2s ease;}
.if-app .seg-btn.active{color:#fff;}
.if-app .seg-loading{font-size:11.5px;color:var(--ink-faint);padding:8px 4px;display:flex;align-items:center;gap:7px;}
.if-app .seg-loading .spinner{width:11px;height:11px;border:2px solid var(--line);border-top-color:var(--primary);border-radius:50%;animation:if-spin .7s linear infinite;}

.if-app .yn-row{display:flex;align-items:center;justify-content:space-between;gap:10px;}
.if-app .yn-row label{margin-bottom:0;}
.if-app .switch{display:flex;align-items:center;gap:8px;background:none;border:none;cursor:pointer;padding:0;}
.if-app .switch-track{width:36px;height:20px;border-radius:999px;background:#DAD5EC;position:relative;transition:background .2s ease;}
.if-app .switch-thumb{position:absolute;top:2.5px;left:2.5px;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s ease;}
.if-app .switch[aria-checked="true"] .switch-track{background:var(--green);}
.if-app .switch[aria-checked="true"] .switch-thumb{transform:translateX(16px);}
.if-app .switch-label{font-family:var(--font-display);font-size:12px;font-weight:700;width:24px;text-align:left;}
.if-app .switch[aria-checked="true"] .switch-label{color:var(--green);}
.if-app .switch[aria-checked="false"] .switch-label{color:var(--ink-faint);}

.if-app .cond{max-height:0;overflow:hidden;opacity:0;transition:max-height .28s ease, opacity .22s ease, margin .28s ease;margin-top:0;}
.if-app .cond.open{max-height:600px;opacity:1;margin-top:10px;overflow:visible;}
.if-app .cond-inner{border-left:2px solid var(--line-soft);padding-left:12px;}

.if-app .combo{position:relative;}
.if-app .combo-list{position:absolute;top:calc(100% + 4px);left:0;right:0;background:#fff;border:1px solid var(--line);border-radius:8px;box-shadow:0 10px 26px rgba(24,27,46,.14);max-height:200px;overflow-y:auto;z-index:20;display:none;}
.if-app .combo-list.open{display:block;}
.if-app .combo-opt{padding:7px 11px;font-size:12.5px;cursor:pointer;display:flex;gap:7px;align-items:baseline;}
.if-app .combo-opt:hover{background:var(--primary-wash);}
.if-app .combo-opt .code{font-family:var(--font-mono);font-size:10px;color:var(--primary-dark);background:var(--primary-wash);padding:1px 5px;border-radius:4px;flex-shrink:0;}
.if-app .combo-empty{padding:9px 11px;font-size:12px;color:var(--ink-faint);}

.if-app .same-bank{display:flex;align-items:center;gap:7px;font-size:11.5px;color:var(--ink-soft);margin-bottom:8px;cursor:pointer;}
.if-app .same-bank input{width:14px;height:14px;accent-color:var(--primary);}

.if-app .reg-row{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;}
.if-app .btn{font-family:var(--font-display);font-weight:600;font-size:12px;border-radius:8px;padding:9px 14px;border:1px solid transparent;cursor:pointer;white-space:nowrap;transition:opacity .15s ease, transform .05s ease, background .15s ease;display:inline-flex;align-items:center;gap:6px;height:36px;}
.if-app .btn:active{transform:translateY(1px);}
.if-app .btn:disabled{opacity:.42;cursor:not-allowed;}
.if-app .btn-primary{background:var(--primary);color:#fff;}
.if-app .btn-primary:hover:not(:disabled){background:var(--primary-dark);}
.if-app .btn-cyan{background:#fff;color:var(--cyan-dark);border-color:var(--cyan);}
.if-app .btn-cyan:hover:not(:disabled){background:var(--cyan-wash);}
.if-app .btn-outline{background:#fff;color:var(--ink-soft);border-color:var(--line);}

.if-app .reg-input-wrap{position:relative;width:168px;min-width:168px;transition:width .12s ease;}
.if-app .reg-input-wrap input{position:relative;z-index:1;width:100%;color:transparent;caret-color:var(--ink);background:#FCFBFF;}
.if-app .reg-input-wrap input::placeholder{color:var(--ink-faint);opacity:1;}
.if-app .reg-highlight{position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;display:flex;align-items:center;padding:8px 10px;height:36px;font-family:var(--font-mono);font-size:13px;letter-spacing:.03em;white-space:pre;overflow:hidden;}
.if-app .reg-highlight .hl-code{color:var(--plate-code-blue);font-weight:700;}
.if-app .reg-highlight .hl-rest{color:var(--ink);}

.if-app .rto-strip{margin-top:8px;display:none;align-items:center;gap:8px;font-size:11.5px;color:var(--ink-soft);}
.if-app .rto-strip.show{display:flex;}
.if-app .rto-strip .dot{width:6px;height:6px;border-radius:50%;background:var(--green);}

.if-app .fetch-status{margin-top:8px;font-size:11.5px;display:none;align-items:center;gap:7px;flex-wrap:wrap;}
.if-app .fetch-status.show{display:flex;}
.if-app .fetch-status.loading{color:var(--ink-soft);}
.if-app .fetch-status.done{color:var(--green);}
.if-app .fetch-status .spinner{width:11px;height:11px;border:2px solid var(--line);border-top-color:var(--cyan);border-radius:50%;animation:if-spin .7s linear infinite;}
@keyframes if-spin{to{transform:rotate(360deg);}}
.if-app .review-link{background:none;border:none;color:var(--amber);font-weight:600;font-size:11.5px;cursor:pointer;text-decoration:underline;padding:0;}

.if-app .vahan-preview{max-height:0;overflow:hidden;opacity:0;transition:max-height .3s ease, opacity .25s ease, margin .3s ease;}
.if-app .vahan-preview.open{max-height:260px;opacity:1;margin-top:10px;}
.if-app .vp-inner{background:var(--cyan-wash);border:1px solid #BFEBF4;border-radius:10px;padding:12px 14px;}
.if-app .vp-badge{display:inline-flex;align-items:center;gap:5px;font-family:var(--font-display);font-size:11px;font-weight:700;color:var(--green);background:var(--green-wash);border-radius:20px;padding:3px 10px;margin-bottom:9px;}
.if-app .vp-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;}
.if-app .vp-label{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--cyan-dark);font-weight:700;}
.if-app .vp-value{display:block;font-family:var(--font-mono);font-size:12.5px;color:var(--ink);margin-top:1px;}
@media (max-width:420px){.if-app .vp-grid{grid-template-columns:1fr;}}

.if-app .plate-wrap{display:flex;align-items:center;gap:12px;margin-top:10px;}
.if-app .plate{background:#fff;border:3px solid var(--ink);border-radius:5px;padding:5px 10px;display:flex;align-items:center;gap:5px;box-shadow:inset 0 0 0 1.5px #fff, 0 1px 3px rgba(0,0,0,.18);}
.if-app .plate.cat-commercial,.if-app .plate.cat-taxi{background:var(--plate-yellow);}
.if-app .plate.cat-ev{background:var(--plate-ev);border-color:#0E5C2E;}
.if-app .plate.cat-ev .plate-text{color:#fff;}
.if-app .plate.cat-ev .plate-text .hl-rest{color:#fff;}
.if-app .plate.cat-ev .badge{color:#fff;border-color:#fff;}
.if-app .plate.cat-two-wheeler{padding:4px 8px;}
.if-app .plate .badge{font-family:var(--font-mono);font-size:7px;font-weight:700;color:var(--primary-dark);border:1.4px solid var(--primary-dark);border-radius:50%;width:17px;height:17px;display:flex;align-items:center;justify-content:center;line-height:1;}
.if-app .plate .plate-text{font-family:var(--font-mono);font-weight:600;font-size:14.5px;letter-spacing:.08em;color:var(--ink);}
.if-app .plate .plate-text .hl-code{color:var(--plate-code-blue);}
.if-app .plate .plate-text .hl-rest{color:inherit;}
.if-app .plate.cat-two-wheeler .plate-text{font-size:11px;}
.if-app .plate-caption{font-size:10.8px;color:var(--ink-faint);}

.if-app .toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);background:var(--ink);color:#fff;font-size:12.5px;padding:10px 18px;border-radius:9px;opacity:0;pointer-events:none;transition:opacity .25s ease, transform .25s ease;z-index:100;box-shadow:0 10px 30px rgba(0,0,0,.25);}
.if-app .toast.show{opacity:1;transform:translate(-50%,0);pointer-events:auto;}

.if-app .footer-bar{position:fixed;bottom:0;left:0;right:0;background:var(--card);border-top:1px solid var(--line);padding:11px 16px;display:flex;align-items:center;justify-content:space-between;z-index:40;box-shadow:0 -2px 10px rgba(24,27,46,.05);}
.if-app .footer-inner{max-width:100%;margin:0 auto;width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;}
.if-app .footer-actions{display:flex;gap:8px;}
.if-app .btn-footer-outline{background:#fff;color:var(--ink-soft);border-color:var(--line);}
.if-app .btn-footer-outline:hover{background:var(--line-soft);}
.if-app .btn-footer-reset{background:#fff;color:var(--red);border-color:#F6B6AF;}
.if-app .btn-footer-reset:hover{background:var(--red-wash);}
.if-app .btn-footer-create{background:#C0392B;color:#fff;}
.if-app .btn-footer-create:hover{background:#A6301F;}

/* ---- two-column layout ---- */
.if-app .layout-grid{display:flex;align-items:flex-start;gap:16px;}
.if-app .main-col{flex:1;min-width:0;}
.if-app .sidebar-col{width:260px;flex-shrink:0;display:flex;flex-direction:column;gap:16px;position:sticky;top:58px;}
@media (max-width:680px){
  .if-app .sidebar-col{width:220px;}
}
@media (max-width:540px){
  .if-app .layout-grid{flex-direction:column;}
  .if-app .sidebar-col{width:100%;position:static;}
}

/* ---- sidebar cards ---- */
.if-app .side-card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius-card);padding:14px 16px 16px;box-shadow:0 1px 3px rgba(24,27,46,.04);}
.if-app .side-card .field{margin-bottom:12px;}
.if-app .side-card .field:last-of-type{margin-bottom:0;}
.if-app .select-branch{width:100%;font-family:var(--font-body);font-size:13px;font-weight:600;color:#fff;background:#1E3A8A;border:1px solid #1E3A8A;border-radius:var(--radius-field);padding:8px 10px;height:36px;outline:none;cursor:pointer;}
.if-app .select-branch:hover{background:#16296B;}
.if-app .select-teal{width:100%;font-family:var(--font-body);font-size:13px;font-weight:600;color:var(--cyan-dark);background:var(--cyan-wash);border:1px solid var(--cyan);border-radius:var(--radius-field);padding:8px 10px;height:36px;outline:none;cursor:pointer;}
.if-app .select-teal:disabled{opacity:.55;cursor:not-allowed;}
.if-app .readonly-field{width:100%;font-family:var(--font-body);font-size:13px;color:var(--ink-soft);background:var(--line-soft);border:1px solid var(--line);border-radius:var(--radius-field);padding:8px 10px;height:36px;cursor:not-allowed;}
.if-app .readonly-field::placeholder{color:var(--ink-faint);}
.if-app .btn-side-edit{width:100%;justify-content:center;margin-top:4px;background:#1E3A8A;color:#fff;}
.if-app .btn-side-edit:hover{background:#16296B;}

.if-app .side-card-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}
.if-app .side-card-head h3{font-family:var(--font-display);font-size:13px;font-weight:700;margin:0;color:var(--ink);}
.if-app .note-count{font-size:10.5px;font-weight:600;color:var(--ink-faint);background:var(--line-soft);padding:3px 9px;border-radius:20px;}
.if-app .note-compose{position:relative;}
.if-app .note-textarea{width:100%;font-family:var(--font-body);font-size:12.5px;color:var(--ink);background:#FCFBFF;border:1px solid var(--line);border-radius:var(--radius-field);padding:9px 10px 20px;outline:none;resize:none;height:auto;transition:border-color .15s ease;}
.if-app .note-textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-wash);}
.if-app .note-charcount{position:absolute;right:8px;bottom:7px;font-size:10px;color:var(--ink-faint);}
.if-app .btn-add-note{width:100%;justify-content:center;margin-top:8px;background:var(--line-soft);color:var(--ink-faint);border-color:var(--line);}
.if-app .btn-add-note:not(:disabled){background:var(--primary);color:#fff;border-color:var(--primary);}
.if-app .btn-add-note:not(:disabled):hover{background:var(--primary-dark);}
.if-app .note-list{margin-top:14px;display:flex;flex-direction:column;gap:9px;max-height:280px;overflow-y:auto;}
.if-app .note-item{border-left:3px solid var(--primary);background:var(--primary-wash);border-radius:0 8px 8px 0;padding:8px 10px;}
.if-app .note-item-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;}
.if-app .note-tag{font-size:10px;font-weight:700;color:var(--primary-dark);background:#fff;padding:2px 7px;border-radius:5px;}
.if-app .note-item-meta{display:flex;align-items:center;gap:8px;font-size:10px;color:var(--ink-faint);}
.if-app .note-remove{background:none;border:none;color:var(--red);cursor:pointer;padding:2px;display:flex;border-radius:4px;}
.if-app .note-remove:hover{background:var(--red-wash);}
.if-app .note-item p{margin:0;font-size:12px;color:var(--ink-soft);white-space:pre-wrap;word-break:break-word;line-height:1.45;}
.if-app .note-empty{margin-top:14px;text-align:center;padding:22px 10px;border:1.5px dashed var(--line);border-radius:10px;}
.if-app .note-empty p{margin:0;font-size:12px;color:var(--ink-faint);}
.if-app .note-empty-sub{margin-top:3px !important;font-size:10.8px !important;}

.if-app .modal-backdrop{position:fixed;inset:0;background:rgba(24,27,46,.5);display:none;align-items:flex-end;justify-content:center;z-index:60;}
.if-app .modal-backdrop.show{display:flex;}
@media (min-width:640px){.if-app .modal-backdrop{align-items:center;}}
.if-app .modal{background:var(--card);width:100%;max-width:580px;max-height:82vh;border-radius:16px 16px 0 0;display:flex;flex-direction:column;overflow:hidden;animation:if-modal-in .25s ease;}
@media (min-width:640px){.if-app .modal{border-radius:16px;}}
@keyframes if-modal-in{from{transform:translateY(24px);opacity:0;}to{transform:translateY(0);opacity:1;}}
.if-app .modal-head{padding:16px 20px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;}
.if-app .modal-head h3{font-family:var(--font-display);font-size:14.5px;margin:0 0 2px;}
.if-app .modal-head p{margin:0;font-size:11.5px;color:var(--ink-faint);}
.if-app .modal-close{background:none;border:none;font-size:19px;color:var(--ink-faint);cursor:pointer;line-height:1;}
.if-app .modal-body{padding:4px 20px 10px;overflow-y:auto;flex:1;}
.if-app .vrow{display:grid;grid-template-columns:104px 1fr 1fr 70px;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line-soft);font-size:12px;}
.if-app .vrow:last-child{border-bottom:none;}
.if-app .vrow .vfield{font-weight:600;color:var(--ink-soft);}
.if-app .vrow .ventered,.if-app .vrow .vvahan{font-family:var(--font-mono);font-size:11.5px;word-break:break-word;}
.if-app .vrow .ventered{color:var(--ink);}
.if-app .vrow .vvahan{color:var(--cyan-dark);}
.if-app .vrow.mismatch .ventered{color:var(--red);text-decoration:line-through;text-decoration-color:var(--red);opacity:.7;}
.if-app .vstatus{font-size:10px;font-weight:700;text-align:center;padding:3px 0;border-radius:5px;}
.if-app .vstatus.match{background:var(--green-wash);color:var(--green);}
.if-app .vstatus.mismatch-btn{background:var(--amber-wash);color:var(--amber);border:none;cursor:pointer;}
.if-app .vhead-row{display:grid;grid-template-columns:104px 1fr 1fr 70px;gap:8px;padding:9px 0 7px;font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-faint);border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--card);}
.if-app .modal-foot{padding:12px 20px 16px;border-top:1px solid var(--line);display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;}
.if-app .mismatch-count{font-size:11px;color:var(--amber);font-weight:600;align-self:center;margin-right:auto;}

.if-app .flagged{position:relative;}
.if-app .flagged input,.if-app .flagged select{border-left:3px solid var(--amber) !important;background:var(--amber-wash);}
.if-app .flag-note{font-size:10.5px;color:var(--amber);margin-top:3px;display:flex;align-items:center;gap:5px;}
.if-app .flag-note button{background:none;border:none;color:var(--amber);text-decoration:underline;cursor:pointer;font-size:10.5px;padding:0;}

.if-app .date-field{position:relative;}
.if-app .date-field input.date-text{padding-right:32px;}
.if-app .date-pick-btn{position:absolute;right:5px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--ink-faint);cursor:pointer;padding:4px;display:flex;border-radius:5px;}
.if-app .date-pick-btn:hover{color:var(--primary);background:var(--primary-wash);}
.if-app .date-native-hidden{position:absolute;opacity:0;width:1px;height:1px;left:6px;top:6px;pointer-events:none;border:none;padding:0;}

.if-app .suffix-field{position:relative;}
.if-app .suffix-field input{padding-right:36px;}
.if-app .suffix-field .suffix-label{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-family:var(--font-mono);font-size:12px;color:var(--ink-faint);pointer-events:none;}

.if-app .add-link{background:none;border:none;color:var(--primary-dark);font-size:11.5px;font-weight:600;cursor:pointer;padding:0;text-decoration:underline;}
.if-app .required-note{font-size:10.8px;color:var(--ink-faint);margin:12px 0 0;text-align:center;}
`;