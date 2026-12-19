// Tells Convex to trust sign-in tokens issued by our Clerk app (JWT template named "convex").
import type { AuthConfig } from "convex/server";
import { ENV } from "./model/constants";
import { requireEnv } from "./model/env";

export default {
  providers: [{ domain: requireEnv(ENV.clerkIssuerDomain), applicationID: "convex" }],
} satisfies AuthConfig;
