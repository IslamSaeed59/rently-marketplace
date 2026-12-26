import { Link } from "react-router-dom";

// The top of every account and information page.
const PageHeader = ({ title, text, parent, children }) => (
  <div className="mb-8">
    <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
      <Link to="/" className="hover:text-navy hover:underline">
        Home
      </Link>
      {parent && (
        <>
          <span aria-hidden="true"> / </span>
          <Link to={parent.to} className="hover:text-navy hover:underline">
            {parent.label}
          </Link>
        </>
      )}
    </nav>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        {text && <p className="mt-2 max-w-prose text-muted">{text}</p>}
      </div>
      {children}
    </div>
  </div>
);

export const PROFILE_PARENT = { to: "/profile", label: "Profile" };

export default PageHeader;
