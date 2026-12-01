import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getUserProfile } from "../features/auth/authApis";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

/**
 * Authentication context provider that restores the logged-in user
 * from localStorage token on initial load and exposes auth state/actions.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userloading, setuserLoading] = useState(true);
  const token = localStorage.getItem("token");
  const fetchUser = async () => {
    try {
      setuserLoading(true);
      if (!token) {
        setUser(null);
        setuserLoading(false);
        return;
      }
      const userData = await getUserProfile();
      setUser(userData.user ?? null);
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setuserLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [token]);

  // const signUpUser = async ({
  //   fullName,
  //   email,
  //   password,
  // }: {
  //   fullName: string;
  //   email: string;
  //   password: string;
  // }) => {
  //   try {
  //     if (!fullName || !email || !password) {
  //       alert("all filed is requierd");
  //       return;
  //     }
  //     const userData = await registerUser({
  //       fullName: fullName.trim(),
  //       email: email.trim(),
  //       password: password.trim(),
  //     });
  //     if (userData?.token) {
  //       localStorage.setItem("token", userData.token);
  //     }
  //     setUser(userData?.user ?? null);
  //     navigate("/home");
  //   } catch (error: unknown) {
  //     const message =
  //       (error as { response?: { data?: { error?: string; message?: string } } })
  //         ?.response?.data?.error ||
  //       (error as { response?: { data?: { message?: string } } })?.response?.data
  //         ?.message ||
  //       (error instanceof Error ? error.message : "Sign up failed");
  //     alert(message);
  //   }
  // };

  // const signInUser = async (
  //   { email, password }: { email: string; password: string },
  //   redirectTo = "/home"
  // ) => {
  //   try {
  //     if (!email || !password) {
  //       alert("all filed is requierd");
  //       return;
  //     }
  //     const userData = await loginUser({
  //       email: email.trim(),
  //       password: password.trim(),
  //     });
  //     if (userData?.token) {
  //       localStorage.setItem("token", userData.token);
  //     }
  //     setUser(userData?.user ?? null);
  //     navigate(redirectTo || "/home");
  //   } catch (error: unknown) {
  //     const message =
  //       (error as { response?: { data?: { error?: string; message?: string } } })
  //         ?.response?.data?.error ||
  //       (error as { response?: { data?: { message?: string } } })?.response?.data
  //         ?.message ||
  //       (error instanceof Error ? error.message : "Sign in failed");
  //     alert(message);
  //   }
  // };

  const signOutUser = useCallback(() => {
    setUser(null);
    localStorage.removeItem("token");
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      signOutUser,
      userloading,
    }),
    [signOutUser, user, userloading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access authentication state and helper functions.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
