import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { storeApi } from "../api/store-api.ts";
import { useCart } from "../state/use-cart.ts";

/** Live server-side pricing for the bag (offers, coupon, shipping). */
export function useCartQuote() {
  const { lines, couponCode } = useCart();
  const query = useQuery({
    queryKey: ["quote", lines, couponCode],
    queryFn: () => storeApi.quote(lines, couponCode),
    enabled: lines.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
  return {
    quote: lines.length > 0 ? (query.data?.quote ?? null) : null,
    isFetching: query.isFetching,
    error: query.error,
  };
}
