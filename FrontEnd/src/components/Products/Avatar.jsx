import { getImageUrl } from "../../config";

// A person's photo, or their initials when they have none.
const Avatar = ({ name = "", image, className = "h-12 w-12" }) => {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
  return image ? (
    <img src={getImageUrl(image)} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-tint font-semibold text-violet-deep ${className}`}
    >
      {initials || "?"}
    </span>
  );
};

export default Avatar;
