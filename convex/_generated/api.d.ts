/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as admin from "../admin.js";
import type * as http from "../http.js";
import type * as loans from "../loans.js";
import type * as model_auth from "../model/auth.js";
import type * as model_availability from "../model/availability.js";
import type * as model_constants from "../model/constants.js";
import type * as model_dates from "../model/dates.js";
import type * as model_delivery from "../model/delivery.js";
import type * as model_env from "../model/env.js";
import type * as model_loanRules from "../model/loanRules.js";
import type * as model_loanViews from "../model/loanViews.js";
import type * as model_loans from "../model/loans.js";
import type * as model_notifications from "../model/notifications.js";
import type * as model_reminders from "../model/reminders.js";
import type * as model_signedRequests from "../model/signedRequests.js";
import type * as model_toolViews from "../model/toolViews.js";
import type * as model_tools from "../model/tools.js";
import type * as model_users from "../model/users.js";
import type * as model_validators from "../model/validators.js";
import type * as model_webhooks from "../model/webhooks.js";
import type * as notifications from "../notifications.js";
import type * as reminders from "../reminders.js";
import type * as seed from "../seed.js";
import type * as tools from "../tools.js";
import type * as users from "../users.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  http: typeof http;
  loans: typeof loans;
  "model/auth": typeof model_auth;
  "model/availability": typeof model_availability;
  "model/constants": typeof model_constants;
  "model/dates": typeof model_dates;
  "model/delivery": typeof model_delivery;
  "model/env": typeof model_env;
  "model/loanRules": typeof model_loanRules;
  "model/loanViews": typeof model_loanViews;
  "model/loans": typeof model_loans;
  "model/notifications": typeof model_notifications;
  "model/reminders": typeof model_reminders;
  "model/signedRequests": typeof model_signedRequests;
  "model/toolViews": typeof model_toolViews;
  "model/tools": typeof model_tools;
  "model/users": typeof model_users;
  "model/validators": typeof model_validators;
  "model/webhooks": typeof model_webhooks;
  notifications: typeof notifications;
  reminders: typeof reminders;
  seed: typeof seed;
  tools: typeof tools;
  users: typeof users;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
