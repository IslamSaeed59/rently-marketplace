const DAY = 24 * 60 * 60 * 1000;

export const RENTAL_TYPES = [
  { id: "daily", label: "Daily", field: "price_per_day", unit: "day" },
  { id: "hourly", label: "Hourly", field: "price_per_hour", unit: "hour" },
  { id: "weekly", label: "Weekly", field: "price_per_week", unit: "week" },
  { id: "monthly", label: "Monthly", field: "price_per_month", unit: "month" },
];

const toHours = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours + minutes / 60;
};

export const atTime = (date, time) => {
  const [hours, minutes] = time.split(":").map(Number);
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
};

// How many hours, days, weeks or months a booking is charged for. Both the
// first and the last day count.
export const countUnits = ({ type, start, end, pickupTime, returnTime }) => {
  if (!start) return 0;
  const days = Math.max(1, Math.round(((end || start) - start) / DAY) + 1);
  switch (type) {
    case "hourly": {
      const hours = (days - 1) * 24 + toHours(returnTime) - toHours(pickupTime);
      return hours <= 0 ? 1 : Math.ceil(hours);
    }
    case "daily":
      return days;
    case "weekly":
      return Math.ceil(days / 7);
    case "monthly":
      return Math.ceil(days / 30);
    default:
      return 0;
  }
};

// Every day touched by a booking of a day or longer. Shorter bookings only
// block hours, so the day stays open.
export const getBlockedDays = (blackouts) => {
  const days = new Set();
  blackouts.forEach(({ start_datetime, end_datetime }) => {
    const start = new Date(start_datetime);
    const end = new Date(end_datetime);
    if (Math.round((end - start) / DAY) < 1) return;
    const day = new Date(start);
    day.setHours(0, 0, 0, 0);
    while (day <= end) {
      days.add(day.getTime());
      day.setDate(day.getDate() + 1);
    }
  });
  return days;
};

export const isTimeBooked = (date, time, blackouts) => {
  if (!date) return false;
  const moment = atTime(date, time);
  return blackouts.some(
    ({ start_datetime, end_datetime }) =>
      moment >= new Date(start_datetime) && moment <= new Date(end_datetime),
  );
};

export const TIMES = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2);
  const minutes = index % 2 ? "30" : "00";
  return {
    value: `${String(hour).padStart(2, "0")}:${minutes}`,
    label: `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`,
  };
});
