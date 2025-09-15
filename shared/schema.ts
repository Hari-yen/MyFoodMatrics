import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  avatar: text("avatar"),
  
  // Profile information
  age: integer("age"),
  weight: decimal("weight", { precision: 5, scale: 2 }),
  height: decimal("height", { precision: 5, scale: 2 }),
  activityLevel: text("activity_level").$type<"sedentary" | "lightly_active" | "moderately_active" | "very_active" | "extremely_active">(),
  goal: text("goal").$type<"weight_loss" | "weight_gain" | "muscle_building" | "maintenance">(),
  
  // Dietary preferences
  dietType: text("diet_type").default("balanced"),
  allergies: text("allergies").array().default([]),
  restrictions: text("restrictions").array().default([]),
  
  // Nutrition targets
  dailyCalories: integer("daily_calories").default(2000),
  proteinTarget: integer("protein_target").default(150),
  carbTarget: integer("carb_target").default(250),
  fatTarget: integer("fat_target").default(67),
  fiberTarget: integer("fiber_target").default(25),
  
  // Gamification
  totalXp: integer("total_xp").default(0),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  badges: text("badges").array().default([]),
  
  // Settings
  hasCompletedOnboarding: boolean("has_completed_onboarding").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Meal logs table
export const mealLogs = pgTable("meal_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  
  name: text("name").notNull(),
  description: text("description"),
  mealType: text("meal_type").$type<"breakfast" | "lunch" | "dinner" | "snack">().notNull(),
  
  // Nutrition data
  calories: decimal("calories", { precision: 8, scale: 2 }).notNull(),
  protein: decimal("protein", { precision: 6, scale: 2 }).notNull(),
  carbs: decimal("carbs", { precision: 6, scale: 2 }).notNull(),
  fat: decimal("fat", { precision: 6, scale: 2 }).notNull(),
  fiber: decimal("fiber", { precision: 6, scale: 2 }).default("0"),
  sugar: decimal("sugar", { precision: 6, scale: 2 }).default("0"),
  sodium: decimal("sodium", { precision: 8, scale: 2 }).default("0"),
  
  // Additional data
  photoUrl: text("photo_url"),
  ingredients: jsonb("ingredients").default([]),
  micronutrients: jsonb("micronutrients").default({}),
  nutritionScore: integer("nutrition_score"),
  
  // Environmental impact
  carbonFootprint: decimal("carbon_footprint", { precision: 6, scale: 2 }),
  waterUsage: decimal("water_usage", { precision: 8, scale: 2 }),
  
  // Gamification
  xpEarned: integer("xp_earned").default(0),
  
  loggedAt: timestamp("logged_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

// Diet plans table
export const dietPlans = pgTable("diet_plans", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  
  name: text("name").notNull(),
  description: text("description"),
  status: text("status").$type<"active" | "paused" | "completed">().default("active"),
  
  // Duration
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  totalDays: integer("total_days").notNull(),
  completedDays: integer("completed_days").default(0),
  
  // Plan configuration
  dailyCalories: integer("daily_calories").notNull(),
  macroSplit: jsonb("macro_split").notNull(), // { protein: 30, carbs: 40, fat: 30 }
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// My meals (saved recipes) table
export const myMeals = pgTable("my_meals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").default("main"),
  
  // Recipe data
  ingredients: jsonb("ingredients").notNull(),
  instructions: text("instructions").array().notNull(),
  prepTime: integer("prep_time"), // minutes
  cookTime: integer("cook_time"), // minutes
  servings: integer("servings").default(1),
  
  // Nutrition per serving
  calories: decimal("calories", { precision: 8, scale: 2 }).notNull(),
  protein: decimal("protein", { precision: 6, scale: 2 }).notNull(),
  carbs: decimal("carbs", { precision: 6, scale: 2 }).notNull(),
  fat: decimal("fat", { precision: 6, scale: 2 }).notNull(),
  fiber: decimal("fiber", { precision: 6, scale: 2 }).default("0"),
  
  nutritionScore: integer("nutrition_score"),
  imageUrl: text("image_url"),
  tags: text("tags").array().default([]),
  
  // Source
  source: text("source").default("chefai"), // "chefai", "user", "imported"
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Daily nutrition tracking
export const dailyNutrition = pgTable("daily_nutrition", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  date: timestamp("date").notNull(),
  
  // Totals for the day
  totalCalories: decimal("total_calories", { precision: 8, scale: 2 }).default("0"),
  totalProtein: decimal("total_protein", { precision: 6, scale: 2 }).default("0"),
  totalCarbs: decimal("total_carbs", { precision: 6, scale: 2 }).default("0"),
  totalFat: decimal("total_fat", { precision: 6, scale: 2 }).default("0"),
  totalFiber: decimal("total_fiber", { precision: 6, scale: 2 }).default("0"),
  totalSugar: decimal("total_sugar", { precision: 6, scale: 2 }).default("0"),
  totalSodium: decimal("total_sodium", { precision: 8, scale: 2 }).default("0"),
  
  // Water intake
  waterIntake: integer("water_intake").default(0), // cups
  
  // Daily scores
  nutritionScore: integer("nutrition_score").default(0),
  
  // Activity data
  caloriesBurned: decimal("calories_burned", { precision: 8, scale: 2 }).default("0"),
  steps: integer("steps").default(0),
  activeMinutes: integer("active_minutes").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Events for tracking streaks and achievements
export const events = pgTable("events", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  
  type: text("type").notNull(), // "meal_logged", "day_completed", "badge_earned", "streak_milestone"
  data: jsonb("data").default({}),
  xpEarned: integer("xp_earned").default(0),
  
  createdAt: timestamp("created_at").defaultNow()
});

// Shopping lists
export const shoppingLists = pgTable("shopping_lists", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  
  name: text("name").notNull(),
  items: jsonb("items").notNull(), // [{ name, quantity, unit, checked }]
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Activity logs from fitness trackers
export const activityLogs = pgTable("activity_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  
  source: text("source").notNull(), // "fitbit", "apple_health", "google_fit", "manual"
  date: timestamp("date").notNull(),
  
  steps: integer("steps").default(0),
  caloriesBurned: decimal("calories_burned", { precision: 8, scale: 2 }).default("0"),
  activeMinutes: integer("active_minutes").default(0),
  distance: decimal("distance", { precision: 8, scale: 2 }).default("0"), // km
  heartRate: jsonb("heart_rate").default({}), // { avg, max, resting }
  
  syncedAt: timestamp("synced_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow()
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  mealLogs: many(mealLogs),
  dietPlans: many(dietPlans),
  myMeals: many(myMeals),
  dailyNutrition: many(dailyNutrition),
  events: many(events),
  shoppingLists: many(shoppingLists),
  activityLogs: many(activityLogs)
}));

export const mealLogsRelations = relations(mealLogs, ({ one }) => ({
  user: one(users, {
    fields: [mealLogs.userId],
    references: [users.id]
  })
}));

export const dietPlansRelations = relations(dietPlans, ({ one }) => ({
  user: one(users, {
    fields: [dietPlans.userId],
    references: [users.id]
  })
}));

export const myMealsRelations = relations(myMeals, ({ one }) => ({
  user: one(users, {
    fields: [myMeals.userId],
    references: [users.id]
  })
}));

export const dailyNutritionRelations = relations(dailyNutrition, ({ one }) => ({
  user: one(users, {
    fields: [dailyNutrition.userId],
    references: [users.id]
  })
}));

export const eventsRelations = relations(events, ({ one }) => ({
  user: one(users, {
    fields: [events.userId],
    references: [users.id]
  })
}));

export const shoppingListsRelations = relations(shoppingLists, ({ one }) => ({
  user: one(users, {
    fields: [shoppingLists.userId],
    references: [users.id]
  })
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id]
  })
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertMealLogSchema = createInsertSchema(mealLogs).omit({
  id: true,
  createdAt: true
});

export const insertDietPlanSchema = createInsertSchema(dietPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertMyMealSchema = createInsertSchema(myMeals).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertDailyNutritionSchema = createInsertSchema(dailyNutrition).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true
});

export const insertShoppingListSchema = createInsertSchema(shoppingLists).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertMealLog = z.infer<typeof insertMealLogSchema>;
export type MealLog = typeof mealLogs.$inferSelect;

export type InsertDietPlan = z.infer<typeof insertDietPlanSchema>;
export type DietPlan = typeof dietPlans.$inferSelect;

export type InsertMyMeal = z.infer<typeof insertMyMealSchema>;
export type MyMeal = typeof myMeals.$inferSelect;

export type InsertDailyNutrition = z.infer<typeof insertDailyNutritionSchema>;
export type DailyNutrition = typeof dailyNutrition.$inferSelect;

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export type InsertShoppingList = z.infer<typeof insertShoppingListSchema>;
export type ShoppingList = typeof shoppingLists.$inferSelect;

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
