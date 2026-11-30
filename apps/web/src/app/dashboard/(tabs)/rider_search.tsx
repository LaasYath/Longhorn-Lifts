"use client";

import { useEffect, useRef, useState } from "react";

// ── Constants ──────────────────────────────────────────────────────────────

const VEHICLE_TYPES = ["Van", "Sienna", "ADA"];
const RIDE_STATUSES = ["Complete", "Missed", "Cancelled"];

const TABLE_COLUMNS = [
  "Timestamp",
  "Dispatcher",
  "Call Time",
  "Arrival Time",
  "Wait (min)",
  "UT EID",
  "Phone Number",
  "Pick-up Location",
  "Drop-off Location",
  "ADA Assistance",
  "Location",
  "Van",
];

// ── Icons ──────────────────────────────────────────────────────────────────

function ChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 9L12 15L18 9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CarSimpleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 256 256" fill="currentColor">
      <path d="M240,104H221.46L192.6,41.35A16,16,0,0,0,178.09,32H77.91A16,16,0,0,0,63.4,41.35L34.54,104H16a8,8,0,0,0,0,16H32v80a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V120h16a8,8,0,0,0,0-16ZM77.91,48H178.09l24.44,56H53.47ZM208,200H48V120H208Z" />
    </svg>
  );
}

function ExportIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3v12M12 3L8 7M12 3L16 7"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 17v2a2 2 0 002 2h14a2 2 0 002-2v-2"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ── MultiSelect ────────────────────────────────────────────────────────────

type MultiSelectProps = {
  label: string;
  options: string[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
};

function MultiSelect({ label, options, selected, onChange }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggle(option: string) {
    const next = new Set(selected);
    if (next.has(option)) next.delete(option);
    else next.add(option);
    onChange(next);
  }

  const displayLabel =
    selected.size === 0
      ? `All ${label}`
      : selected.size === options.length
        ? `All ${label}`
        : Array.from(selected).join(", ");

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="bg-slate-100 border border-slate-400 rounded-xl flex items-center gap-2.5 px-[21px] py-[13px] text-base font-medium text-slate-900 hover:bg-slate-200 transition-colors whitespace-nowrap"
      >
        <CarSimpleIcon />
        {displayLabel}
        <ChevronDown />
      </button>

      {open && (
        <div className="absolute top-full mt-2 left-0 z-50 bg-white border border-slate-200 rounded-xl shadow-lg min-w-[180px] py-2">
          {options.map((option) => (
            <label
              key={option}
              className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-slate-50"
            >
              <input
                type="checkbox"
                checked={selected.has(option)}
                onChange={() => toggle(option)}
                className="w-4 h-4 accent-[#bf5700]"
              />
              <span className="text-base font-medium text-slate-900">
                {option}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

// ── ExportConfirmModal ─────────────────────────────────────────────────────

type ExportConfirmModalProps = {
  onCancel: () => void;
  onConfirm: () => void;
};

function ExportConfirmModal({ onCancel, onConfirm }: ExportConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
        <h2 className="text-2xl font-medium text-slate-900 tracking-[-0.24px] leading-[1.2] mb-3">
          Export CSV
        </h2>
        <p className="text-base font-normal text-gray-600 leading-[1.5] mb-8">
          This will download ride data as a{" "}
          <code className="font-mono text-sm bg-gray-100 px-1.5 py-0.5 rounded">
            .csv
          </code>{" "}
          file. The export includes column headers only — no ride records are
          included in this export.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-6 py-3 text-base font-medium text-slate-900 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-3 text-base font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function downloadCSV(columns: string[]) {
  const csv = columns.map((c) => `"${c}"`).join(",") + "\n";
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "surewalk_rides.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ── RiderSearch ────────────────────────────────────────────────────────────

export function RiderSearch() {
  const [search, setSearch] = useState("");
  const [vehicleTypes, setVehicleTypes] = useState<Set<string>>(new Set());
  const [rideStatuses, setRideStatuses] = useState<Set<string>>(new Set());
  const [showExportConfirm, setShowExportConfirm] = useState(false);

  return (
    <>
      {showExportConfirm && (
        <ExportConfirmModal
          onCancel={() => setShowExportConfirm(false)}
          onConfirm={() => {
            downloadCSV(TABLE_COLUMNS);
            setShowExportConfirm(false);
          }}
        />
      )}

      <div className="bg-white border border-slate-400 rounded-xl p-8 flex flex-col gap-6">
        {/* Card header */}
        <h2 className="text-2xl font-medium text-slate-900 tracking-[-0.24px] leading-[1.2]">
          Rider Search
        </h2>

        {/* Search + filters */}
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rider, EID, request ID, location, comment"
            className="flex-1 bg-white border border-slate-500 rounded-xl px-5 py-3.5 text-base font-normal text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-700 transition-colors leading-[1.5]"
          />

          <MultiSelect
            label="Vehicle Types"
            options={VEHICLE_TYPES}
            selected={vehicleTypes}
            onChange={setVehicleTypes}
          />

          <MultiSelect
            label="Ride Statuses"
            options={RIDE_STATUSES}
            selected={rideStatuses}
            onChange={setRideStatuses}
          />

          <div className="flex-1" />

          <button
            onClick={() => setShowExportConfirm(true)}
            className="bg-slate-950 rounded-xl flex items-center gap-2.5 px-[21px] py-[13px] text-base font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <ExportIcon />
            Export CSV
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                {TABLE_COLUMNS.map((col) => (
                  <th
                    key={col}
                    className="px-4 py-4 text-base font-medium text-slate-600 leading-[1.5] whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  colSpan={TABLE_COLUMNS.length}
                  className="px-4 py-16 text-center text-base text-gray-400"
                >
                  No rides found
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
