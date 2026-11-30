import { FileTextSparkles } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { getServices } from "../features/service/serviceApis";
import { getTopServiceProviders } from "../features/providers/providers";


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

  useEffect(() => {
    fetchSearvices();
  }, [currentLocation?._id, searchQuery]);

  const fetchSearvices = async () => {
    try {
      setHomeDataLoading(true)
      if (!currentLocation) return;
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
      console.log("topProvidersData = ",topProvidersData);
      console.log("servicesData = ",servicesData);

      setHomePageData({
        servicesData: servicesData?.data?.services,
        topProvidersData: topProvidersData?.data,
      });
    } catch (error) {
      console.error(error?.response?.data || error.message);
    }finally{
      setHomeDataLoading(FileTextSparkles)
    }
  };

  const value = {
    currentLocation,
    setCurrentLocation,homeDataLoading,
    searchQuery,
    setSearchQuery,homePageData, setHomePageData
  }

  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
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