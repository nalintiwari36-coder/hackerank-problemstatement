import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  themePreference: text('theme_preference').notNull().default('light'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const twinConfigs = pgTable('twin_configs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull()
    .unique(),
  activeScenarioId: text('active_scenario_id').notNull().default('conservative'),
  spend: integer('spend').notNull().default(35000),
  cpaShockPct: doublePrecision('cpa_shock_pct').notNull().default(0),
  frequencyCap: doublePrecision('frequency_cap').notNull().default(2.4),
  returnShockPct: doublePrecision('return_shock_pct').notNull().default(0),
  autonomy: text('autonomy').notNull().default('L2'),
  emergencyPaused: boolean('emergency_paused').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const governanceLogs = pgTable('governance_logs', {
  id: serial('id').primaryKey(),
  clientEntryId: text('client_entry_id').notNull(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  timestampLabel: text('timestamp_label').notNull(),
  actor: text('actor').notNull(),
  action: text('action').notNull(),
  scenarioLabel: text('scenario_label').notNull(),
  autonomy: text('autonomy').notNull(),
  spend: integer('spend').notNull(),
  status: text('status').notNull(),
  tone: text('tone').notNull(),
  rationale: text('rationale').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  twinConfig: one(twinConfigs, {
    fields: [users.id],
    references: [twinConfigs.userId],
  }),
  governanceLogs: many(governanceLogs),
}));

export const twinConfigsRelations = relations(twinConfigs, ({ one }) => ({
  owner: one(users, {
    fields: [twinConfigs.userId],
    references: [users.id],
  }),
}));

export const governanceLogsRelations = relations(governanceLogs, ({ one }) => ({
  owner: one(users, {
    fields: [governanceLogs.userId],
    references: [users.id],
  }),
}));
