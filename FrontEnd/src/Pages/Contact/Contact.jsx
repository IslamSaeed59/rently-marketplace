import { useState } from "react";
import { CircleCheck } from "lucide-react";
import PageHeader from "../../components/PageHeader";

const FIELD = "mt-1.5 w-full border border-line bg-white px-4 font-normal";

const Contact = () => {
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    event.target.reset();
    setIsDone(true);
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="page py-8 pb-16">
        <PageHeader
          title="Contact us"
          text="This is a demo, so the form shows how it works but does not send your message anywhere."
        />
        <form
          onSubmit={handleSubmit}
          onChange={() => setIsDone(false)}
          className="max-w-2xl space-y-5 rounded-2xl border border-line bg-white p-6 text-sm font-medium"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label>
              Name
              <input required name="name" autoComplete="name" className={`${FIELD} h-12`} />
            </label>
            <label>
              Email
              <input required name="email" type="email" autoComplete="email" className={`${FIELD} h-12`} />
            </label>
          </div>
          <label className="block">
            Message
            <textarea required name="message" rows={6} className={`${FIELD} py-3`} />
          </label>
          <button type="submit" className="h-12 bg-navy px-8 text-base font-semibold text-white hover:bg-navy-soft">
            Send message
          </button>
          <p role="status" className="flex items-center gap-2 text-green-800 empty:hidden">
            {isDone && (
              <>
                <CircleCheck size={18} aria-hidden="true" />
                The form works. Nothing was sent, because this is a demo.
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
};

export default Contact;
