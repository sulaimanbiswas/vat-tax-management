"use client";

import { ILoginPayload, IUser } from "@/interface/auth";
import { createContext, useContext, useState } from "react";
import { useRouter } from "nextjs-toploader/app";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/config/axios";
import { toast } from "sonner";

interface IAuthContext {
    user: IUser | null;
    appLoading: boolean;
    loading: boolean;
    checkAuth: () => Promise<void>;
    login: (payload: ILoginPayload) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<IAuthContext | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [loading, setLoading] = useState<boolean>(false);

    const {
        data: user,
        isLoading: appLoading,
        refetch
    } = useQuery<IUser | null>({
        queryKey: ["authUser"],
        queryFn: async () => {
            const response = await api.get("/auth/me");
            return response.data?.data;
        },
        retry: false,
        refetchOnWindowFocus: false,
    })

    const checkAuth = async () => {
        await refetch();
    };

    const login = async (payload: ILoginPayload) => {
        setLoading(true);
        try {
            const response = await api.post("/auth/login", payload,)

            if (response.status === 200) {
                toast.success("Login successful", {
                    description: "You have successfully logged in.",
                });
                await checkAuth();
                router.push("/dashboard");
            }
        } catch (error: any) {
            toast.error("Login failed. Please try again.", {
                description: error.response?.data?.message || "Please check your credentials and try again.",
            });
        } finally {
            setLoading(false);
        }
    }

    const logout = async () => {
        setLoading(true);
        try {
            await api.post("/auth/logout");
            toast.success("Logout successful", {
                description: "You have successfully logged out.",
            });
        }
        catch (error: any) {
            toast.error("Logout failed. Please try again.", {
                description: error.response?.data?.message || "Please try again.",
            });
        } finally {
            setLoading(false);
            queryClient.clear();
            router.push("/login");
        }
    }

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
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

export default AuthContext; 