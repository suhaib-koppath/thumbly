import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ADMIN_DATA_KEY,
  initialAdminData,
  newRecordId,
  readAdminData,
  type AdminEntity,
  type AdminRecord,
  type AdminStore,
} from "../data/adminData";
type DataContextValue = {
  data: AdminStore;
  save: (entity: AdminEntity, record: AdminRecord) => void;
  remove: (entity: AdminEntity, id: string) => void;
  reset: () => void;
};
const AdminDataContext = createContext<DataContextValue | null>(null);
export function useAdminData() {
  const context = useContext(AdminDataContext);
  if (!context)
    throw new Error("useAdminData must be used inside AdminDataProvider");
  return context;
}
export function createAdminId(entity: AdminEntity) {
  return newRecordId(
    entity === "services"
      ? "S"
      : entity === "users"
        ? "U"
        : entity === "locations"
          ? "L"
          : "P",
  );
}
export default function AdminDataProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [data, setData] = useState<AdminStore>(() => readAdminData());
  useEffect(() => {
    localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(data));
  }, [data]);
  const value = useMemo<DataContextValue>(
    () => ({
      data,
      save: (entity, record) =>
        setData(
          (current) =>
            ({
              ...current,
              [entity]: current[entity].some((item) => item.id === record.id)
                ? current[entity].map((item) =>
                    item.id === record.id ? record : item,
                  )
                : [record, ...current[entity]],
            }) as AdminStore,
        ),
      remove: (entity, id) =>
        setData((current) => {
          const next = {
            ...current,
            [entity]: current[entity].filter((item) => item.id !== id),
          } as AdminStore;
          if (entity === "services") {
            next.users = next.users.map((user) => ({
              ...user,
              eligibleServiceIds: user.eligibleServiceIds.filter(
                (serviceId) => serviceId !== id,
              ),
            }));
            next["service-providers"] = next["service-providers"].map(
              (provider) => ({
                ...provider,
                serviceIds: provider.serviceIds.filter(
                  (serviceId) => serviceId !== id,
                ),
              }),
            );
          }
          if (entity === "locations") {
            next.services = next.services.map((service) => ({
              ...service,
              locations: service.locations.filter(
                (locationId) => locationId !== id,
              ),
            }));
            next["service-providers"] = next["service-providers"].map(
              (provider) => ({
                ...provider,
                locationIds: provider.locationIds.filter(
                  (locationId) => locationId !== id,
                ),
              }),
            );
            next.locations = next.locations.map((location) =>
              location.parentId === id
                ? { ...location, parentId: "" }
                : location,
            );
          }
          if (entity === "users")
            next["service-providers"] = next["service-providers"].filter(
              (provider) => provider.userId !== id,
            );
          return next;
        }),
      reset: () => {
        setData(initialAdminData);
        localStorage.removeItem(ADMIN_DATA_KEY);
      },
    }),
    [data],
  );
  return (
    <AdminDataContext.Provider value={value}>
      {children}
    </AdminDataContext.Provider>
  );
}
