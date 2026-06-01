import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth-client";

// fallow-ignore-next-line complexity
export function useSession() {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const { data, error } = await authClient.getSession();
      if (error || !data) {
        return null;
      }
      return data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes session cache
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();
      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.setQueryData(["session"], null);
      window.location.href = "/";
    },
  });

  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    isAuthenticated: !!data?.user,
    isLoading,
    error,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
