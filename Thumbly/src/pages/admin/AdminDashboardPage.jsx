import {
  ArrowRight,
  BriefcaseBusiness,
  CircleUserRound,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAdminData } from "../../components/AdminDataProvider";
import VisitorMap from "../../components/adminComponents/VisitorMap";
import { getVisitorGraphCoordinates, getVisitorMapCoordinates } from "../../features/visitors/visitorsApis";
import { useQuery } from "@tanstack/react-query";
import VisitorActivityChart from "../../components/adminComponents/VisitorActivityChart";
export default function AdminDashboardPage() {
  const {
    data: graphMapLocations,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["visitorGraphCoordinatesOne"],
    queryFn: getVisitorMapCoordinates,
  });
  // 2. Fetch graph coordinates
  const {
    data: graphCoordinates,
    isLoading: isGraphLoading,
    error: graphError,
    refetch: refetchGraph,
  } = useQuery({
    queryKey: ["visitorGraphCoordinatesTwo"],
    queryFn: () => getVisitorGraphCoordinates(),
  });

  const { data } = useAdminData();
  const activeServices = data.services.filter(
    (item) => item.status === "Active",
  ).length;
  const activeProviders = data["service-providers"].filter(
    (item) => item.status === "Active",
  ).length;
  const serviceName = (id) =>
    data.services.find((item) => item.id === id)?.title || id;
  const locationName = (id) =>
    data.locations.find((item) => item.id === id)?.name || id;
  const userName = (id) =>
    data.users.find((item) => item.id === id)?.name || "Unknown user";
  const stats = [
    {
      label: "Total services",
      count: data.services.length,
      icon: BriefcaseBusiness,
      link: "/admin/services",
    },
    {
      label: "Total users",
      count: data.users.length,
      icon: Users,
      link: "/admin/users",
    },
    {
      label: "Service providers",
      count: data["service-providers"].length,
      icon: CircleUserRound,
      link: "/admin/service-providers",
    },
    {
      label: "Locations",
      count: data.locations.length,
      icon: MapPin,
      link: "/admin/locations",
    },
    {
      label: "Active services",
      count: activeServices,
      icon: BriefcaseBusiness,
      link: "/admin/services",
    },
    {
      label: "Active providers",
      count: activeProviders,
      icon: CircleUserRound,
      link: "/admin/service-providers",
    },
  ];
  const actions = [
    ["Create service", "services"],
    ["Create user", "users"],
    ["Add provider", "service-providers"],
    ["Add location", "locations"],
  ];
  const activity = [
    ...data.services.map((item) => ({
      id: item.id,
      text: `Service “${item.title}” is in the directory`,
      date: item.createdAt,
      kind: "Service",
    })),
    ...data.users.map((item) => ({
      id: item.id,
      text: `${item.name} is registered`,
      date: item.createdAt,
      kind: "User",
    })),
    ...data["service-providers"].map((item) => ({
      id: item.id,
      text: `${userName(item.userId)} provides ${item.serviceIds.map(serviceName).join(", ") || "local services"}`,
      date: item.createdAt,
      kind: "Provider",
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const recentServices = [...data.services]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);
  const recentUsers = [...data.users]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-500">
            Here’s an overview of your local service directory.
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
            Dashboard overview
          </h2>
        </div>
        <span className="w-fit rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">
          Demo data · saved in this browser
        </span>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 h-[80vh]  sm:h-80">
        <VisitorMap apiData={graphMapLocations?.data} />
        <VisitorActivityChart apiData={graphCoordinates?.data} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 mt-10">
        {stats.map(({ label, count, icon: Icon, link }) => (
          <Link
            key={label}
            to={link}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <Icon size={20} />
              </span>
              <ArrowRight size={17} className="text-slate-400" />
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-500">{label}</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-slate-900">
              {count}
            </p>
          </Link>
        ))}
      </section>
      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Recent services
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Latest service records in the directory.
              </p>
            </div>
            <Link
              to="/admin/services"
              className="text-sm font-bold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-5 divide-y divide-slate-100">
            {recentServices.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {service.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {service.locations.map(locationName).join(", ") ||
                      "No areas assigned"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${service.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}
                >
                  {service.status}
                </span>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h3 className="font-display text-lg font-extrabold text-slate-900">
            Quick actions
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage directory data.
          </p>
          <div className="mt-5 grid gap-2">
            {actions.map(([label, entity]) => (
              <Link
                key={entity}
                to={`/admin/${entity}/create`}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:border-primary/30 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Plus size={16} className="text-primary" />
                  {label}
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
            ))}
          </div>
        </article>
      </section>
      <section className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Recently registered users
            </h3>
            <Link
              to="/admin/users"
              className="text-sm font-bold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {recentUsers.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <span className="text-xs text-slate-500">{user.createdAt}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h3 className="font-display text-lg font-extrabold text-slate-900">
            Recent activity
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Latest sample directory activity.
          </p>
          <div className="mt-4 divide-y divide-slate-100">
            {activity.map((item) => (
              <div
                key={`${item.kind}-${item.id}`}
                className="flex items-start justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    {item.text}
                  </p>
                  <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                    {item.kind}
                  </span>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
                  {item.date}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
