import { CalendarCheck, HandCoins, PackageCheck } from "lucide-react";

const STEPS = [
  {
    icon: CalendarCheck,
    title: "Request your dates",
    text: "Pick the days you need. The owner accepts or declines your request.",
  },
  {
    icon: HandCoins,
    title: "Pay into escrow",
    text: "Rently holds the rental fee and the deposit. The owner is not paid yet.",
  },
  {
    icon: PackageCheck,
    title: "Return it, get your deposit",
    text: "The owner is paid and your deposit goes back to your wallet.",
  },
];

const HowItWorks = () => (
  <section className="bg-tint">
    <div className="page py-14">
      <h2 className="text-2xl font-bold">How renting works</h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <li key={title}>
            <Icon size={28} strokeWidth={1.75} className="text-violet-deep" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold">
              {index + 1}. {title}
            </h3>
            <p className="mt-2 max-w-sm text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HowItWorks;
