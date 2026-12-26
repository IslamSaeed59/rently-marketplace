const TONES = {
  amber: "bg-amber-100 text-amber-900",
  green: "bg-green-100 text-green-900",
  red: "bg-red-100 text-red-900",
  violet: "bg-tint text-violet-deep",
  gray: "bg-slate-100 text-slate-700",
};

const StatusBadge = ({ tone = "gray", children }) => (
  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${TONES[tone]}`}>
    {children}
  </span>
);

export default StatusBadge;
