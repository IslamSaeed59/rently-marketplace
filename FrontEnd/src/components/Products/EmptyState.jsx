// What a list shows when it has nothing in it.
const EmptyState = ({ icon: Icon, title, text, children }) => (
  <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center">
    {Icon && <Icon size={32} strokeWidth={1.75} className="mx-auto mb-4 text-violet-deep" aria-hidden="true" />}
    <h2 className="text-lg font-semibold">{title}</h2>
    {text && <p className="mx-auto mt-2 max-w-md text-muted">{text}</p>}
    {children && <div className="mt-6">{children}</div>}
  </div>
);

export default EmptyState;
