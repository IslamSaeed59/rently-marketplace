import { Link } from "react-router-dom";

const GROUPS = [
  {
    title: "Rent",
    links: [
      ["All products", "/search"],
      ["My rentals", "/profile/my-rentals"],
      ["Favorites", "/profile/favorites"],
    ],
  },
  {
    title: "Earn",
    links: [
      ["List an item", "/products/create"],
      ["Booking requests", "/profile/booking-requests"],
      ["Wallet", "/profile/wallet"],
    ],
  },
  {
    title: "Rently",
    links: [
      ["About", "/about"],
      ["FAQ", "/faq"],
      ["Contact", "/contact"],
      ["Privacy policy", "/privacy-policy"],
      ["Terms of use", "/terms-of-use"],
    ],
  },
];

const Footer = () => (
  <footer className="on-navy bg-navy text-white">
    <div className="page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
      <div>
        <p className="text-2xl font-bold">Rently</p>
        <p className="mt-3 max-w-xs text-sm text-white/75">
          Rent things from people near you, with the payment held in escrow until the item is back.
        </p>
      </div>
      {GROUPS.map(({ title, links }) => (
        <nav key={title} aria-label={title}>
          <h2 className="font-semibold">{title}</h2>
          <ul className="mt-2 text-sm text-white/75">
            {links.map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="inline-block py-2 hover:text-white hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    <div className="border-t border-white/15">
      <p className="page py-5 text-sm text-white/75">
        A portfolio project. The people, listings and payments here are sample data.
      </p>
    </div>
  </footer>
);

export default Footer;
