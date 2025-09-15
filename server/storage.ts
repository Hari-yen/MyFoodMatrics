import { 
  users, mealLogs, dietPlans, myMeals, dailyNutrition, events, shoppingLists, activityLogs,
  type User, type InsertUser, type MealLog, type InsertMealLog, 
  type DietPlan, type InsertDietPlan, type MyMeal, type InsertMyMeal,
  type DailyNutrition, type InsertDailyNutrition, type Event, type InsertEvent,
  type ShoppingList, type InsertShoppingList, type ActivityLog, type InsertActivityLog
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sum, avg, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;

  // Meal Logs
  createMealLog(mealLog: InsertMealLog): Promise<MealLog>;
  getMealLogsByUser(userId: string, limit?: number): Promise<MealLog[]>;
  getMealLogsByDate(userId: string, date: Date): Promise<MealLog[]>;
  deleteMealLog(id: string, userId: string): Promise<boolean>;

  // Diet Plans
  createDietPlan(plan: InsertDietPlan): Promise<DietPlan>;
  getDietPlansByUser(userId: string): Promise<DietPlan[]>;
  getActiveDietPlan(userId: string): Promise<DietPlan | undefined>;
  updateDietPlan(id: string, userId: string, updates: Partial<InsertDietPlan>): Promise<DietPlan>;

  // My Meals
  createMyMeal(meal: InsertMyMeal): Promise<MyMeal>;
  getMyMealsByUser(userId: string): Promise<MyMeal[]>;
  getMyMeal(id: string, userId: string): Promise<MyMeal | undefined>;
  deleteMyMeal(id: string, userId: string): Promise<boolean>;

  // Daily Nutrition
  getDailyNutrition(userId: string, date: Date): Promise<DailyNutrition | undefined>;
  createOrUpdateDailyNutrition(nutrition: InsertDailyNutrition): Promise<DailyNutrition>;
  getDailyNutritionRange(userId: string, startDate: Date, endDate: Date): Promise<DailyNutrition[]>;

  // Events
  createEvent(event: InsertEvent): Promise<Event>;
  getEventsByUser(userId: string, limit?: number): Promise<Event[]>;

  // Shopping Lists
  createShoppingList(list: InsertShoppingList): Promise<ShoppingList>;
  getShoppingListsByUser(userId: string): Promise<ShoppingList[]>;
  updateShoppingList(id: string, userId: string, updates: Partial<InsertShoppingList>): Promise<ShoppingList>;

  // Activity Logs
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogsByUser(userId: string, limit?: number): Promise<ActivityLog[]>;
  getActivityLogByDate(userId: string, date: Date): Promise<ActivityLog | undefined>;

  // Analytics
  getUserStats(userId: string): Promise<{
    totalMealsLogged: number;
    averageScore: number;
    daysActive: number;
    currentStreak: number;
    totalXp: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Meal Logs
  async createMealLog(mealLog: InsertMealLog): Promise<MealLog> {
    const [log] = await db.insert(mealLogs).values(mealLog).returning();
    return log;
  }

  async getMealLogsByUser(userId: string, limit = 20): Promise<MealLog[]> {
    return await db
      .select()
      .from(mealLogs)
      .where(eq(mealLogs.userId, userId))
      .orderBy(desc(mealLogs.loggedAt))
      .limit(limit);
  }

  async getMealLogsByDate(userId: string, date: Date): Promise<MealLog[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await db
      .select()
      .from(mealLogs)
      .where(
        and(
          eq(mealLogs.userId, userId),
          gte(mealLogs.loggedAt, startOfDay),
          lte(mealLogs.loggedAt, endOfDay)
        )
      )
      .orderBy(mealLogs.loggedAt);
  }

  async deleteMealLog(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(mealLogs)
      .where(and(eq(mealLogs.id, id), eq(mealLogs.userId, userId)));
    return result.rowCount > 0;
  }

  // Diet Plans
  async createDietPlan(plan: InsertDietPlan): Promise<DietPlan> {
    const [dietPlan] = await db.insert(dietPlans).values(plan).returning();
    return dietPlan;
  }

  async getDietPlansByUser(userId: string): Promise<DietPlan[]> {
    return await db
      .select()
      .from(dietPlans)
      .where(eq(dietPlans.userId, userId))
      .orderBy(desc(dietPlans.createdAt));
  }

  async getActiveDietPlan(userId: string): Promise<DietPlan | undefined> {
    const [plan] = await db
      .select()
      .from(dietPlans)
      .where(and(eq(dietPlans.userId, userId), eq(dietPlans.status, "active")))
      .orderBy(desc(dietPlans.createdAt))
      .limit(1);
    return plan || undefined;
  }

  async updateDietPlan(id: string, userId: string, updates: Partial<InsertDietPlan>): Promise<DietPlan> {
    const [plan] = await db
      .update(dietPlans)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(dietPlans.id, id), eq(dietPlans.userId, userId)))
      .returning();
    return plan;
  }

  // My Meals
  async createMyMeal(meal: InsertMyMeal): Promise<MyMeal> {
    const [myMeal] = await db.insert(myMeals).values(meal).returning();
    return myMeal;
  }

  async getMyMealsByUser(userId: string): Promise<MyMeal[]> {
    return await db
      .select()
      .from(myMeals)
      .where(eq(myMeals.userId, userId))
      .orderBy(desc(myMeals.createdAt));
  }

  async getMyMeal(id: string, userId: string): Promise<MyMeal | undefined> {
    const [meal] = await db
      .select()
      .from(myMeals)
      .where(and(eq(myMeals.id, id), eq(myMeals.userId, userId)));
    return meal || undefined;
  }

  async deleteMyMeal(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(myMeals)
      .where(and(eq(myMeals.id, id), eq(myMeals.userId, userId)));
    return result.rowCount > 0;
  }

  // Daily Nutrition
  async getDailyNutrition(userId: string, date: Date): Promise<DailyNutrition | undefined> {
    const dateStr = date.toISOString().split('T')[0];
    const [nutrition] = await db
      .select()
      .from(dailyNutrition)
      .where(
        and(
          eq(dailyNutrition.userId, userId),
          eq(dailyNutrition.date, new Date(dateStr))
        )
      );
    return nutrition || undefined;
  }

  async createOrUpdateDailyNutrition(nutrition: InsertDailyNutrition): Promise<DailyNutrition> {
    const existing = await this.getDailyNutrition(nutrition.userId, nutrition.date);
    
    if (existing) {
      const [updated] = await db
        .update(dailyNutrition)
        .set({ ...nutrition, updatedAt: new Date() })
        .where(eq(dailyNutrition.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(dailyNutrition).values(nutrition).returning();
      return created;
    }
  }

  async getDailyNutritionRange(userId: string, startDate: Date, endDate: Date): Promise<DailyNutrition[]> {
    return await db
      .select()
      .from(dailyNutrition)
      .where(
        and(
          eq(dailyNutrition.userId, userId),
          gte(dailyNutrition.date, startDate),
          lte(dailyNutrition.date, endDate)
        )
      )
      .orderBy(dailyNutrition.date);
  }

  // Events
  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async getEventsByUser(userId: string, limit = 50): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(desc(events.createdAt))
      .limit(limit);
  }

  // Shopping Lists
  async createShoppingList(list: InsertShoppingList): Promise<ShoppingList> {
    const [shoppingList] = await db.insert(shoppingLists).values(list).returning();
    return shoppingList;
  }

  async getShoppingListsByUser(userId: string): Promise<ShoppingList[]> {
    return await db
      .select()
      .from(shoppingLists)
      .where(eq(shoppingLists.userId, userId))
      .orderBy(desc(shoppingLists.createdAt));
  }

  async updateShoppingList(id: string, userId: string, updates: Partial<InsertShoppingList>): Promise<ShoppingList> {
    const [list] = await db
      .update(shoppingLists)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(shoppingLists.id, id), eq(shoppingLists.userId, userId)))
      .returning();
    return list;
  }

  // Activity Logs
  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const [activityLog] = await db.insert(activityLogs).values(log).returning();
    return activityLog;
  }

  async getActivityLogsByUser(userId: string, limit = 30): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, userId))
      .orderBy(desc(activityLogs.date))
      .limit(limit);
  }

  async getActivityLogByDate(userId: string, date: Date): Promise<ActivityLog | undefined> {
    const dateStr = date.toISOString().split('T')[0];
    const [log] = await db
      .select()
      .from(activityLogs)
      .where(
        and(
          eq(activityLogs.userId, userId),
          eq(activityLogs.date, new Date(dateStr))
        )
      );
    return log || undefined;
  }

  // Analytics
  async getUserStats(userId: string): Promise<{
    totalMealsLogged: number;
    averageScore: number;
    daysActive: number;
    currentStreak: number;
    totalXp: number;
  }> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const [mealsStats] = await db
      .select({
        totalMealsLogged: count(),
        averageScore: avg(mealLogs.nutritionScore)
      })
      .from(mealLogs)
      .where(eq(mealLogs.userId, userId));

    const [daysActiveStats] = await db
      .select({
        daysActive: count()
      })
      .from(dailyNutrition)
      .where(eq(dailyNutrition.userId, userId));

    return {
      totalMealsLogged: mealsStats.totalMealsLogged || 0,
      averageScore: Math.round(Number(mealsStats.averageScore) || 0),
      daysActive: daysActiveStats.daysActive || 0,
      currentStreak: user.currentStreak,
      totalXp: user.totalXp
    };
  }
}

export const storage = new DatabaseStorage();
