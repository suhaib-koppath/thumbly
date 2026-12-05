import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/theme.css";
import App from "./App";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StateProvider } from "./context/stateContext";
import { AuthProvider } from "./context/authContext";
import { BrowserRouter } from "react-router-dom";
import { LocationProvider } from "./context/locationContext";

// Create a single shared QueryClient instance for the entire app
const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
      <LocationProvider>
        <StateProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </StateProvider>
        </LocationProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
