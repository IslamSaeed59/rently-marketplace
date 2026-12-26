import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const hasBlockedDay = (start, end, blockedDays) => {
  const day = new Date(start);
  while (day <= end) {
    if (blockedDays.has(day.getTime())) return true;
    day.setDate(day.getDate() + 1);
  }
  return false;
};

const RentalCalendar = ({ start, end, blockedDays, onChange }) => {
  const today = startOfToday();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const isFirstMonth = month <= today;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days = Array.from(
    { length: daysInMonth },
    (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1),
  );
  const moveMonth = (step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));

  const handleSelect = (day) => {
    const canClose = start && !end && day >= start && !hasBlockedDay(start, day, blockedDays);
    onChange(canClose ? { start, end: day } : { start: day, end: null });
  };

  const last = end || start;

  return (
    <div className="select-none">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={isFirstMonth}
          onClick={() => moveMonth(-1)}
          className="flex h-11 w-11 items-center justify-center hover:bg-tint disabled:opacity-30"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <p className="font-semibold" aria-live="polite">
          {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </p>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => moveMonth(1)}
          className="flex h-11 w-11 items-center justify-center hover:bg-tint"
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs text-muted" aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name} className="py-1">
            {name}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-sm">
        {days.map((day, index) => {
          const isBooked = blockedDays.has(day.getTime());
          const isEdge = day.getTime() === start?.getTime() || day.getTime() === last?.getTime();
          const isInside = start && day > start && day < last;
          return (
            <button
              key={day.getTime()}
              type="button"
              disabled={day < today || isBooked}
              aria-pressed={Boolean(isEdge || isInside)}
              aria-label={`${day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}${isBooked ? ", booked" : ""}`}
              onClick={() => handleSelect(day)}
              style={index === 0 ? { gridColumnStart: day.getDay() + 1 } : undefined}
              className={`h-10 transition-colors disabled:cursor-not-allowed ${
                isEdge
                  ? "bg-navy font-semibold text-white"
                  : isInside
                    ? "bg-tint font-medium"
                    : `enabled:hover:bg-tint disabled:text-slate-400 ${isBooked ? "line-through" : ""}`
              }`}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RentalCalendar;
