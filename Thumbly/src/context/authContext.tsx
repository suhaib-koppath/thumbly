import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { getUserProfile, type AuthUser } from "../features/auth/authApis";

export interface AuthContextValue {
  user: AuthUser | null;
  setUser: Dispatch<SetStateAction<AuthUser | null>>;
  signOutUser: () => void;
  userloading: boolean;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Authentication context provider that restores the logged-in user
 * from localStorage token on initial load and exposes auth state/actions.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userloading, setuserLoading] = useState<boolean>(true);

  const fetchUser = useCallback(async () => {
    try {
      if (localStorage.getItem("token")) {
        try {
          const userData = await getUserProfile();
          console.log(userData);
          setUser(userData.user ?? null);
        } catch {
          localStorage.removeItem("token");
          setUser(null);
        }
      }
    } finally {
      setuserLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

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

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      setUser,
      signOutUser,
      userloading,
    }),
    [signOutUser, user, userloading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access authentication state and helper functions.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}