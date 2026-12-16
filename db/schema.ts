import { pgTable, pgEnum, text, timestamp, integer, boolean, jsonb, date, numeric, uniqueIndex, index, serial } from "drizzle-orm/pg-core";

export const chargeMethod = pgEnum("charge_method", ["qris", "card", "va", "ewallet"]);
export const chargeStatus = pgEnum("charge_status", ["pending", "succeeded", "failed", "refunded"]);
export const statusState = pgEnum("status_state", ["ok", "degraded", "down"]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const apiKeys = pgTable("api_keys", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("Default key"),
  prefix: text("prefix").notNull(),
  hashedKey: text("hashed_key").notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const customers = pgTable("customers", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  name: text("name"),
  phone: text("phone"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("customers_user_email_unique").on(table.userId, table.email)]);

export const platformProviderAccounts = pgTable("platform_provider_accounts", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  environment: text("environment").notNull(),
  encryptedCredentials: text("encrypted_credentials").notNull(),
  enabledMethods: jsonb("enabled_methods").$type<string[]>().notNull().default([]),
  active: boolean("active").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("platform_provider_environment_unique").on(table.provider, table.environment)]);

export const merchantProviderAccounts = pgTable("merchant_provider_accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  environment: text("environment").notNull(),
  encryptedCredentials: text("encrypted_credentials").notNull(),
  enabledMethods: jsonb("enabled_methods").$type<string[]>().notNull().default([]),
  active: boolean("active").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("merchant_provider_environment_unique").on(table.userId, table.provider, table.environment),
  index("merchant_provider_accounts_user_active_idx").on(table.userId, table.active),
]);

export const charges = pgTable("charges", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  customerId: text("customer_id").references(() => customers.id, { onDelete: "set null" }),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("IDR"),
  method: chargeMethod("method").notNull(),
  status: chargeStatus("status").notNull().default("pending"),
  idempotencyKey: text("idempotency_key").notNull(),
  qrUrl: text("qr_url"),
  provider: text("provider"),
  providerAccountId: text("provider_account_id"),
  providerReference: text("provider_reference"),
  checkoutUrl: text("checkout_url"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
}, (table) => [
  uniqueIndex("charges_idempotency_unique").on(table.userId, table.idempotencyKey),
  index("charges_user_created_idx").on(table.userId, table.createdAt.desc()),
]);

export const providerEvents = pgTable("provider_events", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  providerEventId: text("provider_event_id").notNull(),
  providerReference: text("provider_reference"),
  chargeId: text("charge_id").references(() => charges.id, { onDelete: "set null" }),
  rawStatus: text("raw_status").notNull(),
  normalizedStatus: text("normalized_status"),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  processedAt: timestamp("processed_at", { withTimezone: true }),
}, (table) => [uniqueIndex("provider_events_provider_event_unique").on(table.provider, table.providerEventId)]);

export const refunds = pgTable("refunds", {
  id: text("id").primaryKey(),
  chargeId: text("charge_id").notNull().references(() => charges.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const webhookEndpoints = pgTable("webhook_endpoints", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  secret: text("secret").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const webhookDeliveries = pgTable("webhook_deliveries", {
  id: text("id").primaryKey(),
  endpointId: text("endpoint_id").notNull().references(() => webhookEndpoints.id, { onDelete: "cascade" }),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  statusCode: integer("status_code"),
  attempts: integer("attempts").notNull().default(0),
  nextRetryAt: timestamp("next_retry_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const changelogEntries = pgTable("changelog_entries", {
  id: serial("id").primaryKey(),
  version: text("version").notNull().unique(),
  releasedAt: timestamp("released_at", { withTimezone: true }).notNull(),
  title: text("title").notNull(),
  body: jsonb("body").$type<Array<{ type: string; text: string }>>().notNull().default([]),
  tag: text("tag").notNull(),
});

export const statusComponents = pgTable("status_components", {
  key: text("key").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
});

export const statusChecks = pgTable("status_checks", {
  id: serial("id").primaryKey(),
  componentKey: text("component_key").notNull().references(() => statusComponents.key, { onDelete: "cascade" }),
  day: date("day").notNull(),
  uptime: numeric("uptime", { precision: 5, scale: 2 }).notNull(),
  state: statusState("state").notNull(),
}, (table) => [uniqueIndex("status_checks_component_day_unique").on(table.componentKey, table.day)]);

export const incidents = pgTable("incidents", {
  id: text("id").primaryKey(),
  componentKey: text("component_key").notNull().references(() => statusComponents.key, { onDelete: "cascade" }),
  title: text("title").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  summary: text("summary").notNull(),
});

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimits = pgTable("rate_limits", {
  id: text("id").primaryKey(),
  apiKeyId: text("api_key_id").notNull().references(() => apiKeys.id, { onDelete: "cascade" }),
  windowStartedAt: timestamp("window_started_at", { withTimezone: true }).notNull(),
  requestCount: integer("request_count").notNull().default(0),
}, (table) => [uniqueIndex("rate_limits_key_window_unique").on(table.apiKeyId, table.windowStartedAt)]);
