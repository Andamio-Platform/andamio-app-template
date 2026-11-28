import {
  defaultShouldDehydrateQuery,
  QueryClient,
} from "@tanstack/react-query";
import SuperJSON from "superjson";

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        // V2 Gateway API caching defaults
        // 5 min staleTime - data considered fresh for 5 minutes
        staleTime: 1000 * 60 * 5,
        // Browser: keep unused queries for 30 minutes. Server: never start a
        // gc timer. Each server render gets its own client, dropped with the
        // request, and a timer keeps the async context it was created in,
        // which holds the request and its response until the timer fires.
        gcTime: typeof window === "undefined" ? Infinity : 1000 * 60 * 30,
        // Don't refetch on window focus - rely on explicit invalidation
        refetchOnWindowFocus: false,
        // Single retry on failure
        retry: 1,
      },
      dehydrate: {
        serializeData: SuperJSON.serialize,
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
      hydrate: {
        deserializeData: SuperJSON.deserialize,
      },
    },
  });
