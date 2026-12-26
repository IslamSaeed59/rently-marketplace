import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Package, TrendingUp, Users, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Avatar from "../../components/Products/Avatar";
import { getImageUrl } from "../../config";
import { getDashboardStats } from "../../server/AdminApi";
import { formatMoney, getPrice } from "../../utils/product";

const ICONS = { Products: Package, Members: Users, "Platform fees": Wallet, "Accepted bookings": TrendingUp };

const Card = ({ title, to, linkLabel, children }) => (
  <section className="rounded-2xl border border-line bg-white p-5">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {to && (
        <Link to={to} className="flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-violet-deep hover:underline">
          {linkLabel}
          <span className="sr-only">: {title.toLowerCase()}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
    {children}
  </section>
);

const DailyBars = ({ data, name, format }) =>
  data.length === 0 ? (
    <p className="py-16 text-center text-muted">Nothing in the last 14 days.</p>
  ) : (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--color-muted)", fontSize: 12 }} />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            width={48}
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
          />
          <Tooltip cursor={{ fill: "var(--color-tint)" }} formatter={(value) => [format(value), name]} />
          <Bar dataKey="value" fill="var(--color-violet-deep)" radius={[4, 4, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

const toNumbers = (rows = []) => rows.map((row) => ({ ...row, value: Number(row.value) }));

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    getDashboardStats()
      .then(setData)
      .catch((error) => {
        console.error("Error fetching dashboard data:", error);
        setHasError(true);
      });
  }, []);

  if (!data) {
    return (
      <p className="py-24 text-center text-muted">
        {hasError ? "The dashboard could not be loaded. Refresh the page to try again." : "Loading the dashboard..."}
      </p>
    );
  }

  const { stats, recentProducts, latestUsers, topCategories, charts } = data;
  const mostProducts = Math.max(...topCategories.map(({ product_count }) => product_count), 1);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <dl className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map(({ name, value, trend }) => {
          const Icon = ICONS[name] || TrendingUp;
          return (
            <div key={name} className="rounded-2xl border border-line bg-white p-5">
              <dt className="flex items-center gap-2 text-sm text-muted">
                <Icon size={18} className="text-violet-deep" aria-hidden="true" />
                {name}
              </dt>
              <dd className="mt-2 text-2xl font-bold">{value}</dd>
              <dd className="mt-1 text-sm text-muted">{trend}</dd>
            </div>
          );
        })}
      </dl>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Accepted bookings, last 14 days (EGP)">
          <DailyBars data={toNumbers(charts?.revenue)} name="Accepted" format={formatMoney} />
        </Card>
        <Card title="New members, last 14 days">
          <DailyBars data={toNumbers(charts?.users)} name="New members" format={String} />
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Newest products" to="/admin/products" linkLabel="See all">
          <ul className="space-y-3">
            {recentProducts.map((product) => {
              const { amount, unit } = getPrice(product);
              return (
                <li key={product.id} className="flex items-center gap-3">
                  <img
                    src={getImageUrl(product.primary_image)}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover"
                  />
                  <div className="min-w-0">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted">
                      {formatMoney(amount)} / {unit}, {product.seller_name}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Newest members" to="/admin/customers" linkLabel="See all">
          <ul className="space-y-3">
            {latestUsers.map((user) => (
              <li key={user.id} className="flex items-center gap-3">
                <Avatar name={`${user.Firstname} ${user.LastName}`} image={user.profile_image} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-medium">
                    {user.Firstname} {user.LastName}
                    {Boolean(user.is_verified) && (
                      <BadgeCheck size={16} className="text-green-700" role="img" aria-label="Verified" />
                    )}
                  </p>
                  <p className="text-sm text-muted">
                    Joined {new Date(user.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Products by category" to="/admin/categories" linkLabel="See all">
          <ul className="space-y-4">
            {topCategories.map(({ name, product_count }) => (
              <li key={name}>
                <p className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span>{name}</span>
                  <span className="font-semibold">{product_count}</span>
                </p>
                <div className="h-2 rounded-full bg-tint">
                  <div
                    className="h-full rounded-full bg-violet-deep"
                    style={{ width: `${(product_count / mostProducts) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
