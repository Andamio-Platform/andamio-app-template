import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]),
    // API key for server-side requests to Andamio Gateway
    // This key is used for all proxied requests - usage is billed to the app developer
    ANDAMIO_API_KEY: z.string().min(1),
    // GitHub integration for in-app feedback/issue reporting
    // Fine-grained PAT with "Issues: Read and write" on the target repo
    GITHUB_TOKEN: z.string().optional(),
    // Target repo for issues, e.g. "your-org/your-repo"
    GITHUB_REPO: z.string().optional(),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    // Unified API Gateway - combines DB API, Andamioscan, and TX API
    NEXT_PUBLIC_ANDAMIO_GATEWAY_URL: z.url(),
    NEXT_PUBLIC_CARDANO_NETWORK: z.enum(["mainnet", "preprod", "preview"]).default("preprod"),
    NEXT_PUBLIC_ACCESS_TOKEN_POLICY_ID: z.string().length(56),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    ANDAMIO_API_KEY: process.env.ANDAMIO_API_KEY,
    NEXT_PUBLIC_ANDAMIO_GATEWAY_URL: process.env.NEXT_PUBLIC_ANDAMIO_GATEWAY_URL,
    NEXT_PUBLIC_CARDANO_NETWORK: process.env.NEXT_PUBLIC_CARDANO_NETWORK,
    NEXT_PUBLIC_ACCESS_TOKEN_POLICY_ID: process.env.NEXT_PUBLIC_ACCESS_TOKEN_POLICY_ID,
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
    GITHUB_REPO: process.env.GITHUB_REPO,
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
