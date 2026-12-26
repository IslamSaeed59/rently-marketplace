import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { formatMoney, getPrice, getPrices } from "../../utils/product";
import { atTime, countUnits, getBlockedDays, isTimeBooked, RENTAL_TYPES, TIMES } from "../../utils/rental";
import RentalCalendar from "./RentalCalendar";

const shortDate = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

const TimeField = ({ label, value, date, blackouts, onChange }) => (
  <label className="text-sm font-medium">
    <span className="mb-1.5 block">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-full border border-line bg-white px-3"
    >
      {TIMES.map((time) => {
        const isBooked = isTimeBooked(date, time.value, blackouts);
        return (
          <option key={time.value} value={time.value} disabled={isBooked}>
            {time.label}
            {isBooked ? " (booked)" : ""}
          </option>
        );
      })}
    </select>
  </label>
);

const BookingBox = ({ product, blackouts }) => {
  const navigate = useNavigate();
  const types = RENTAL_TYPES.filter(({ field }) => Number(product[field]) > 0);
  const [typeId, setTypeId] = useState(types[0]?.id || "");
  const [dates, setDates] = useState({ start: null, end: null });
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("17:00");
  const [error, setError] = useState("");
  const blockedDays = useMemo(() => getBlockedDays(blackouts), [blackouts]);

  const type = types.find(({ id }) => id === typeId);
  const units = countUnits({ type: typeId, ...dates, pickupTime, returnTime });
  const rate = type ? Number(product[type.field]) : 0;
  const totalPrice = rate * units;
  const deposit = Number(product.deposit_amount || 0);
  const [mainPrice, ...otherPrices] = getPrices(product);

  const handleRequest = () => {
    if (!localStorage.getItem("token")) {
      toast.info("Please login to rent this product.");
      navigate("/login");
      return;
    }
    if (!dates.start) {
      setError("Choose your dates in the calendar first.");
      return;
    }
    navigate("/checkout", {
      state: {
        product,
        rentalDates: dates,
        pickupTime,
        returnTime,
        rentalType: typeId,
        paymentMethod: "wallet",
        totalPrice,
        startDateTime: atTime(dates.start, pickupTime).toISOString(),
        endDateTime: atTime(dates.end || dates.start, returnTime).toISOString(),
      },
    });
  };

  return (
    <section id="booking" aria-label="Booking" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5">
      <p className="text-2xl font-bold">
        {formatMoney(mainPrice?.amount)}
        <span className="text-base font-normal text-muted"> / {mainPrice?.unit || "day"}</span>
      </p>
      {otherPrices.map(({ amount, unit }) => (
        <p key={unit} className="text-sm text-muted">
          or {formatMoney(amount)} / {unit}
        </p>
      ))}

      {types.length > 1 && (
        <div role="group" aria-label="Rental type" className="mt-4 flex flex-wrap gap-2">
          {types.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === typeId}
              onClick={() => setTypeId(id)}
              className={`min-h-11 flex-1 border px-3 text-sm font-medium ${
                id === typeId ? "border-navy bg-navy text-white" : "border-line hover:border-violet"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 border-t border-line pt-3">
        <RentalCalendar
          {...dates}
          blockedDays={blockedDays}
          onChange={(next) => {
            setDates(next);
            setError("");
          }}
        />
      </div>

      {typeId === "hourly" && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <TimeField label="Pick-up" value={pickupTime} date={dates.start} blackouts={blackouts} onChange={setPickupTime} />
          <TimeField label="Return" value={returnTime} date={dates.end || dates.start} blackouts={blackouts} onChange={setReturnTime} />
        </div>
      )}

      {dates.start && type && (
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between gap-3 text-muted">
            <dt>Dates</dt>
            <dd>
              {shortDate(dates.start)}
              {dates.end && dates.end > dates.start && ` to ${shortDate(dates.end)}`}
            </dd>
          </div>
          <div className="flex justify-between gap-3 text-muted">
            <dt>
              {formatMoney(rate)} × {units} {type.unit}
              {units === 1 ? "" : "s"}
            </dt>
            <dd>{formatMoney(totalPrice)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-muted">
            <dt>Refundable deposit</dt>
            <dd>{formatMoney(deposit)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-line pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatMoney(totalPrice + deposit)}</dd>
          </div>
        </dl>
      )}

      <p role="alert" className="mt-3 text-sm font-medium text-red-700 empty:hidden">
        {error}
      </p>
      <button
        type="button"
        onClick={handleRequest}
        disabled={!product.is_available}
        className="mt-4 h-12 w-full bg-navy font-semibold text-white transition-colors hover:bg-navy-soft disabled:cursor-not-allowed disabled:bg-tint disabled:text-muted"
      >
        {product.is_available ? "Request to rent" : "Currently unavailable"}
      </button>
      <p className="mt-3 text-center text-sm text-muted">You pay only after the owner accepts.</p>
    </section>
  );
};

// On a phone the box sits below the photos, so the price and a way to reach
// the calendar stay at the bottom of the screen.
export const MobileBookingBar = ({ product }) => {
  const { amount, unit } = getPrice(product);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-3 lg:hidden">
      <p className="font-bold">
        {formatMoney(amount)}
        <span className="block text-sm font-normal text-muted">per {unit}</span>
      </p>
      <button
        type="button"
        disabled={!product.is_available}
        onClick={() => document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" })}
        className="h-12 bg-navy px-6 font-semibold text-white disabled:bg-tint disabled:text-muted"
      >
        {product.is_available ? "Choose dates" : "Unavailable"}
      </button>
    </div>
  );
};

export default BookingBox;
