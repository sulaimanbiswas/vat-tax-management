"use client";

import { ILoginPayload, IUser } from "@/interface/auth";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "nextjs-toploader/app";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/config/axios";
import { toast } from "sonner";
import { isPublicPagePath } from "@/lib/auth-routes";

interface IAuthContext {
  user: IUser | null;
  appLoading: boolean;
  loading: boolean;
  checkAuth: () => Promise<void>;
  login: (payload: ILoginPayload) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isPublicRoute = isPublicPagePath(pathname);

  const [loading, setLoading] = useState<boolean>(false);

  const {
    data: user,
    isLoading: appLoading,
    refetch,
  } = useQuery<IUser | null>({
    queryKey: ["authUser"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data?.data;
    },
    retry: false,
    refetchOnWindowFocus: "always",
    refetchInterval: 60_000,
    enabled: !isPublicRoute,
  });

  const accessSignature = user
    ? JSON.stringify([
        user._id,
        user.type,
        [...(user.role?.permissions ?? [])].sort(),
      ])
    : undefined;
  const previousAccess = useRef<string | undefined>(undefined);
  useEffect(() => {
    const previous = previousAccess.current;
    previousAccess.current = accessSignature;
    if (previous === undefined || previous === accessSignature) return;

    void queryClient.resetQueries({
      predicate: ({ queryKey }) =>
        queryKey[0] !== "authUser" && queryKey[0] !== "public-site-settings",
    });
  }, [accessSignature, queryClient]);

  const checkAuth = async () => {
    await refetch();
  };

  const login = async (payload: ILoginPayload) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", payload);
      if (response.status === 202) {
        toast.info(response.data.message);
        return true;
      }

      if (response.status === 200) {
        toast.success("Login successful", {
          description: "You have successfully logged in.",
        });
        await checkAuth();
        router.push("/dashboard");
      }
    } catch (error: any) {
      toast.error("Login failed. Please try again.", {
        description:
          error.response?.data?.message ||
          "Please check your credentials and try again.",
      });
    } finally {
      setLoading(false);
    }
    return false;
  };

  const logout = async () => {
    setLoading(true);
    try {
      const logoutRequest = () => api.post("/auth/logout");
      if (navigator.locks)
        await navigator.locks.request("vds-tds-session-refresh", logoutRequest);
      else await logoutRequest();
      toast.success("Logout successful", {
        description: "You have successfully logged out.",
      });
    } catch (error: any) {
      toast.error("Logout failed. Please try again.", {
        description: error.response?.data?.message || "Please try again.",
      });
    } finally {
      setLoading(false);
      queryClient.clear();
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        appLoading,
        loading,
        checkAuth,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
