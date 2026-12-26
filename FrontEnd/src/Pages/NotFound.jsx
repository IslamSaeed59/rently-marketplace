import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="page flex min-h-screen flex-col-reverse items-center justify-center gap-10 py-10 md:flex-row md:justify-between">
    <div className="text-center md:text-left">
      <h1 className="text-4xl font-bold md:text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-lg text-muted">
        The page may have been removed, or the link has a typing mistake.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex h-12 items-center rounded-lg bg-navy px-8 font-semibold text-white hover:bg-navy-soft"
      >
        Go to the home page
      </Link>
    </div>
    <img src="/404 .png" alt="" className="w-full max-w-md" />
  </div>
);

export default NotFound;
