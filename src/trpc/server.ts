import "server-only";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { headers } from "next/headers";
import { cache, createElement, type ReactNode } from "react";

import { appRouter, createCaller, type AppRouter } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";
import { createQueryClient } from "./query-client";

/**
 * This wraps the `createTRPCContext` helper and provides the required context for the tRPC API when
 * handling a tRPC call from a React Server Component.
 */
const createContext = cache(async () => {
  const heads = new Headers(await headers());
  heads.set("x-trpc-source", "rsc");

  return createTRPCContext({
    headers: heads,
  });
});

/** One query client per server request. */
export const getQueryClient = cache(createQueryClient);

/**
 * Query options for prefetching in a React Server Component:
 *
 * @example
 * void getQueryClient().prefetchQuery(trpc.example.hello.queryOptions({ text: "world" }));
 */
export const trpc = createTRPCOptionsProxy<AppRouter>({
  ctx: createContext,
  router: appRouter,
  queryClient: getQueryClient,
});

/** Calls a procedure directly from a React Server Component, with no cache. */
export const caller = createCaller(createContext);

/** Hands the queries prefetched on the server to the client components below it. */
export function HydrateClient(props: { children: ReactNode }) {
  return createElement(
    HydrationBoundary,
    { state: dehydrate(getQueryClient()) },
    props.children,
  );
}
