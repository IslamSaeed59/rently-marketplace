import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as LucideIcons from "lucide-react";
import { getAllCategories } from "../../server/Api";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllCategories()
      .then((items) => setCategories(items.filter((item) => !item.parent_id)))
      .catch((error) => console.error("Failed to fetch categories:", error))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && categories.length === 0) return null;

  return (
    <section className="page pt-14">
      <h2 className="text-2xl font-bold">Browse by category</h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {loading
          ? Array.from({ length: 6 }, (_, index) => (
              <li key={index} className="h-28 animate-pulse rounded-2xl bg-tint" />
            ))
          : categories.map((category) => {
              const Icon = LucideIcons[category.icon] || LucideIcons.Package;
              return (
                <li key={category.id}>
                  <Link
                    to={`/category/${category.slug}`}
                    className="flex h-full flex-col gap-4 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-violet hover:bg-tint"
                  >
                    <Icon size={24} strokeWidth={1.75} className="text-violet-deep" aria-hidden="true" />
                    <span className="font-medium leading-snug">{category.name}</span>
                  </Link>
                </li>
              );
            })}
      </ul>
    </section>
  );
};

export default Categories;
