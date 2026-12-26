import { Check, Circle } from "lucide-react";
import { PASSWORD_RULES } from "../../utils/password";

const PasswordRules = ({ value }) => (
  <ul className="mt-3 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
    {PASSWORD_RULES.map(({ label, test }) => {
      const isMet = test(value);
      const Icon = isMet ? Check : Circle;
      return (
        <li key={label} className={`flex items-center gap-2 ${isMet ? "text-green-300" : "text-slate-300"}`}>
          <Icon size={14} aria-hidden="true" />
          {label}
          <span className="sr-only">{isMet ? "(done)" : "(missing)"}</span>
        </li>
      );
    })}
  </ul>
);

export default PasswordRules;
