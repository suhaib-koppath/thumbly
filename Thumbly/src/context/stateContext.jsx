import { FileTextSparkles } from "lucide-react";
import { createContext, useContext, useEffect, useState } from "react";
import { getServices } from "../features/service/serviceApis";
import { getTopServiceProviders } from "../features/providers/providers";
import contactInfoApis from "../features/contactInfo/contactInfoApis";
import { sendClientEnvironmentInfo } from "../utils/webVisitors";
import { useLocationContext } from "./locationContext";

const StateContext = createContext(null);

/**
 * Authentication context provider that restores the logged-in user
 * from localStorage token on initial load and exposes auth state/actions.
 */
export function StateProvider({ children }) {
  const [currentLocation, setCurrentLocation] = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  const [homePageData, setHomePageData] = useState(null);
  const [homeDataLoading, setHomeDataLoading] = useState(true);

  const [contactInfo, setContactInfo] = useState({});
  const [contactInfoLoading, setContactInfoLoading] = useState(true);

  const { activeLocation } = useLocationContext();

  useEffect(() => {
    // console.log("Active location changed:", activeLocation);
    if (activeLocation) fetchSearvices();
  }, [currentLocation, searchQuery, activeLocation]);

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchSearvices = async () => {
    try {
      // setHomeDataLoading(true);
      if (!currentLocation) return;
      if (!activeLocation) return;
      const [servicesData, topProvidersData] = await Promise.all([
        getServices({
          page: 1,
          limit: 8,
          locationId: currentLocation,
          search: searchQuery,
        }),
        getTopServiceProviders({
          locationId: currentLocation,
        }),
      ]);

      setHomePageData({
        servicesData: servicesData?.data?.services,
        topProvidersData: topProvidersData?.data,
      });
    } catch (error) {
      console.error(error?.response?.data || error.message);
    } finally {
      // setHomeDataLoading(false);
    }
  };

  useEffect(() => {
    fetchContactInfo();
  }, []);

  useEffect(() => {
    if (activeLocation ) sendClientEnvironmentInfo({ activeLocation });
  }, [activeLocation]);

  const fetchContactInfo = async () => {
    "";
    try {
      setContactInfoLoading(true);
      const contactInfo = await contactInfoApis.getPrimaryContact();
      setContactInfo(contactInfo.data);
    } catch (error) {
      console.error(error?.response?.data || error.message);
    } finally {
      setContactInfoLoading(false);
    }
  };
  const value = {
    currentLocation,
    setCurrentLocation,
    homeDataLoading,
    searchQuery,
    setSearchQuery,
    homePageData,
    // setHomePageData,
    contactInfo,
    setContactInfo,
    contactInfoLoading,
    isOnline,
  };

  return (
    <StateContext.Provider value={value}>{children}</StateContext.Provider>
  );
}

/**
 * Hook to access state and helper functions.
 */
export function useStateContext() {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error("StateContext must be used within an StateProvider.");
  }
  return context;
}
