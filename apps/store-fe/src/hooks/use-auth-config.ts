import { useQuery } from "@tanstack/react-query";
import { storeApi } from "../api/store-api.ts";

/** Whether Google sign-in is configured on the API (and with which client id). */
export function useAuthConfig() {
  const query = useQuery({
    queryKey: ["auth-config"],
    queryFn: storeApi.authConfig,
    staleTime: Infinity,
  });
  return query.data?.googleClientId ?? null;
}
