import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {API_BASE_URL} from '../../api-constants/baseUrls';
import { useNavigate } from "react-router-dom";

import IntelligentCopy from "../components/IntelligentCopy/IntelligentCopy";
const AI_API_BASE_URL = window.location.protocol === 'https:'
  ? `${window.location.protocol}//${window.location.hostname}:8001`
  : 'http://localhost:8001';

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
const VEHICLE_CATEGORIES_MASTER = ["Private Car", "Taxi", "Commercial", "Two Wheeler","Three Wheeler","Misc"];

// const INSURERS: ComboOpt[] = [
//   { code: "NIC", name: "National Insurance Co." },
//   { code: "NIA", name: "New India Assurance" },
//   { code: "UIIC", name: "United India Insurance" },
//   { code: "OIC", name: "Oriental Insurance Co." },
//   { code: "ICICIL", name: "ICICI Lombard" },
//   { code: "HDFCERGO", name: "HDFC Ergo General Insurance" },
//   { code: "BAGIC", name: "Bajaj Allianz General Insurance" },
//   { code: "TATAAIG", name: "Tata AIG General Insurance" },
//   { code: "RGICL", name: "Reliance General Insurance" },
//   { code: "SBIG", name: "SBI General Insurance" },
// ];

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
      .filter((it) => (it.code ? `${it.code} ${it.name}` : it.name
      ).toLowerCase().includes(q))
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
function EditableComboBox({
  label,
  required,
  items,
  value,
  placeholder,
  invalid,
  errorMsg,
  onChange,
}: {
  label: string;
  required?: boolean;
  items: string[];
  value: string;
  placeholder?: string;
  invalid?: boolean;
  errorMsg?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = value.toLowerCase().trim();

    if (!q) return items.slice(0, 40);

    return items
      .filter((item) => item.toLowerCase().includes(q))
      .slice(0, 40);
  }, [items, value]);

  return (
    <div className={"field combo" + (invalid ? " invalid" : "")}>
      <label>
        {label}
        {required && <span className="req">*</span>}
      </label>

      <input
        type="text"
        className="combo-input"
        autoComplete="off"
        placeholder={placeholder || "Select or type..."}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onBlur={() => {
          setTimeout(() => setOpen(false), 120);
        }}
      />

      <div className={"combo-list" + (open ? " open" : "")}>
        {filtered.length === 0 ? (
          <div className="combo-empty">
            No matches — you can type your own value.
          </div>
        ) : (
          filtered.map((item, index) => (
            <div
              key={index}
              className="combo-opt"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(item);
                setOpen(false);
              }}
            >
              {item}
            </div>
          ))
        )}
      </div>

      {invalid && errorMsg && (
        <div className="error-msg">{errorMsg}</div>
      )}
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
   DRAFT PERSISTENCE (saved to localStorage on "Create Case")
   ============================================================ */
const CASE_DRAFT_STORAGE_KEY = "inspectionForm:caseDraft";

interface SavedCaseData {
  caseType: CaseType;
  assignmentSource: AssignmentSource;
  vehicleCategory: string;
  previouslyInsured: boolean;
  hypothecation: boolean;
  assignmentDateDisplay: string;
  assignmentTime: string;
  ownerName: string;
  ownerPhone: string;
  ownerAddress: string;
  insuranceCompany: ComboState;
  previousInsurer: ComboState;
  assigningBank: ComboState;
  hpaBank: ComboState;
  sameAsAssigningBank: boolean;
  regNo: string;
  regDateDisplay: string;
  chassisNo: string;
  engineNo: string;
  odometer: string;
  manufYear: string;
  make: ComboState;
  model: ComboState;
  variant: ComboState;
  bodyType: string;
  fuelType: string;
  colour: string;
}

/* ============================================================
   BACKEND API INTEGRATION
   Endpoint used for BOTH create and update — the backend decides
   which one to do based on whether metaData.inspectionGenId is
   present (falsy/absent => create a new record, present => update
   the existing one).
   ============================================================ */
const SAVE_INSPECTION_URL = `${API_BASE_URL}/inspection/saveInspectionDetails`;

const GET_INSURER_DETAILS_URL =
  `${API_BASE_URL}/defineDataIntimation/getInsurerAllDetails?abbreviation=`;

// Fetches the live insurer master list and maps it to the { code, name }
// shape ComboBox expects. `abbreviation` -> code, `insurer` -> display name.
async function fetchInsurerOptions(): Promise<ComboOpt[]> {
  const res = await fetch(GET_INSURER_DETAILS_URL);
  if (!res.ok) {
    throw new Error(`Failed to load insurers (HTTP ${res.status})`);
  }
  const json = await res.json();
  const rows: any[] = Array.isArray(json?.data) ? json.data : [];
  return rows
    .filter((row) => row.abbreviation && row.insurer)

    .map((row) => ({ code: row.abbreviation, name: row.insurer, address: row.address || "" }));
}
const companyGenId = localStorage.getItem('companyGenId') || '';
const GET_BRANCH_DETAILS_URL =
  `${API_BASE_URL}/defineDataIntimation/getBranchMasterDetails?companyGenId=${companyGenId}&branchName=`;

// Fetches the live branch master list and maps it to the { id, name }
// shape the branch <select> expects. `branchGenId` -> id, `branchName` -> name.
async function fetchBranchOptions(): Promise<BranchOpt[]> {
  const res = await fetch(GET_BRANCH_DETAILS_URL);
  if (!res.ok) {
    throw new Error(`Failed to load branches (HTTP ${res.status})`);
  }
  const json = await res.json();
  const rows: any[] = Array.isArray(json?.data) ? json.data : [];
  return rows
    .filter((row) => row.branchGenId != null && row.branchName)
    .map((row) => ({ id: row.branchGenId, name: row.branchName }));
}

const GET_USERS_BY_BRANCH_URL = `${API_BASE_URL}/registration/getUserByBranch`;

// Fetches surveyors / back-officers registered under a branch.
// professionalType must match exactly what the API expects: "Surveyor" or "back-office".
async function fetchStaffByBranch(
  branchId: number,
  professionalType: "Surveyor" | "back-office"
): Promise<StaffOpt[]> {
  const url = `${GET_USERS_BY_BRANCH_URL}?branchId=${branchId}&companyGenId=${companyGenId}&professionalType=${professionalType}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load ${professionalType} list (HTTP ${res.status})`);
  }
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
// UI label -> backend enum value. Adjust these two maps if your
// backend expects different strings/codes.
const CASE_TYPE_API_MAP: Record<CaseType, string> = {
  "Pre-Inspection": "Fresh Inspection",
  "Valuation": "Valuation",
};
const ASSIGNMENT_SOURCE_API_MAP: Record<AssignmentSource, string> = {
  Insurer: "Ins",
  Owner: "Own",
  Bank: "Bk",
};

// ComboBox selections are stored as "CODE — Name" once picked from
// the list (see onSelect handlers below). This pulls just the
// human-readable name back out for the payload.
function comboDisplayName(combo: ComboState): string {
  if (!combo || !combo.text) return "";
  const idx = combo.text.indexOf(" — ");
  return idx >= 0 ? combo.text.slice(idx + 3) : combo.text;
}

// Combines a DD/MM/YYYY display date with an optional HH:MM (24h)
// time into an ISO-ish "YYYY-MM-DDTHH:MM:SS" string the API expects.
function toISODateTime(dateDisplay: string, time24?: string): string {
  const iso = displayToISO(dateDisplay);
  if (!iso) return "";
  const t = time24 && /^\d{2}:\d{2}$/.test(time24) ? time24 : "00:00";
  return `${iso}T${t}:00`;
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

// Raw POST to the save/update endpoint. Throws on a non-2xx response
// so callers can catch and show a toast.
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
export default function InspectionForm() {
  /* ---- top-level case state ---- */
  const [caseType, setCaseType] = useState<CaseType>("Pre-Inspection");
  const [assignmentSource, setAssignmentSource] = useState<AssignmentSource>("Insurer");
  const [vehicleCategory, setVehicleCategory] = useState("");
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);
  const [previouslyInsured, setPreviouslyInsured] = useState(false);
  const [hypothecation, setHypothecation] = useState(false);

  /* ---- date/time ---- */
  const n0 = useRef(nowParts()).current;
  const [assignmentDateDisplay, setAssignmentDateDisplay] = useState(isoToDisplay(n0.date));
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

  const [insuranceCompany, setInsuranceCompany] = useState<ComboState>({ text: "", code: "" });
  const [previousInsurer, setPreviousInsurer] = useState<ComboState>({ text: "", code: "" });
  const [assigningBank, setAssigningBank] = useState<ComboState>({ text: "", code: "" });
  const [hpaBank, setHpaBank] = useState<ComboState>({ text: "", code: "" });
  const [sameAsAssigningBank, setSameAsAssigningBank] = useState(true);

  /* ---- VAHAN / reg no ---- */
  const [regNo, setRegNo] = useState("");
  const [regNoStatus, setRegNoStatus] = useState<Status>(null);
  const [tempRegOpen, setTempRegOpen] = useState(false);
  const [tempRegNo, setTempRegNo] = useState("");
  const [regDateDisplay, setRegDateDisplay] = useState("");
  const [regDateStatus, setRegDateStatus] = useState<Status>(null);

  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [vahanRecord, setVahanRecord] = useState<VahanRecord | null>(null);
  const [fetching, setFetching] = useState(false);
  const [fetchDone, setFetchDone] = useState<{ mismatches: number } | null>(null);

  const [diffs, setDiffs] = useState<VahanDiff[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});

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
  // Non-null once a record has been saved successfully — its presence
  // is what turns the next "Create Claim Reference" click into an
  // update instead of a fresh insert.
  const [inspectionGenId, setInspectionGenId] = useState<number | null>(null);
  const [savingApi, setSavingApi] = useState(false);

  /* ---- misc UI ---- */
  const [requiredErrors, setRequiredErrors] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState("");
  const [draftText, setDraftText] = useState("Draft saved");
  const [draftShow, setDraftShow] = useState(true);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeNav, setActiveNav] = useState("sec-case");

  const secCaseRef = useRef<HTMLDivElement>(null);
  const secOwnerRef = useRef<HTMLDivElement>(null);
  const secRegRef = useRef<HTMLDivElement>(null);
  const secVehicleRef = useRef<HTMLDivElement>(null);
  const ownerNameInputRef = useRef<HTMLInputElement>(null);

  const [successModalOpen, setSuccessModalOpen] = useState(false);
const [successInfo, setSuccessInfo] = useState<{ refId: string | number; isUpdate: boolean } | null>(null);
const navigate = useNavigate();
const [extractAiOpen, setExtractAiOpen] = useState(false);//abhi
const [extractAiFile, setExtractAiFile] = useState<File | null>(null);//abhi
const fileInputRef = useRef<HTMLInputElement>(null);
const [aiExtractLoading, setAiExtractLoading] = useState(false);
const [aiExtractError, setAiExtractError] = useState("");
const [aiExtractedFields, setAiExtractedFields] = useState<
  { key: string; value: string }[]
>([]);
const aiStreamRef = useRef<EventSource | null>(null);
  /* ---- initial master data loads ---- */
  useEffect(() => {
    simulateFetch(VEHICLE_CATEGORIES_MASTER).then((cats) => {
      setCategories(cats);
      setVehicleCategory(cats[0]);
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
  }, []);

  const flashDraftSaved = useCallback(() => {
    setDraftText("Saving…");
    setDraftShow(false);
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      setDraftText("Draft saved");
      setDraftShow(true);
    }, 500);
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

    // reset surveyor + back officer whenever branch changes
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

    flashDraftSaved();
  };

  const handleSurveyorChange = (name: string) => {
    setSurveyorName(name);
    setSurveyorTouched(true);
    const staff = surveyorOptions.find((s) => s.fullName === name);
    if (staff) {
      setSurveyorMobile(staff.phoneNo);
      setSurveyorEmail(staff.emailId);
    }
    flashDraftSaved();
  };

  const handleBackOfficerChange = (name: string) => {
    setBackOfficerName(name);
    setBackOfficerTouched(true);
    const staff = backOfficerOptions.find((s) => s.fullName === name);
    if (staff) {
      setBackOfficerMobile(staff.phoneNo);
      setBackOfficerEmail(staff.emailId);
    }
    flashDraftSaved();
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
    flashDraftSaved();
  };

  const handleRemoveNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  /* ---- save current form values to localStorage ---- */
  const buildSavedCaseData = useCallback((): SavedCaseData => ({
    caseType,
    assignmentSource,
    vehicleCategory,
    previouslyInsured,
    hypothecation,
    assignmentDateDisplay,
    assignmentTime,
    ownerName,
    ownerPhone,
    ownerAddress,
    insuranceCompany,
    previousInsurer,
    assigningBank,
    hpaBank,
    sameAsAssigningBank,
    regNo,
    regDateDisplay,
    chassisNo,
    engineNo,
    odometer,
    manufYear,
    make,
    model,
    variant,
    bodyType,
    fuelType,
    colour,
  }), [
    caseType, assignmentSource, vehicleCategory, previouslyInsured, hypothecation,
    assignmentDateDisplay, assignmentTime, ownerName, ownerPhone, ownerAddress,
    insuranceCompany, previousInsurer, assigningBank, hpaBank, sameAsAssigningBank,
    regNo, regDateDisplay, chassisNo, engineNo, odometer, manufYear,
    make, model, variant, bodyType, fuelType, colour,
  ]);

  const saveCaseDraft = useCallback(() => {
    try {
      localStorage.setItem(CASE_DRAFT_STORAGE_KEY, JSON.stringify(buildSavedCaseData()));
    } catch (e) {
      console.error("Failed to save case data", e);
    }
  }, [buildSavedCaseData]);

  /* ---- build the request body for POST /inspection/saveInspectionDetails ----
     Note on the "assigning bank" field: the rendered ComboBox for both the
     Insurer and Bank assignment sources is `insuranceCompany` (the separate
     `assigningBank` combo exists in state but its input is currently
     commented out in the JSX). This picks whichever one actually has a
     value so the payload isn't empty regardless of which path is active. */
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
  assigningBankIfscVal = " "; // insurer ke liye IFSC applicable nahi
} else if (assignmentSource === "Bank") {
  assigningBankCode = assigningBank.text;
  assigningBankNameVal = assigningBank.text;
  assigningBankAddressVal = assigningBank.address || "";
  assigningBankIfscVal = assigningBank.ifsc || "";
}
// Owner ke case me sab blank hi rahenge — sirf hypothecation applicable hai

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
        createdDate: inspectionGenId ? undefined : nowISO,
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

  /* ---- restore saved values (runs once master data is ready, so make/model/variant lists can be rebuilt) ---- */
  const restoreCaseDraft = useCallback((data: SavedCaseData) => {
    setCaseType(data.caseType);
    setAssignmentSource(data.assignmentSource);
    setVehicleCategory(data.vehicleCategory);
    setPreviouslyInsured(data.previouslyInsured);
    setHypothecation(data.hypothecation);
    setAssignmentDateDisplay(data.assignmentDateDisplay);
    setAssignmentDateStatus(data.assignmentDateDisplay ? "valid" : null);
    setAssignmentTime(data.assignmentTime);

    setOwnerName(data.ownerName);
    setOwnerNameStatus(data.ownerName ? "valid" : null);
    setOwnerPhone(data.ownerPhone);
    setOwnerPhoneStatus(data.ownerPhone ? "valid" : null);
    setOwnerAddress(data.ownerAddress);

    setInsuranceCompany(data.insuranceCompany);
    setPreviousInsurer(data.previousInsurer);
    setAssigningBank(data.assigningBank);
    setHpaBank(data.hpaBank);
    setSameAsAssigningBank(data.sameAsAssigningBank);

    setRegNo(data.regNo);
    setRegNoStatus(data.regNo.length === 0 ? null : data.regNo.length >= 8 ? "valid" : "invalid");
    setRegDateDisplay(data.regDateDisplay);
    setRegDateStatus(data.regDateDisplay ? "valid" : null);

    setChassisNo(data.chassisNo);
    setChassisStatus(data.chassisNo ? "valid" : null);
    setEngineNo(data.engineNo);
    setEngineStatus(data.engineNo ? "valid" : null);
    setOdometer(data.odometer);
    setManufYear(data.manufYear);
    setManufYearStatus(data.manufYear ? "valid" : null);
    setBodyType(data.bodyType);
    setFuelType(data.fuelType);
    setColour(data.colour);

    setMake(data.make);
    if (data.make.code) {
      setModelsLoading(true);
      simulateFetch((MODELS_BY_MAKE[data.make.code] || []).map((m) => ({ name: m }))).then((list) => {
        setModels(list);
        setModelsLoading(false);
        setModel(data.model);

        if (data.model.code) {
          setVariantsLoading(true);
          simulateFetch((VARIANTS_BY_MODEL[data.model.code] || GENERIC_VARIANTS).map((v) => ({ name: v }))).then((vlist) => {
            setVariants(vlist);
            setVariantsLoading(false);
            setVariant(data.variant);
          });
        }
      });
    }
  }, []);

 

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
    flashDraftSaved();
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
    flashDraftSaved();
  };
  const handleSelectVariant = (item: ComboOpt) => {
    setVariant({ text: item.name, code: item.name });
    flashDraftSaved();
  };
const handleMakeTextChange = (text: string) => {
  // User manually typing make
  setMake({
    text,
    code: "",
  });

  // Previous model/variant clear
  setModel({
    text: "",
    code: "",
  });

  setVariant({
    text: "",
    code: "",
  });

  // Check whether typed make exists in master
  const matchedMake = MAKES.find(
    (m) => m.toLowerCase() === text.trim().toLowerCase()
  );

  if (matchedMake) {
    setModelsLoading(true);

    simulateFetch(
      (MODELS_BY_MAKE[matchedMake] || []).map((m) => ({
        name: m,
      }))
    ).then((list) => {
      setModels(list);
      setModelsLoading(false);
    });
  } else {
    // Unknown/manual make → no dropdown options,
    // but Model will remain enabled
    setModels([]);
    setModelsLoading(false);
  }

  setVariants([]);
  setVariantsLoading(false);

  flashDraftSaved();
};


const handleModelTextChange = (text: string) => {
  // User manually typing model
  setModel({
    text,
    code: "",
  });

  // Clear old variant
  setVariant({
    text: "",
    code: "",
  });

  const matchedModel = Object.keys(VARIANTS_BY_MODEL).find(
    (m) => m.toLowerCase() === text.trim().toLowerCase()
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
    // Unknown/manual model → no dropdown options,
    // but Variant will remain enabled
    setVariants([]);
    setVariantsLoading(false);
  }

  flashDraftSaved();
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
  const rtoFull = formatRTO(regNo);

  const resetVahanFlow = () => {
    setSearched(false);
    setVahanRecord(null);
    setFetchDone(null);
    setSearching(false);
    setFetching(false);
  };

  const handleRegNoChange = (raw: string) => {
    const v = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
    setRegNo(v);
    resetVahanFlow();
    setRegNoStatus(v.length === 0 ? null : v.length >= 8 ? "valid" : "invalid");
    flashDraftSaved();
  };

  const doSearch = () => {
    setSearching(true);
    setSearched(false);
    setTimeout(() => {
      const record = mockVahanRecord(regNo);
      setVahanRecord(record);
      setSearched(true);
      setSearching(false);
      flashDraftSaved();
    }, 850);
  };

  const fieldGetters: Record<keyof VahanRecord, () => string> = {
    ownerName: () => ownerName,
    regDate: () => regDateDisplay,
    chassisNo: () => chassisNo,
    engineNo: () => engineNo,
    make: () => make.text,
    model: () => model.text,
    variant: () => variant.text,
    manufYear: () => manufYear,
    bodyType: () => bodyType,
    fuelType: () => fuelType,
    colour: () => colour,
  };

  const applyVahanField = (key: keyof VahanRecord, value: string) => {
    switch (key) {
      case "ownerName": setOwnerName(value); setOwnerNameStatus("valid"); break;
      case "regDate":
        setRegDateDisplay(value);
        setRegDateStatus(isValidDisplayDate(value) ? "valid" : "invalid");
        break;
      case "chassisNo": setChassisNo(value); setChassisStatus("valid"); break;
      case "engineNo": setEngineNo(value); setEngineStatus("valid"); break;
      case "make": setMake({ text: value, code: value }); break;
      case "model": setModel({ text: value, code: value }); break;
      case "variant": setVariant({ text: value, code: value }); break;
      case "manufYear": setManufYear(value); setManufYearStatus("valid"); break;
      case "bodyType": setBodyType(value); break;
      case "fuelType": setFuelType(value); break;
      case "colour": setColour(value); break;
    }
  };

  const doFetch = () => {
    if (!vahanRecord) return;
    setFetching(true);
    setTimeout(() => {
      const nextDiffs: VahanDiff[] = VAHAN_FIELDS.map(({ key, label }) => {
        const entered = fieldGetters[key]();
        const vahanVal = vahanRecord[key];
        const match = entered === "" ? null : normalize(entered) === normalize(vahanVal);
        return { key, label, entered, vahanVal, match };
      });
      const mismatches = nextDiffs.filter((d) => d.match === false).length;
      setDiffs(nextDiffs);
      setFetchDone({ mismatches });
      setFetching(false);

      if (mismatches) {
        setModalOpen(true);
      } else {
        nextDiffs.forEach((d) => { if (d.match === null) applyVahanField(d.key, d.vahanVal); });
        toast("VAHAN data applied — everything matched.");
      }
      flashDraftSaved();
    }, 700);
  };

  const resolveDiff = (idx: number) => {
    setDiffs((prev) => {
      const next = [...prev];
      const d = next[idx];
      applyVahanField(d.key, d.vahanVal);
      next[idx] = { ...d, match: true };
      setFlagged((f) => ({ ...f, [d.key]: false }));
      return next;
    });
  };

  const closeVahanModal = () => {
    setModalOpen(false);
    setFlagged((f) => {
      const nf = { ...f };
      diffs.forEach((d) => { if (d.match === false) nf[d.key] = true; });
      return nf;
    });
  };

  const applyAllVahan = () => {
    diffs.forEach((d) => { if (d.match !== true) applyVahanField(d.key, d.vahanVal); });
    setFlagged({});
    setDiffs((prev) => prev.map((d) => ({ ...d, match: true })));
    setModalOpen(false);
    toast("All VAHAN values applied.");
  };

  const keepAllEntries = () => {
    setFlagged((f) => {
      const nf = { ...f };
      diffs.forEach((d) => { if (d.match === false) nf[d.key] = true; });
      return nf;
    });
    setModalOpen(false);
    toast("Kept your entries — flagged fields remain for manual review.");
  };

  const mismatchRemaining = diffs.filter((d) => d.match === false).length;

  /* ---- generic validation helpers ---- */
  const validateChassis = (v: string) => {
    const clean = v.toUpperCase().replace(/[IOQ]/g, "");
    setChassisNo(clean);
    setChassisStatus(clean.length === 0 ? null : /^[A-HJ-NPR-Z0-9]{17}$/.test(clean) ? "valid" : "invalid");
    flashDraftSaved();
  };
  const validateEngine = (v: string) => {
    const clean = v.toUpperCase().replace(/[IOQ]/g, "");
    setEngineNo(clean);
    setEngineStatus(clean.length === 0 ? null : /^[A-HJ-NPR-Z0-9]{5,10}$/.test(clean) ? "valid" : "invalid");
    flashDraftSaved();
  };
  const validatePhone = (v: string) => {
    const clean = v.replace(/[^0-9]/g, "").slice(0, 10);
    setOwnerPhone(clean);
    setOwnerPhoneStatus(clean.length === 0 ? null : /^[6-9][0-9]{9}$/.test(clean) ? "valid" : "invalid");
    flashDraftSaved();
  };
  const validateYear = (v: string) => {
    setManufYear(v);
    const y = parseInt(v, 10);
    const currentYear = new Date().getFullYear();
    setManufYearStatus(isNaN(y) ? null : y >= currentYear - 50 && y <= currentYear ? "valid" : "invalid");
    flashDraftSaved();
  };

  const handleExtractAiVehicle = async () => {
  if (!extractAiFile) {
    setAiExtractError("Please select a vehicle document.");
    return;
  }

  setAiExtractLoading(true);
  setAiExtractError("");
  setAiExtractedFields([]);

  aiStreamRef.current?.close();

  try {
    const formData = new FormData();

    formData.append("images", extractAiFile);

    formData.append(
      "file_metadata",
      JSON.stringify({
        files: [
          {
            filename: extractAiFile.name,
            category: "vehicle",
            fields: [],
            pdf_type: null,
          },
        ],
      })
    );

    const response = await fetch(
      `${AI_API_BASE_URL}/api/v1/workflows/document_ocr`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`Document upload failed (${response.status})`);
    }

    const session = await response.json();

    if (!session.session_id) {
      throw new Error("OCR session ID not received.");
    }

    const eventSource = new EventSource(
      `${AI_API_BASE_URL}/api/v1/workflows/document_ocr/stream/${session.session_id}`
    );

    aiStreamRef.current = eventSource;

    const processOcrEvent = (payload: any) => {
      const fields = payload?.result?.fields || payload?.fields || [];

      if (!Array.isArray(fields)) return;

      setAiExtractedFields((previous) => {
        const updated = [...previous];

        fields.forEach((field: any) => {
          if (!field?.key) return;

          const index = updated.findIndex(
            (item) => item.key === field.key
          );

          const newField = {
            key: String(field.key),
            value: String(field.value ?? ""),
          };

          if (index >= 0) {
            updated[index] = newField;
          } else {
            updated.push(newField);
          }
        });

        return updated;
      });
    };

    eventSource.addEventListener("result", (event: MessageEvent) => {
      try {
        processOcrEvent(JSON.parse(event.data));
      } catch (error) {
        console.error("OCR result parsing error:", error);
      }
    });

    eventSource.addEventListener("done", (event: MessageEvent) => {
      try {
        if (event.data) {
          processOcrEvent(JSON.parse(event.data));
        }
      } catch (error) {
        console.error("OCR completion parsing error:", error);
      }

      eventSource.close();
      aiStreamRef.current = null;
      setAiExtractLoading(false);
    });

    eventSource.onerror = () => {
      eventSource.close();
      aiStreamRef.current = null;
      setAiExtractLoading(false);
      setAiExtractError("OCR stream connection failed. Please try again.");
    };

  } catch (error) {
    console.error("Extract AI Vehicle error:", error);

    setAiExtractError(
      error instanceof Error ? error.message : "Document extraction failed."
    );

    setAiExtractLoading(false);
  }
};
  // Kishore email start


const handleIntelligentCopyApply = (data: Record<string, string>) => {
  let appliedCount = 0;
  // Case Type
if (data.caseType?.trim()) {
  const value = data.caseType.trim().toLowerCase();

  const matched = ["Pre-Inspection", "Valuation"].find(
    (item) => item.toLowerCase() === value
  );

  if (matched) {
    setCaseType(matched as CaseType);
    appliedCount++;
  }
}

// Vehicle Category
if (data.vehicleCategory?.trim()) {
  const value = data.vehicleCategory.trim().toLowerCase();

  const matched = categories.find(
    (item) => item.trim().toLowerCase() === value
  );

  if (matched) {
    setVehicleCategory(matched);
    appliedCount++;
  }
}
// Vehicle Model
if (data.vehicleModel?.trim()) {
  const extractedModel = data.vehicleModel.trim();

  setModel({
    text: extractedModel,
    code: extractedModel,
  });

  setVariant({ text: "", code: "" });
  appliedCount++;
}
// Vehicle Variant
if (data.vehicleVariant?.trim()) {
  const extractedVariant = data.vehicleVariant.trim();

  setVariant({
    text: extractedVariant,
    code: extractedVariant,
  });

  appliedCount++;
}
// Vehicle Make
if (data.vehicleMake?.trim()) {
  handleMakeTextChange(data.vehicleMake.trim());
  appliedCount++;
}

  const getValue = (key: string) => data[key]?.trim() || "";

  // Registered Owner Name
  const name = getValue("insuredName");
  if (name) {
    setOwnerName(name);
    setOwnerNameStatus("valid");
    appliedCount++;
  }

  // Owner Mobile Number
  const mobile = getValue("mobileNumber");
  if (mobile) {
    validatePhone(mobile);
    appliedCount++;
  }

  // Owner Address
  const address = getValue("insuredAddress");
  if (address) {
    setOwnerAddress(address);
    appliedCount++;
  }

  // Vehicle Registration Number
  const vehicleNo = getValue("vehicleNumber");
  if (vehicleNo) {
    setRegNo(vehicleNo.toUpperCase());
    setRegNoStatus(null);
    appliedCount++;
  }

  // Chassis Number
  const chassis = getValue("chassisNumber");
  if (chassis) {
    setChassisNo(chassis.toUpperCase());
    setChassisStatus(null);
    appliedCount++;
  }

  // Engine / Motor Number
  const motor = getValue("motorNumber");
  if (motor) {
    setEngineNo(motor.toUpperCase());
    setEngineStatus(null);
    appliedCount++;
  }

  // Odometer Reading
  const odo = getValue("odometerReading");
  if (odo) {
    setOdometer(odo.replace(/[^0-9]/g, ""));
    appliedCount++;
  }

  // Manufacturing Year
  const year = getValue("manufacturingYear");
  if (year) {
    validateYear(year);
    appliedCount++;
  }

  // Body Type
  const body = getValue("bodyType");
  if (body) {
    setBodyType(body);
    appliedCount++;
  }

  // Fuel Type
  const fuel = getValue("fuelType");
  if (fuel) {
    setFuelType(fuel);
    appliedCount++;
  }

  // Vehicle Colour
  const colourValue = getValue("vehicleColour");
  if (colourValue) {
    setColour(colourValue);
    appliedCount++;
  }

  // Registration Date
  const regDate = getValue("dateOfRegistration");
  if (regDate) {
    const parsedDate = new Date(regDate);
    if (!isNaN(parsedDate.getTime())) {
      setRegDateDisplay(
        `${String(parsedDate.getDate()).padStart(2, "0")}/${String(parsedDate.getMonth() + 1).padStart(2, "0")}/${parsedDate.getFullYear()}`
      );
      setRegDateStatus(null);
      appliedCount++;
    }
  }

  // Insurer Master Matching
  const insurer = getValue("insurerName");
  if (insurer && assignmentSource === "Insurer") {
    const matchedInsurer = insurers.find(
      item =>
        item.name.trim().toLowerCase() === insurer.toLowerCase() ||
        item.code?.trim().toLowerCase() === insurer.toLowerCase()
    );

    if (matchedInsurer) {
      setInsuranceCompany({
        text: matchedInsurer.code
          ? `${matchedInsurer.code} — ${matchedInsurer.name}`
          : matchedInsurer.name,
        code: matchedInsurer.code || "",
        address: matchedInsurer.address || "",
      });
      appliedCount++;
    } else {
      toast(`Insurer "${insurer}" not found in master list.`);
    }
  }

  if (appliedCount > 0) {
    flashDraftSaved();
    toast(`${appliedCount} extracted field(s) applied successfully.`);
  } else {
    toast("No supported fields found to autofill.");
  }
};

const handleApplyAiVehicle = () => {
  const mappedData: Record<string, string> = {};

  const aliases: Record<string, string> = {
    ownername: "insuredName",
    registeredownername: "insuredName",
    registrationnumber: "vehicleNumber",
    vehicleregistrationnumber: "vehicleNumber",
    regno: "vehicleNumber",
    rcnumber: "vehicleNumber",
    registrationno: "vehicleNumber",
    chassisno: "chassisNumber",
    chassisnumber: "chassisNumber",
    enginenumber: "motorNumber",
    engineno: "motorNumber",
    motornumber: "motorNumber",
    make: "vehicleMake",
    manufacturer: "vehicleMake",
    model: "vehicleModel",
    variant: "vehicleVariant",
    manufacturingyear: "manufacturingYear",
    yearofmanufacture: "manufacturingYear",
    monyearofmfg: "manufacturingYear",
    bodytype: "bodyType",
    fueltype: "fuelType",
    fuelused: "fuelType",
    colour: "vehicleColour",
    color: "vehicleColour",
    odometer: "odometerReading",
    odometerreading: "odometerReading",
    mobilenumber: "mobileNumber",
    phonenumber: "mobileNumber",
    insuredaddress: "insuredAddress",
    permanentaddress: "insuredAddress",
    address: "insuredAddress",
    registrationdate: "dateOfRegistration",
    dateofregistration: "dateOfRegistration",
    dateofreg: "dateOfRegistration",
        chasisnumber: "chassisNumber",
    vehiclemodel: "vehicleModel",
    vehiclecolor: "vehicleColour",
  };

  aiExtractedFields.forEach((field) => {
    const normalizedKey = field.key
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    const targetKey = aliases[normalizedKey];

    if (targetKey && field.value.trim()) {
      let value = field.value.trim();

      // Convert DD/MM/YYYY into YYYY-MM-DD
      if (targetKey === "dateOfRegistration") {
        const match = value.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);

        if (match) {
          value = `${match[3]}-${match[2]}-${match[1]}T00:00:00`;
        }
      }

      if (targetKey === "manufacturingYear") {
  const yearMatch = value.match(/(\d{4})/);
  if (yearMatch) {
    value = yearMatch[1];
  }
}

mappedData[targetKey] = value;
    }
  });

  if (Object.keys(mappedData).length === 0) {
    toast("No supported vehicle fields found to autofill.");
    return;
  }

  handleIntelligentCopyApply(mappedData);

  aiStreamRef.current?.close();
  aiStreamRef.current = null;
  setExtractAiOpen(false);

  toast("AI vehicle details applied to Inspection Form.");
};

const handleResetAiVehicle = () => {
  aiStreamRef.current?.close();
  aiStreamRef.current = null;

  // Actual browser file input clear
  if (fileInputRef.current) {
    fileInputRef.current.value = "";
  }

  setExtractAiFile(null);
  setAiExtractLoading(false);
  setAiExtractError("");
  setAiExtractedFields([]);

  toast("AI extraction reset successfully.");
};
  /* ---- conditionals ---- */
  const showBodyType = vehicleCategory !== "Two-Wheeler";
  const showSameBankRow = (assignmentSource === "Bank" || assignmentSource === "Insurer") && hypothecation;

  const plateClass = useMemo(() => {
    if (fuelType === "Electric") return "cat-ev";
    if (vehicleCategory === "Commercial") return "cat-commercial";
    if (vehicleCategory === "Taxi") return "cat-taxi";
    if (vehicleCategory === "Two-Wheeler") return "cat-two-wheeler";
    return "cat-private-car";
  }, [fuelType, vehicleCategory]);

  /* ---- create case ---- */
  const scrollToRef = (ref: React.RefObject<HTMLElement>) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleCreateCase = async () => {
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

    saveCaseDraft();

    const isUpdate = inspectionGenId !== null;
    setSavingApi(true);
    try {
      const payload = buildApiPayload();
      const result = await callSaveInspectionApi(payload);

      const meta = result?.data?.metaData;
      const returnedId = meta?.inspectionGenId ?? null;
      const referenceNo = meta?.referenceNo ?? null;

      if (returnedId) setInspectionGenId(Number(returnedId));

      setSuccessInfo({ refId: referenceNo ?? returnedId ?? inspectionGenId ?? "—", isUpdate });
      setSuccessModalOpen(true);
    } catch (err) {
      console.error("saveInspectionDetails failed", err);
      toast("Couldn't reach the save API — check that it's running on localhost:4001.");
    } finally {
      setSavingApi(false);
    }
  };

  /* ---- reset entire form ---- */
  const handleResetForm = () => {
    setCaseType("Pre-Inspection");
    setAssignmentSource("Insurer");
    setVehicleCategory(categories[0] || "");
    setPreviouslyInsured(false);
    setHypothecation(false);
    setAssignmentDateDisplay(isoToDisplay(nowParts().date));
    setAssignmentDateStatus(null);
    setAssignmentTime(nowParts().time);
    setOwnerName(""); setOwnerNameStatus(null);
    setOwnerPhone(""); setOwnerPhoneStatus(null);
    setOwnerAddress("");
    setInsuranceCompany({ text: "", code: "" , address:""});
    setPreviousInsurer({ text: "", code: "", address:"" });
    setAssigningBank({ text: "", code: "", address: "", ifsc: "" });
    setHpaBank({ text: "", code: "" });
    setSameAsAssigningBank(true);
    setRegNo(""); setRegNoStatus(null);
    setTempRegOpen(false); setTempRegNo("");
    setRegDateDisplay(""); setRegDateStatus(null);
    setSearching(false); setSearched(false);
    setVahanRecord(null); setFetching(false); setFetchDone(null);
    setDiffs([]); setModalOpen(false); setFlagged({});
    setChassisNo(""); setChassisStatus(null);
    setEngineNo(""); setEngineStatus(null);
    setOdometer("");
    setManufYear(""); setManufYearStatus(null);
    setMake({ text: "", code: "" });
    setModels([]); setModel({ text: "", code: "" });
    setVariants([]); setVariant({ text: "", code: "" });
    setBodyType(""); setFuelType(""); setColour("");
    setBranchName(""); setSelectedBranchId(null); setBranchTouched(false);
    setSurveyorOptions([]); setSurveyorName(""); setSurveyorMobile(""); setSurveyorEmail(""); setSurveyorTouched(false);
    setBackOfficerOptions([]); setBackOfficerName(""); setBackOfficerMobile(""); setBackOfficerEmail(""); setBackOfficerTouched(false);
    setNotes([]); setNewNoteText("");
    setRequiredErrors({});
    setInspectionGenId(null);
    toast("Form reset to defaults.");
  };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="if-app">
      <style>{CSS}</style>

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
                const iso = displayToISO(disp);
                if (iso > nowParts().date) { setAssignmentDateStatus("invalid"); return; }
                setAssignmentDateStatus("valid");
                flashDraftSaved();
              }}
              maxISO={nowParts().date}
            />
            <input
              type="time"
              className="mono-input"
              value={assignmentTime}
              onChange={(e) => { setAssignmentTime(e.target.value); flashDraftSaved(); }}
            />
          </div>
        </div>

        <button
  type="button"
  className="ic-trigger extract-ai-trigger"
  onClick={() => setExtractAiOpen(true)}
>
  
  <span>Extract Vehicle AI</span>
</button>

<IntelligentCopy
  onApply={handleIntelligentCopyApply}
  allowedFieldKeys={[
    "vehicleNumber",
    "chassisNumber",
    "motorNumber",
    "insurerName",
    "insuredName",
    "mobileNumber",
    "insuredAddress",
    "odometerReading",
    "manufacturingYear",
    "bodyType",
    "fuelType",
    "vehicleColour",
    "dateOfRegistration",
     "caseType",
  "vehicleCategory",
  "vehicleModel",
   "vehicleMake",
   "vehicleVariant",
  ]}
/>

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
            <Segmented options={["Pre-Inspection", "Valuation"]} value={caseType} onChange={(v) => { setCaseType(v as CaseType); flashDraftSaved(); }} />
          </div>
          <div className="field">
            <label>Assignment Source<span className="req">*</span></label>
            <Segmented
              options={["Insurer", "Owner", "Bank"]}
              value={assignmentSource}
              onChange={(v) => { setAssignmentSource(v as AssignmentSource); flashDraftSaved(); }}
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
            onChange={(v) => { setVehicleCategory(v); flashDraftSaved(); }}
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
                  onTextChange={(t) => setInsuranceCompany({ text: t, code: "" , address:""})}
                  onSelect={(it) => { setInsuranceCompany({ text: `${it.code} — ${it.name}`, code: it.code || it.name,address: it.address || "", }); flashDraftSaved(); }}
                />
                )}
                <div className="field yn-row" style={{ paddingBottom: 8 }}>
                  <label style={{ fontSize: 10.5 }}>Prev. insured?</label>
                  <button
                    type="button"
                    className="switch"
                    aria-checked={previouslyInsured}
                    onClick={() => { setPreviouslyInsured((v) => !v); flashDraftSaved(); }}
                  >
                    <span className="switch-track"><span className="switch-thumb" /></span>
                    <span className="switch-label">{previouslyInsured ? "Yes" : "No"}</span>
                  </button>
                </div>
              </div>

              <div className={"cond" + (previouslyInsured ? " open" : "")}>
                
                <div className="cond-inner">
                  {assignmentSource === "Insurer" && previouslyInsured && (
                  <ComboBox
                    label="Previous Insurer"
                    items={insurers}
                    combo={previousInsurer}
                    disabled={insurersLoading}
                    placeholder={insurersLoading ? "Loading insurers…" : "e.g. NIC, NIA…"}
                    onTextChange={(t) => setPreviousInsurer({ text: t, code: "" ,address:""})}
                    onSelect={(it) => { setPreviousInsurer({ text: `${it.code} — ${it.name}`, code: it.code || it.name, address: it.address || "", }); flashDraftSaved(); }}
                  />)}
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
              flashDraftSaved();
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
              flashDraftSaved();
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
              flashDraftSaved();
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
          onChange={(v) => { setHypothecation(v); flashDraftSaved(); }}
          style={{ marginTop: 14 }}
        />
        <div className={"cond" + (hypothecation ? " open" : "")}>
          <div className="cond-inner">
            {showSameBankRow && (
              <label className="same-bank">
                <input
                  type="checkbox"
                  checked={sameAsAssigningBank}
                  onChange={(e) => { setSameAsAssigningBank(e.target.checked); flashDraftSaved(); }}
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
              onSelect={(it) => { setHpaBank({ text: `${it.code} — ${it.name}`, code: it.code || it.name }); flashDraftSaved(); }}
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
              onChange={(e) => { setOwnerName(e.target.value); flashDraftSaved(); }}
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
            onChange={(e) => { setOwnerAddress(e.target.value); flashDraftSaved(); }}
          />
        </div>
        </div>
        
      </div>

      {/* SECTION 3: VAHAN SEARCH */}
      {/* <div className="card" id="sec-reg" ref={secRegRef}>
        <h2 className="accent-cyan"><span className="icon"><IconSearch size={15} /></span>VAHAN Search<span className="num">03</span></h2>

        <div className={"field" + (requiredErrors.regNo || regNoStatus === "invalid" ? " invalid" : regNoStatus === "valid" ? " valid" : "")}>
          <label>Registration Number<span className="req">*</span></label>
          <div className="reg-row">
            <div className="reg-input-wrap" style={{ width: regBoxWidth }}>
              <input
                type="text"
                className="mono-input"
                maxLength={13}
                placeholder="e.g. UP14AB1234"
                autoComplete="off"
                value={regNo}
                onChange={(e) => handleRegNoChange(e.target.value)}
              />
              <div className="reg-highlight" aria-hidden="true">
                <span className="hl-code">{regNo.slice(0, 4)}</span>
                <span className="hl-rest">{regNo.slice(4)}</span>
              </div>
            </div>
            <button type="button" className="btn btn-cyan" disabled={regNo.length < 8} onClick={doSearch}>
              <IconSearch size={13} /> {searched ? "Search Again" : "Search"}
            </button>
            <button type="button" className="btn btn-primary" disabled={!vahanRecord} onClick={doFetch}>
              Fetch VAHAN
            </button>
          </div>
          <div className="error-msg">Enter the full registration number.</div>

          <div className="plate-wrap">
            <div className={"plate " + plateClass}>
              <span className="badge">IND</span>
              <span className="plate-text">
                {regNo.length === 0 ? "— — — —" : (<><span className="hl-code">{regNo.slice(0, 4)}</span><span className="hl-rest">{regNo.slice(4)}</span></>)}
              </span>
            </div>
            <span className="plate-caption">{rtoFull ? "Auto-detected from the registration prefix" : "Enter a registration number to preview the plate"}</span>
          </div>

          {rtoFull && (
            <div className="rto-strip show"><span className="dot" /><span>{rtoFull}</span></div>
          )}

          {searching && (
            <div className="fetch-status show loading"><span className="spinner" /> Searching VAHAN / Parivahan registry…</div>
          )}
          {searched && !searching && (
            <div className="fetch-status show done">✓ Search complete</div>
          )}

          <div className={"vahan-preview" + (searched && vahanRecord ? " open" : "")}>
            {vahanRecord && (
              <div className="vp-inner">
                <div className="vp-badge">✓ Record found</div>
                <div className="vp-grid">
                  <div><span className="vp-label">Owner</span><span className="vp-value">{vahanRecord.ownerName}</span></div>
                  <div><span className="vp-label">Vehicle</span><span className="vp-value">{vahanRecord.make} {vahanRecord.model} ({vahanRecord.variant})</span></div>
                  <div><span className="vp-label">RTO</span><span className="vp-value">{rtoFull || "—"}</span></div>
                  <div><span className="vp-label">Searched at</span><span className="vp-value">{clock.clock}</span></div>
                </div>
              </div>
            )}
          </div>

          {fetching && (
            <div className="fetch-status show loading"><span className="spinner" /> Applying VAHAN data to the form…</div>
          )}
          {fetchDone && !fetching && (
            <div className="fetch-status show done">
              ✓ Applied from VAHAN
              {fetchDone.mismatches > 0 ? (
                <> — <button type="button" className="review-link" onClick={() => setModalOpen(true)}>
                  Review {fetchDone.mismatches} discrepanc{fetchDone.mismatches === 1 ? "y" : "ies"}
                </button></>
              ) : " — all clear"}
            </div>
          )}
        </div>

        <div className="row-2">
          <div className="field">
            <button
              type="button"
              className="add-link"
              onClick={() => setTempRegOpen((v) => !v)}
            >
              {tempRegOpen ? "– Remove temp. reg. no." : "+ Temporary reg. no."}
            </button>
            <div className={"cond" + (tempRegOpen ? " open" : "")}>
              <div className="cond-inner">
                <input
                  type="text"
                  className="mono-input"
                  placeholder="e.g. T1122AB1234"
                  style={{ marginTop: 8 }}
                  value={tempRegNo}
                  onChange={(e) => { setTempRegNo(e.target.value); flashDraftSaved(); }}
                />
              </div>
            </div>
          </div>
          <div className={"field" + (requiredErrors.regDate || regDateStatus === "invalid" ? " invalid" : regDateStatus === "valid" ? " valid" : "")}>
            <label>Registration Date<span className="req">*</span></label>
            <DateField
              value={regDateDisplay}
              status={requiredErrors.regDate ? "invalid" : regDateStatus}
              onChange={(disp) => { setRegDateDisplay(disp); setRegDateStatus(null); }}
              onBlurValidate={(disp) => {
                if (disp === "") { setRegDateStatus(null); return; }
                if (!isValidDisplayDate(disp)) { setRegDateStatus("invalid"); return; }
                const iso = displayToISO(disp);
                if (iso > nowParts().date) { setRegDateStatus("invalid"); return; }
                setRegDateStatus("valid");
                flashDraftSaved();
              }}
              maxISO={nowParts().date}
            />
          </div>
        </div>
      </div> */}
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
        value={regNo}
        onChange={(e) => handleRegNoChange(e.target.value)}
      />

      <div className="error-msg">
        Enter the full registration number.
      </div>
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
          flashDraftSaved();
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

          const iso = displayToISO(disp);
          if (iso > nowParts().date) {
            setRegDateStatus("invalid");
            return;
          }

          setRegDateStatus("valid");
          flashDraftSaved();
        }}
        maxISO={nowParts().date}
      />
    </div>

  </div>
</div>

      {/* SECTION 4: VEHICLE SPECIFICATIONS */}
      <div className="card" id="sec-vehicle" ref={secVehicleRef}>
        <h2 className="accent-amber"><IconCar />Vehicle Specifications<span className="num">04</span></h2>

        <div className={"field" + (requiredErrors.chassisNo || chassisStatus === "invalid" ? " invalid" : chassisStatus === "valid" ? " valid" : "") + (flagged.chassisNo ? " flagged" : "")}>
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
          {flagged.chassisNo && (
            <div className="flag-note">⚠ Differs from VAHAN <button type="button" onClick={() => {
              const idx = diffs.findIndex((d) => d.key === "chassisNo");
              if (idx >= 0) resolveDiff(idx);
            }}>use VAHAN</button></div>
          )}
        </div>

        <div className="row-2">
          <div className={"field" + (requiredErrors.engineNo || engineStatus === "invalid" ? " invalid" : engineStatus === "valid" ? " valid" : "") + (flagged.engineNo ? " flagged" : "")}>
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
                onChange={(e) => { setOdometer(e.target.value); flashDraftSaved(); }}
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
onTextChange={handleMakeTextChange}
            onSelect={handleSelectMake}
          />
          <ComboBox
            label="Model"
            required
            items={models}
            combo={model}
            disabled={modelsLoading}
            invalid={!!requiredErrors.model}
            errorMsg="Please select from the list."
            placeholder={!make.code ? "Pick a make first" : modelsLoading ? "Loading models…" : "Search…"}
            onTextChange={handleModelTextChange}
            onSelect={handleSelectModel}
          />
          <ComboBox
            label="Variant"
            items={variants}
            combo={variant}
disabled={variantsLoading}  
          placeholder={
  variantsLoading
    ? "Loading variants…"
    : "Search or type variant..."
}
onTextChange={(t) => {
  setVariant({
    text: t,
    code: "",
  });
  flashDraftSaved();
}}            onSelect={handleSelectVariant}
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
  <EditableComboBox
    label="Body Type"
    required
    items={BODY_TYPES}
    value={bodyType}
    placeholder="Select or type..."
    invalid={!!requiredErrors.bodyType}
    errorMsg="This field is required."
    onChange={(value) => {
      setBodyType(value);
      flashDraftSaved();
    }}
  />
)}
          <EditableComboBox
  label="Fuel Type"
  required
  items={FUEL_TYPES}
  value={fuelType}
  placeholder="Select or type..."
  invalid={!!requiredErrors.fuelType}
  errorMsg="This field is required."
  onChange={(value) => {
    setFuelType(value);
    flashDraftSaved();
  }}
/>
          <EditableComboBox
  label="Colour"
  required
  items={COLOURS}
  value={colour}
  placeholder="Select or type..."
  invalid={!!requiredErrors.colour}
  errorMsg="This field is required."
  onChange={(value) => {
    setColour(value);
    flashDraftSaved();
  }}
/>
        </div>
      </div>

      <div className={"draft-indicator inline" + (draftShow ? " show" : "")}>
        <span className="pulse-dot" /><span>{draftText}</span>
      </div>
      <p className="required-note">Fields marked <span className="req">*</span> are required before the case can be created.</p>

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
            onClick={() => { setSidebarEditMode((v) => !v); flashDraftSaved(); }}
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
          <button type="button" className="btn btn-footer-outline" onClick={() => { navigate("/misc/pi-dashboard"); }}>
            <IconEdit />Exit
          </button>
          <div className="footer-actions">
            <button type="button" className="btn btn-footer-reset" onClick={handleResetForm}>
              <IconReset />Reset Form
            </button>
            <button type="button" className="btn btn-footer-create" onClick={handleCreateCase} disabled={savingApi}>
              {savingApi ? "Saving…" : inspectionGenId ? "Update Claim Reference" : "Create Claim Reference"}
            </button>
          </div>
        </div>
      </div>

      {/* VAHAN REVIEW MODAL */}
      <div className={"modal-backdrop" + (modalOpen ? " show" : "")} onClick={(e) => { if (e.target === e.currentTarget) closeVahanModal(); }}>
        <div className="modal">
          <div className="modal-head">
            <div>
              <h3>VAHAN / RTO Verification</h3>
              <p>Comparing government records against what's entered on the form.</p>
            </div>
            <button type="button" className="modal-close" onClick={closeVahanModal}>&times;</button>
          </div>
          <div className="modal-body">
            <div className="vhead-row"><span>Field</span><span>Entered</span><span>VAHAN</span><span>Status</span></div>
            {diffs.map((d, idx) => (
              <div key={d.key} className={"vrow" + (d.match === false ? " mismatch" : "")}>
                <span className="vfield">{d.label}</span>
                <span className="ventered">{d.entered || "—"}</span>
                <span className="vvahan">{d.vahanVal || "—"}</span>
                {d.match === true ? (
                  <span className="vstatus match">MATCH</span>
                ) : (
                  <button type="button" className="vstatus mismatch-btn" onClick={() => resolveDiff(idx)}>
                    {d.match === null ? "USE" : "REVIEW"}
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="modal-foot">
  <button
    type="button"
    className="btn btn-primary"
    onClick={() => {
      setSuccessModalOpen(false);
     navigate("/misc/pi-dashboard");
    }}
  >
    OK
  </button>
</div>
        </div>
      </div>
{/* SUCCESS MODAL */}
{/* EXTRACT AI VEHICLE MODAL */}
<div
  className={"modal-backdrop" + (extractAiOpen ? " show" : "")}
  onClick={(e) => {
    if (e.target === e.currentTarget) {
      setExtractAiOpen(false);
    }
  }}
>
  <div className="modal">
    <div className="modal-head">
      <div>
        <h3>Extract AI Vehicle</h3>
        <p>Upload vehicle document to extract details using AI.</p>
      </div>

      <button
        type="button"
        className="modal-close"
        onClick={() => {
  aiStreamRef.current?.close();
  aiStreamRef.current = null;
  setAiExtractLoading(false);
  setExtractAiOpen(false);
}}
      >
        &times;
      </button>
    </div>

    <div className="modal-body" style={{ padding: "20px" }}>
     
{extractAiFile ? (
  // FILE SELECTED: Angular jaisi file row
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: "#F8FAFC",
      border: "1px solid #DCE5F0",
      borderRadius: "8px",
      padding: "12px",
      gap: "12px",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <span style={{ fontSize: "24px", color: "#64748B" }}>📄</span>
      <div>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#334155" }}>
          {extractAiFile.name}
        </div>
        <div style={{ fontSize: "11px", color: "#94A3B8" }}>
          {(extractAiFile.size / 1024).toFixed(1)} KB
        </div>
      </div>
    </div>

    <button
      type="button"
      className="btn btn-outline"
      onClick={() => {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
          fileInputRef.current.click();
        }
      }}
    >
      Change File
    </button>
  </div>
) : (
  // NO FILE: Angular jaisa upload box
  <div
    onClick={() => fileInputRef.current?.click()}
    style={{
      border: "1px dashed #C7D7EA",
      borderRadius: "10px",
      background: "#F8FAFC",
      minHeight: "112px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      gap: "7px",
      padding: "16px",
      textAlign: "center",
    }}
  >
    <div style={{ fontSize: "28px", color: "#64748B" }}>☁</div>
    <div style={{ fontSize: "13px", color: "#334155" }}>
      Click to upload document
    </div>
    <div style={{ fontSize: "11px", color: "#94A3B8" }}>
      Supports PDF, PNG, JPG, WEBP
    </div>
  </div>
)}

<input
  ref={fileInputRef}
  type="file"
  accept=".pdf,.png,.jpg,.jpeg,.webp,image/*"
  style={{ display: "none" }}
  onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
      setExtractAiFile(file);
      setAiExtractedFields([]);
      setAiExtractError("");
    }
  }}
/>




{aiExtractError && (
  <p style={{ color: "#F04438", fontSize: "12px" }}>
    {aiExtractError}
  </p>
)}

{aiExtractedFields.length > 0 && (
  <div style={{ marginTop: "18px" }}>
    <h4>Extracted Vehicle Details</h4>

    {aiExtractedFields.map((field, index) => (
      <div
        key={`${field.key}-${index}`}
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "12px",
          padding: "8px",
          borderBottom: "1px solid #eee",
          fontSize: "12px",
        }}
      >
        <strong>{field.key}</strong>
        <span>{field.value || "—"}</span>
      </div>
    ))}
  </div>
)}
    </div>

    <div className="modal-foot">
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => {
  aiStreamRef.current?.close();
  aiStreamRef.current = null;
  setAiExtractLoading(false);
  setExtractAiOpen(false);
}}
      >
        Cancel
      </button>
{aiExtractedFields.length > 0 && (
  <button
    type="button"
    className="btn btn-outline"
    onClick={handleResetAiVehicle}
  >
    Reset
  </button>
)}
     <button
  type="button"
  className="btn btn-primary"
  disabled={!extractAiFile || aiExtractLoading}
  onClick={
    aiExtractedFields.length > 0
      ? handleApplyAiVehicle
      : handleExtractAiVehicle
  }
>
  {aiExtractLoading
    ? "Processing..."
    : aiExtractedFields.length > 0
      ? "Apply to Form"
      : "Extract Details"}
</button>
    </div>
  </div>
</div>
      <div className={"modal-backdrop" + (successModalOpen ? " show" : "")} onClick={(e) => { if (e.target === e.currentTarget) setSuccessModalOpen(false); }}>
        <div className="modal success-modal">
          <div className="modal-head">
            <div>
              <h3>{successInfo?.isUpdate ? "Case Updated" : "Case Created"}</h3>
              <p>Your request has been {successInfo?.isUpdate ? "updated" : "created"} successfully.</p>
            </div>
            <button type="button" className="modal-close" onClick={() => setSuccessModalOpen(false)}>&times;</button>
          </div>
          <div className="modal-body success-body">
            <div className="success-icon">✓</div>
            <div className="success-ref">
              <span className="success-ref-label">Reference Number</span>
              <span className="success-ref-value">{successInfo?.refId}</span>
            </div>
          </div>
          <div className="modal-foot">
  <button
    type="button"
    className="btn btn-primary"
    onClick={() => {
      setSuccessModalOpen(false);
      navigate("/misc/pi-dashboard");
    }}
  >
    OK
  </button>
</div>
        </div>
      </div>

      <div className={"toast" + (toastMsg ? " show" : "")}>{toastMsg}</div>
    </div>
  );
}

/* ============================================================
   STYLES (ported from the original static mockup)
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
}
.if-app *{box-sizing:border-box;}

.if-app .section-nav{position:sticky;top:0;z-index:30;background:var(--bg);padding:8px 0 10px;display:flex;gap:5px;border-bottom:1px solid var(--line);margin-bottom:14px;}
.if-app .nav-chip{flex:1;text-align:center;font-family:var(--font-display);font-size:10.5px;font-weight:600;color:var(--ink-faint);padding:6px 4px;border-radius:20px;cursor:pointer;border:1px solid transparent;transition:color .2s ease, background .2s ease;}
.if-app .nav-chip.active{color:var(--primary-dark);background:var(--primary-wash);border-color:var(--primary);}

.if-app .datetime-strip{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--primary);border-radius:var(--radius-card);padding:12px 16px;margin-bottom:14px;}
.if-app .datetime-strip .icon{color:var(--primary);flex-shrink:0;}
.if-app .dt-label{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-faint);margin-bottom:5px;}
.if-app .dt-fields{display:flex;gap:8px;flex:1;flex-wrap:wrap;}
.if-app .dt-fields .date-field{width:128px;}
.if-app .dt-fields input[type=time]{max-width:120px;}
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
.if-app .draft-indicator{font-size:11px;color:var(--ink-faint);display:flex;align-items:center;gap:6px;}
.if-app .draft-indicator.inline{justify-content:center;margin:14px 0 0;}
.if-app .draft-indicator .pulse-dot{width:6px;height:6px;border-radius:50%;background:var(--green);opacity:0;transition:opacity .2s ease;}
.if-app .draft-indicator.show .pulse-dot{opacity:1;}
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
.if-app .success-body{display:flex;flex-direction:column;align-items:center;text-align:center;padding:24px 20px 10px;}
.if-app .success-icon{width:52px;height:52px;border-radius:50%;background:var(--green-wash);color:var(--green);font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-bottom:14px;}
.if-app .success-ref{background:var(--primary-wash);border:1px solid var(--line);border-radius:10px;padding:10px 18px;margin-top:6px;}
.if-app .success-ref-label{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-faint);font-weight:700;margin-bottom:3px;}
.if-app .success-ref-value{display:block;font-family:var(--font-mono);font-size:16px;font-weight:700;color:var(--primary-dark);}
.if-app .success-modal .modal-foot{justify-content:center;}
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
.if-app .datetime-strip .ic-trigger {
  flex-shrink: 0;
}

@media (max-width: 700px) {
  .if-app .datetime-strip {
    flex-wrap: wrap;
  }

  .if-app .datetime-strip .ic-trigger {
    margin-left: auto;
  }
}
  /* Extract Vehicle AI - Only This Button */
.if-app button.ic-trigger.extract-ai-trigger {
  background: #0D9488 !important;
  color: #FFFFFF !important;
  border: 1px solid #0D9488 !important;
}

.if-app button.ic-trigger.extract-ai-trigger:hover {
  background: #0F766E !important;
  border-color: #0F766E !important;
}
`;