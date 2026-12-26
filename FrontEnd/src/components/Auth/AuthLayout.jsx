import { useId } from "react";
import { Check } from "lucide-react";

const POINTS = [
  "Rent for an hour, a day, a week or a month",
  "Pay only after the owner accepts",
  "Your deposit comes back when you return the item",
];

const AuthLayout = ({ title, text, children }) => (
  <div className="on-navy min-h-[80vh] bg-navy text-white">
    <div className="page grid gap-12 py-10 md:py-16 lg:grid-cols-2 lg:gap-24">
      <div className="hidden lg:block lg:pt-16">
        <p className="max-w-md text-4xl font-bold leading-tight">Rent anything, from people near you</p>
        <ul className="mt-8 space-y-4 text-slate-300">
          {POINTS.map((point) => (
            <li key={point} className="flex items-center gap-3">
              <Check size={20} className="shrink-0 text-violet" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-3xl font-bold">{title}</h1>
        {text && <p className="mt-2 text-slate-300">{text}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  </div>
);

export const Field = ({ label, error, hint, className = "", ...props }) => {
  const id = useId();
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`h-12 w-full border bg-white/5 px-4 text-white ${error ? "border-red-400" : "border-white/30 hover:border-white/60"}`}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? "text-red-300" : "text-slate-300"}`}>
          {note}
        </p>
      )}
    </div>
  );
};

export const SubmitButton = ({ children, ...props }) => (
  <button
    type="submit"
    className="h-12 w-full bg-violet font-semibold text-navy transition-colors hover:bg-violet-pale disabled:opacity-50"
    {...props}
  >
    {children}
  </button>
);

export default AuthLayout;
