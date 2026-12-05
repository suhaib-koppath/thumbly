import React, { createContext, useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";


const LocationContext = createContext(
  undefined
);

// Helper: Browser GPS coordinates 
function getCurrentPositionAsync() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Ee browser-il GPS support illa."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        reject(new Error(error.message || "GPS location edukkan pattiyilla."));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
}

// Helper: Coordinates + Reverse Geocoding (Place, District, State, Country)
async function fetchCurrentLocation() {
  const { lat, lng } = await getCurrentPositionAsync();

  const { data } = await axios.get(
    "https://nominatim.openstreetmap.org/reverse",
    {
      params: {
        lat,
        lon: lng,
        format: "json",
        addressdetails: 1,
      },
      headers: {
        "Accept-Language": "en",
      },
    }
  );

  const addr = data.address || {};

  return {
    latitude: lat,
    longitude: lng,
    place:
      addr.village ||
      addr.town ||
      addr.suburb ||
      addr.city ||
      addr.municipality ||
      "",
    district: addr.state_district || addr.county || "",
    state: addr.state || "",
    country: addr.country || "",
    postcode: addr.postcode || "",
    fullAddress: data.display_name || "",
  };
}

export const LocationProvider = ({
  children,
}) => {
  // User manually location select 
  const [manualLocation, setManualLocation] = useState(
    null
  );

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["current-location"],
    queryFn: fetchCurrentLocation,
    // staleTime: 1000 * 60 * 10, // 10 minutes cache
    retry: 1,
  });

  
  useEffect(() => {
    if (!("permissions" in navigator)) return;

    let permissionStatus= null;

    const handleChange = () => {
      if (permissionStatus?.state === "granted") {
        refetch();
      }
    };

    navigator.permissions
      .query({ name: "geolocation" })
      .then((status) => {
        permissionStatus = status;
        status.addEventListener("change", handleChange);
      })
      .catch(() => {});

    return () => {
      permissionStatus?.removeEventListener("change", handleChange);
    };
  }, [refetch]);

  const refreshLocation = () => {
    setManualLocation(null);
    refetch();
  };

  const activeLocation = manualLocation ?? data ?? null;

  return (
    <LocationContext.Provider
      value={{
        activeLocation,
        isLoading,
        isFetching,
        isError,
        error: error ?? null,
        refreshLocation,
        setManualLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

// Custom Hook
export const useLocationContext = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error(
      "useLocationContext must be used inside a LocationProvider"
    );
  }
  return context;
};