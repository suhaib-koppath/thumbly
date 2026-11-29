import {
  createContext,
  useContext,
  useState,
} from "react";


const StateContext = createContext(null);

/**
 * Authentication context provider that restores the logged-in user
 * from localStorage token on initial load and exposes auth state/actions.
 */
export function StateProvider({ children }) {
  const [currentLocation, setCurrentLocation] = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  const value = {
    currentLocation,
    setCurrentLocation,
    searchQuery,
    setSearchQuery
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