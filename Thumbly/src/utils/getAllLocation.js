import toast from "react-hot-toast";
import { useStateContext } from "../context/stateContext";
import { getAllLocations } from "../features/location/location";

import { useState, useEffect } from "react";

const useGetAllLocation = () => {
  const { setCurrentLocation } = useStateContext();
  const [locations, setLocations] = useState([]);
  useEffect(() => {
    fetchLocations();
  }, []);
  const fetchLocations = async () => {
    try {
      const locations = await getAllLocations();
      setLocations(locations?.data?.locations);
      setCurrentLocation(locations?.data[0]);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "location fetch failed",
      );
    }
  };
  return locations;
};

export default useGetAllLocation;
