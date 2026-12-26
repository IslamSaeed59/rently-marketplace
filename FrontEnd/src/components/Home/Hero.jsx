import { Link } from "react-router-dom";
import SearchBar from "./SearchBar";

const Hero = () => {
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  return (
    <section className="on-navy bg-navy text-white">
      <div className="page py-16 md:py-24">
        <h1 className="max-w-3xl text-4xl font-bold md:text-6xl">
          Rent it for a day. <span className="text-violet">Skip buying it.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-white/80 md:text-lg">
          Cameras, laptops, lights and more, from people near you. Your payment stays
          in escrow until the item is returned.
        </p>
        <div className="mt-10 max-w-4xl">
          <SearchBar />
        </div>
        {!isLoggedIn && (
          <p className="mt-6 text-sm text-white/80">
            Just looking around?{" "}
            <Link to="/login" className="inline-block py-2 font-semibold text-violet underline underline-offset-4">
              Try the demo
            </Link>{" "}
            without signing up.
          </p>
        )}
      </div>
    </section>
  );
};

export default Hero;
