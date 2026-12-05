import toast from "react-hot-toast";
import { useStateContext } from "../context/stateContext";
import { getAllLocations } from "../features/location/location";

import { useQuery } from "@tanstack/react-query";
import { useLocationContext } from "../context/locationContext";

const useGetAllLocation = () => {
  const { currentLocation, setCurrentLocation } = useStateContext();
  const { activeLocation } = useLocationContext();
  const { data: locations = [] } = useQuery({
    queryKey: ["locations"],
    queryFn: async () => {
      if(!activeLocation) return []; // If activeLocation is not available, return an empty array
      const { latitude:lat, longitude:lng } = activeLocation;
      try {
        // console.log("Fetching locations with lat:", lat, "and lng:", lng);
        const res = await getAllLocations({lat,lng});
        // 10.799911, 76.136743 THIRTHLA
        console.log(res);
        
        const locationList = res?.data?.locations ?? [];

        // Set default currentLocation if not already selected
        if (!currentLocation?._id) {
          const defaultLoc = locationList[0]?._id;
          // console.log(defaultLoc);
          if (defaultLoc) {
            setCurrentLocation(defaultLoc);
          }
        }

        return locationList;
      } catch (error) {
        console.error("Error fetching locations:", error);
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "location fetch failed",
        );
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // Cache locations for 5 minutes to avoid unnecessary refetches
  });

  return locations;
};

export default useGetAllLocation;
