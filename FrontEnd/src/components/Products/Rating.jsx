import { Star } from "lucide-react";

const Rating = ({ average, count, showLabel = false }) => {
  if (!count) {
    return <span className="text-sm font-medium text-violet-deep">New</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted">
      <Star size={16} className="fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-medium text-navy">
        <span className="sr-only">Rated </span>
        {Number(average).toFixed(1)}
      </span>
      <span>
        ({count}
        {showLabel ? ` ${count === 1 ? "review" : "reviews"}` : ""})
      </span>
    </span>
  );
};

export default Rating;
