import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import SiteLayout from "./components/SiteLayout";
import HomePage from "./pages/HomePage";
import DemoAuthProvider from "./components/DemoAuthProvider";
import AdminDataProvider from "./components/AdminDataProvider";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/authContext";
import AdminLayout from "./components/AdminLayout";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import ServicesListPage from "./pages/admin/ServicesListPage";
import UsersListPage from "./pages/admin/UsersListPage";
import ProvidersListPage from "./pages/admin/ProvidersListPage";
import LocationsListPage from "./pages/admin/LocationsListPage";
import AdminRecordFormPage from "./pages/admin/AdminRecordFormPage";
import ServiceFormPage from "./pages/admin/Form/ServiceFormPage";
import CreateServiceProviderPage from "./pages/admin/Form/ServiceProviderFormPage";
import ServiceDetailsPage from "./pages/ServiceDetailsPage";
import OtpVerificationPage from "./pages/OtpVerificationPage";
import ServicesPage from "./pages/ServicesPage";
import ProviderPage from "./pages/ProviderPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import GoogleCallbackPage from "./pages/GoogleCallbackPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AdminAuthProvider from "./components/AdminAuthProvider";
import LocationFormPage from "./pages/admin/Form/LocationFormPage";
import { StateProvider } from "./context/stateContext";
import AdminContactInfo from "./pages/admin/AdminContactInfo";
import AdminSuggestionsPage from "./pages/admin/AdminSuggestionsPage";
import LoadingPage from "./pages/LoadingPage";
import AuthSuccessPage from "./pages/AuthSuccess";
import ErrorPage from "./pages/ErrorPage";
export default function App() {
  return (
    // <DemoAuthProvider>
    //   <AdminAuthProvider>
    //     <AdminDataProvider>
          <AuthProvider>
            <StateProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route element={<AdminProtectedRoute />}>
                    <Route
                      path="/admin"
                      element={<Navigate to="/admin/dashboard" replace />}
                    />
                    <Route element={<AdminLayout />}>
                      <Route
                        path="/admin/dashboard"
                        element={<AdminDashboardPage />}
                      />
                      <Route
                        path="/admin/services"
                        element={<ServicesListPage />}
                      />
                      <Route path="/admin/users" element={<UsersListPage />} />
                      <Route
                        path="/admin/service-providers"
                        element={<ProvidersListPage />}
                      />
                      <Route
                        path="/admin/locations"
                        element={<LocationsListPage />}
                      />
                      <Route
                        path="/admin/:entity/create"
                        element={<AdminRecordFormPage />}
                      />
                      <Route
                        path="/admin/:entity/:id/edit"
                        element={<AdminRecordFormPage />}
                      />

                      <Route
                        path="/admin/services/new"
                        element={<ServiceFormPage />}
                      />

                      <Route
                        path="/admin/services/edit/:slug"
                        element={<ServiceFormPage />}
                      />
                      <Route
                        path="/admin/locations/new"
                        element={<LocationFormPage />}
                      />
                      <Route
                        path="/admin/locations/edit/:id"
                        element={<LocationFormPage />}
                      />
                      <Route
                        path="/admin/service-providers/new"
                        element={<CreateServiceProviderPage />}
                      />
                      <Route
                        path="/admin/service-providers/edit/:id"
                        element={<CreateServiceProviderPage />}
                      />
                      <Route
                        path="/admin/contactinfo"
                        element={<AdminContactInfo />}
                      />

                      <Route
                        path="/admin/suggestions"
                        element={<AdminSuggestionsPage />}
                      />
                    </Route>
                  </Route>
                  <Route element={<SiteLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route
                      path="/services/:slug"
                      element={<ServiceDetailsPage />}
                    />
                    <Route path="/providers/:id" element={<ProviderPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route
                      path="/auth/google/callback"
                      element={<GoogleCallbackPage />}
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                  <Route path="/verify-otp" element={<OtpVerificationPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/loading" element={<LoadingPage />} />
                  <Route
                    path="/forgot-password"
                    element={<ForgotPasswordPage />}
                  />
                  <Route path="/auth/success" element={<AuthSuccessPage />} />
                  <Route path="/error/:message" element={<ErrorPage />} />
                  <Route path="/error" element={<ErrorPage />} />
                </Routes>

                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 3500,
                    style: {
                      borderRadius: "12px",
                      fontSize: "13px",
                    },
                    success: {
                      style: {
                        background: "#f0fdf4",
                        color: "#166534",
                        border: "1px solid #bbf7d0",
                      },
                    },
                    error: {
                      style: {
                        background: "#fef2f2",
                        color: "#991b1b",
                        border: "1px solid #fecaca",
                      },
                    },
                  }}
                />
              </BrowserRouter>
            </StateProvider>
          </AuthProvider>
    //     </AdminDataProvider>
    //   </AdminAuthProvider>
    // </DemoAuthProvider>
  );
}
