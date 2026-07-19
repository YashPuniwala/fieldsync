import { QueryClient } from "@tanstack/react-query";

const globalForQueryClient = globalThis as unknown as {
  queryClient: QueryClient | undefined;
};

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000, // 30 seconds
        retry: 1,
        refetchOnWindowFocus: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

// Browser: use singleton to avoid recreating on each render
// Server: always create new client per request
export function getQueryClient() {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }
  if (!globalForQueryClient.queryClient) {
    globalForQueryClient.queryClient = makeQueryClient();
  }
  return globalForQueryClient.queryClient;
}
