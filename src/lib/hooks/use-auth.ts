"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import { signIn, signOut } from "next-auth/react";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ADMIN" | "DISPATCHER" | "TECHNICIAN" | "CUSTOMER";
  companyId: string | null;
  emailVerified: boolean;
  company?: { id: string; name: string; slug: string; plan: string } | null;
}

export function useMe() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => api.get<CurrentUser>("/api/auth/me").then((r) => r.data),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (creds: { email: string; password: string }) => {
      const res = await signIn("credentials", {
        email: creds.email,
        password: creds.password,
        redirect: false,
      });

      if (res?.error) {
        throw new Error(res.error || "Invalid email or password");
      }

      // Fetch the authenticated user's details
      const meRes = await api.get<CurrentUser>("/api/auth/me");
      return meRes.data;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "me"], user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { email: string; password: string; name: string; companyId?: string; role?: string }) =>
      api.post<CurrentUser>("/api/auth/register", data).then((r) => r.data),
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "me"], user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async () => {
      await signOut({ redirect: false });
    },
    onSuccess: () => {
      queryClient.clear();
      router.push("/login");
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) =>
      api.post("/api/auth/forgot-password", { email }),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (data: { token: string; password: string }) =>
      api.post("/api/auth/reset-password", data),
  });
}
