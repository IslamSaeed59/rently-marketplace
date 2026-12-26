import { Link } from "react-router-dom";
import { MessageSquare, ShieldCheck, Undo2, Wallet } from "lucide-react";
import PageHeader from "../../components/PageHeader";

const FEATURES = [
  {
    icon: Wallet,
    title: "Payment in escrow",
    text: "The renter pays from the wallet after the owner accepts. The money stays in escrow until the item is back.",
  },
  {
    icon: Undo2,
    title: "Refundable deposit",
    text: "Every booking shows its deposit before you send the request. It returns to the renter with the item.",
  },
  {
    icon: ShieldCheck,
    title: "Identity check",
    text: "Members confirm who they are before they rent. In this public version the check is simulated.",
  },
  {
    icon: MessageSquare,
    title: "Chat and disputes",
    text: "Owner and renter talk in live chat. If something is wrong, the owner reports it and an admin decides.",
  },
];

const About = () => (
  <div className="min-h-screen bg-surface">
    <div className="page py-8 pb-16">
      <PageHeader title="About Rently" />
      <div className="max-w-prose space-y-4 text-lg text-muted">
        <p>
          Most of us own things we use twice a year, and need things we would use once. Rently connects the two: people
          list what they own, and others rent it by the hour, day, week or month.
        </p>
        <p>
          This is a portfolio project. The people, listings and payments you see are sample data, and the database goes
          back to its starting point every day, so feel free to try everything.
        </p>
      </div>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-2xl border border-line bg-white p-6">
            <Icon size={24} className="mb-4 text-violet-deep" aria-hidden="true" />
            <h2 className="mb-2 text-lg font-semibold">{title}</h2>
            <p className="text-muted">{text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/search"
          className="inline-flex h-12 items-center rounded-lg bg-navy px-6 font-semibold text-white hover:bg-navy-soft"
        >
          Browse products
        </Link>
        <Link
          to="/faq"
          className="inline-flex h-12 items-center rounded-lg border border-navy px-6 font-semibold hover:bg-tint"
        >
          Read the FAQ
        </Link>
      </div>
    </div>
  </div>
);

export default About;
