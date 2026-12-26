import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import locations from "../../locations.json";

// Search box of the home page and the results page. Give it a new `key` to
// start over with other values.
const SearchBar = ({ keyword: startKeyword = "", governorate: startGovernorate = "", category = "" }) => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState(startKeyword);
  const [governorate, setGovernorate] = useState(startGovernorate);

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (governorate) params.set("gov", governorate);
    if (category) params.set("cat", category);
    navigate(`/search?${params}`);
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-2 rounded-2xl bg-white p-2 text-navy md:flex-row md:items-center"
    >
      <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
        <Search size={20} className="shrink-0 text-violet-deep" aria-hidden="true" />
        <span className="sr-only">What do you want to rent?</span>
        <input
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="What do you want to rent?"
          className="h-12 w-full min-w-0 bg-transparent px-1 text-base placeholder:text-muted"
        />
      </label>
      <label className="flex items-center gap-3 border-t border-line px-3 md:w-56 md:border-l md:border-t-0">
        <MapPin size={20} className="shrink-0 text-violet-deep" aria-hidden="true" />
        <span className="sr-only">City</span>
        <select
          value={governorate}
          onChange={(event) => setGovernorate(event.target.value)}
          className="h-12 w-full min-w-0 bg-transparent text-base"
        >
          <option value="">Anywhere in Egypt</option>
          {locations.governorates.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="h-12 bg-violet px-8 font-semibold text-navy transition-colors hover:bg-violet-pale"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
