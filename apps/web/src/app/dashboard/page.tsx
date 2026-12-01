"use client";

import {
  CalendarDotsIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CarIcon,
  CheckCircleIcon,
  ProhibitIcon,
  TimerIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";

import { logout } from "@/lib/dashboard-auth";

import SureWalkLogo from "../../../public/sure-walk-vertical.png";
import { RiderFeedback } from "./(tabs)/rider_feedback";
import { RiderSearch } from "./(tabs)/rider_search";
import { SummaryInsights } from "./(tabs)/summary_insights";

type Tab = "rider-search" | "summary-insights" | "rider-feedback";
type View = "month" | "week";

const TABS: { id: Tab; label: string }[] = [
  { id: "rider-search", label: "Rider Search" },
  { id: "summary-insights", label: "Summary Insights" },
  { id: "rider-feedback", label: "Rider Feedback" },
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const END_DATE = new Date(2026, 10, 30); // Nov 30, 2026
const START_DATE = new Date(2026, 10, 1); // Nov 2025 — how far back the week list goes

function getMonday(d: Date): Date {
  const result = new Date(d);
  const day = result.getDay();
  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
  result.setHours(0, 0, 0, 0);
  return result;
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

function addMonths(d: Date, n: number): Date {
  const result = new Date(d.getFullYear(), d.getMonth() + n, 1);
  return result;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatWeekRange(weekStart: Date): string {
  const weekEnd = addDays(weekStart, 6);
  const startStr = `${SHORT_MONTH[weekStart.getMonth()]} ${weekStart.getDate()}`;
  if (weekStart.getMonth() === weekEnd.getMonth()) {
    return `${startStr}–${weekEnd.getDate()}, ${weekEnd.getFullYear()}`;
  }
  return `${startStr} – ${SHORT_MONTH[weekEnd.getMonth()]} ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`;
}

function formatMonthYear(d: Date): string {
  return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

function getMonthOptions(from: Date): Date[] {
  const months: Date[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), 1);
  while (d <= END_DATE) {
    months.push(new Date(d));
    d.setMonth(d.getMonth() + 1);
  }
  return months;
}

function getWeeksOfMonth(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const weeks: Date[] = [];
  const d = getMonday(firstDay);
  while (d <= lastDay) {
    weeks.push(new Date(d));
    d.setDate(d.getDate() + 7);
  }
  return weeks;
}

// Returns weeks before `beforeMonday` going back to START_DATE, newest first.
function getWeeksGoingBack(beforeMonday: Date): Date[] {
  const weeks: Date[] = [];
  let d = addDays(beforeMonday, -7);
  while (d >= START_DATE) {
    weeks.push(new Date(d));
    d = addDays(d, -7);
  }
  return weeks;
}

// ── StatCard ───────────────────────────────────────────────────────────────

type StatCardProps = { title: string; value: string; icon: React.ReactNode };

function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-white border border-slate-400 rounded-xl flex-1 px-5 py-10">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          {icon}
          <span className="text-2xl font-medium text-slate-900 tracking-[-0.24px] leading-[1.2]">
            {title}
          </span>
        </div>
        <span className="text-[48px] font-normal text-slate-900 leading-none">
          {value}
        </span>
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────

const Dashboard = () => {
  const [, action, pending] = useActionState(logout, undefined);
  const [activeTab, setActiveTab] = useState<Tab>("rider-search");
  const [view, setView] = useState<View>("week");

  const now = new Date();
  const [currentPeriod, setCurrentPeriod] = useState(
    () => new Date(now.getFullYear(), now.getMonth(), 1),
  );
  const [selectedWeek, setSelectedWeek] = useState(() => getMonday(now));
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function goBack() {
    setCurrentPeriod((p) => addMonths(p, -1));
  }

  function goForward() {
    setCurrentPeriod((p) => addMonths(p, 1));
  }

  const monthOptions = getMonthOptions(now);

  const currentMonthWeeks = getWeeksOfMonth(
    currentPeriod.getFullYear(),
    currentPeriod.getMonth(),
  ).reverse(); // most recent week of month at top
  const extendedWeeks = getWeeksGoingBack(
    currentMonthWeeks[currentMonthWeeks.length - 1],
  );

  const dropdownLabel =
    view === "month"
      ? formatMonthYear(currentPeriod)
      : formatWeekRange(selectedWeek);

  return (
    <>
      <header className="py-4 full-width flex flex-row items-center justify-between border-b border-gray-200">
        <div className="flex items-end gap-10">
          <Image src={SureWalkLogo} alt="Sure Walk Logo" height={48} />
          <span className="text-2xl font-medium text-black tracking-[-0.24px] leading-[1.2] pb-1">
            SureWalk Ride Summary
          </span>
        </div>
        <form action={action}>
          <button
            className="cursor-pointer text-base font-medium text-gray-600 hover:text-gray-900 transition-colors"
            disabled={pending}
            type="submit"
          >
            Log out
          </button>
        </form>
      </header>

      <main className="full-width flex-1 py-10 flex flex-col gap-10">
        {/* Toolbar */}
        <div className="flex flex-col gap-6">
          {/* Period navigation */}
          <div className="flex items-center gap-6">
            <h1 className="text-[40px] font-medium text-slate-900 tracking-[-0.4px] leading-none">
              {formatMonthYear(currentPeriod)}
            </h1>
            <button
              onClick={goBack}
              className="bg-white border border-slate-400 rounded-xl p-3 hover:bg-slate-50 transition-colors"
              aria-label="Previous month"
            >
              <CaretLeftIcon size={24} color="#0f172a" />
            </button>
            <button
              onClick={goForward}
              className="bg-white border border-slate-400 rounded-xl p-3 hover:bg-slate-50 transition-colors"
              aria-label="Next month"
            >
              <CaretRightIcon size={24} color="#0f172a" />
            </button>
          </div>

          {/* View toggle + date picker */}
          <div className="flex items-center gap-5">
            {/* Month / Week toggle */}
            <div className="bg-white border border-slate-400 rounded-xl overflow-hidden flex">
              <button
                onClick={() => setView("month")}
                className={`px-6 py-3 text-base font-medium leading-[1.5] transition-colors ${
                  view === "month"
                    ? "bg-slate-950 text-slate-50"
                    : "bg-white text-slate-950 hover:bg-slate-50"
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setView("week")}
                className={`px-6 py-3 text-base font-medium leading-[1.5] transition-colors ${
                  view === "week"
                    ? "bg-slate-950 text-slate-50"
                    : "bg-white text-slate-950 hover:bg-slate-50"
                }`}
              >
                Week
              </button>
            </div>

            {/* Date range dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((o) => !o)}
                className="bg-white border border-slate-400 rounded-xl flex items-center gap-2.5 px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                <CalendarDotsIcon size={24} color="#0f172a" />
                <span className="text-base font-medium text-slate-900 leading-[1.5]">
                  {dropdownLabel}
                </span>
                <CaretDownIcon size={24} color="#0f172a" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full mt-2 left-0 z-50 bg-white border border-slate-200 rounded-xl shadow-lg min-w-[260px] max-h-72 overflow-y-auto">
                  {view === "month" ? (
                    <ul className="py-2">
                      {monthOptions.map((month) => {
                        const isSelected =
                          month.getFullYear() === currentPeriod.getFullYear() &&
                          month.getMonth() === currentPeriod.getMonth();
                        return (
                          <li key={month.toISOString()}>
                            <button
                              onClick={() => {
                                setCurrentPeriod(month);
                                setDropdownOpen(false);
                              }}
                              className={`w-full text-left px-5 py-2.5 text-base font-medium leading-[1.5] transition-colors hover:bg-slate-50 ${
                                isSelected ? "text-[#bf5700]" : "text-slate-900"
                              }`}
                            >
                              {formatMonthYear(month)}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="py-2">
                      {/* Current month's weeks */}
                      <p className="px-5 pt-1 pb-1 text-xs font-medium text-gray-400 uppercase tracking-wide">
                        {MONTH_NAMES[currentPeriod.getMonth()]}{" "}
                        {currentPeriod.getFullYear()}
                      </p>
                      <ul>
                        {currentMonthWeeks.map((week) => {
                          const isSelected = isSameDay(week, selectedWeek);
                          return (
                            <li key={week.toISOString()}>
                              <button
                                onClick={() => {
                                  setSelectedWeek(week);
                                  setDropdownOpen(false);
                                }}
                                className={`w-full text-left px-5 py-2.5 text-base font-medium leading-[1.5] transition-colors hover:bg-slate-50 ${
                                  isSelected
                                    ? "text-[#bf5700]"
                                    : "text-slate-900"
                                }`}
                              >
                                {formatWeekRange(week)}
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Divider */}
                      <div className="my-2 mx-4 border-t border-gray-200" />

                      {/* All weeks from prior month */}
                      <ul>
                        {extendedWeeks.map((week) => {
                          const isSelected = isSameDay(week, selectedWeek);
                          return (
                            <li key={week.toISOString()}>
                              <button
                                onClick={() => {
                                  setSelectedWeek(week);
                                  setDropdownOpen(false);
                                }}
                                className={`w-full text-left px-5 py-2.5 text-base font-medium leading-[1.5] transition-colors hover:bg-slate-50 ${
                                  isSelected
                                    ? "text-[#bf5700]"
                                    : "text-slate-900"
                                }`}
                              >
                                {formatWeekRange(week)}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats cards */}
        <div className="flex gap-6">
          <StatCard
            title="Total Requests"
            value="6,953"
            icon={<CarIcon size={24} color="#0f172a" />}
          />
          <StatCard
            title="Completed Rides"
            value="XXXX"
            icon={<CheckCircleIcon size={24} color="#0f172a" />}
          />
          <StatCard
            title="Cancelled Rides"
            value="992"
            icon={<ProhibitIcon size={24} color="#0f172a" />}
          />
          <StatCard
            title="Missed Rides"
            value="15"
            icon={<WarningIcon size={24} color="#0f172a" />}
          />
          <StatCard
            title="Average Wait Time"
            value="7 min"
            icon={<TimerIcon size={24} color="#0f172a" />}
          />
        </div>

        {/* Tabs */}
        <div className="flex flex-col">
          <div className="flex gap-9 border-b-2 border-gray-200">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-5 text-2xl font-medium tracking-[-0.24px] leading-[1.2] border-b-2 -mb-0.5 transition-colors ${
                  activeTab === tab.id
                    ? "border-[#bf5700] text-black"
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab panels */}
          <div className="mt-8">
            {activeTab === "rider-search" && <RiderSearch />}
            {activeTab === "summary-insights" && <SummaryInsights />}
            {activeTab === "rider-feedback" && <RiderFeedback />}
          </div>
        </div>
      </main>
    </>
  );
};

export default Dashboard;
