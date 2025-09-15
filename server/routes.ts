import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { insertUserSchema, insertMealLogSchema, insertDietPlanSchema, insertMyMealSchema } from "@shared/schema";
import { openAIService } from "./services/openai";
// Import services that are available
// Note: nutrition and gamification services will be imported inline for now
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Inline helper functions (to be moved to services later)
function calculateNutritionScore(mealData: any): number {
  let score = 50; // Base score
  
  const calories = Number(mealData.calories);
  const protein = Number(mealData.protein);
  const carbs = Number(mealData.carbs);
  const fat = Number(mealData.fat);
  const fiber = Number(mealData.fiber || 0);
  const sugar = Number(mealData.sugar || 0);
  const sodium = Number(mealData.sodium || 0);

  // Protein quality (20 points max)
  const proteinPercentage = (protein * 4) / calories * 100;
  if (proteinPercentage >= 20) score += 20;
  else if (proteinPercentage >= 15) score += 15;
  else if (proteinPercentage >= 10) score += 10;
  else score += Math.max(0, proteinPercentage / 2);

  // Fiber content (15 points max)
  if (fiber >= 8) score += 15;
  else if (fiber >= 5) score += 10;
  else if (fiber >= 3) score += 5;

  return Math.min(100, Math.max(0, Math.round(score)));
}

function calculateMealXP(nutritionScore: number): number {
  let xp = 10; // Base XP for logging a meal
  
  if (nutritionScore >= 90) xp += 25;
  else if (nutritionScore >= 85) xp += 20;
  else if (nutritionScore >= 80) xp += 15;
  else if (nutritionScore >= 75) xp += 10;
  else if (nutritionScore >= 70) xp += 5;
  
  return xp;
}

// Middleware for JWT authentication
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth endpoints
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        user: { ...user, password: undefined },
        token
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        user: { ...user, password: undefined },
        token
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Dashboard endpoints
  app.get("/api/dashboard/today", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const today = new Date();
      
      const dailyNutrition = await storage.getDailyNutrition(userId, today);
      const todaysMeals = await storage.getMealLogsByDate(userId, today);
      const activityLog = await storage.getActivityLogByDate(userId, today);

      res.json({
        nutrition: dailyNutrition,
        meals: todaysMeals,
        activity: activityLog
      });
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  app.get("/api/dashboard/trends", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);

      const trends = await storage.getDailyNutritionRange(userId, startDate, endDate);
      
      res.json(trends);
    } catch (error) {
      console.error("Trends error:", error);
      res.status(500).json({ message: "Failed to fetch trends data" });
    }
  });

  // Meal logging endpoints
  app.post("/api/meals/analyze-photo", authenticateToken, async (req: any, res) => {
    try {
      const { imageBase64 } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ message: "Image data required" });
      }

      const analysis = await openAIService.analyzeFoodPhoto(imageBase64);
      
      res.json(analysis);
    } catch (error) {
      console.error("Photo analysis error:", error);
      res.status(500).json({ message: "Failed to analyze photo" });
    }
  });

  app.post("/api/meals/log", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const mealData = insertMealLogSchema.parse({
        ...req.body,
        userId
      });

      // Calculate nutrition score (inline implementation)
      const nutritionScore = calculateNutritionScore(mealData);
      
      // Calculate XP earned (inline implementation)
      const xpEarned = calculateMealXP(nutritionScore);

      const mealLog = await storage.createMealLog({
        ...mealData,
        nutritionScore,
        xpEarned
      });

      // Update daily nutrition
      const today = new Date();
      const existingDaily = await storage.getDailyNutrition(userId, today);
      
      const updatedDaily = await storage.createOrUpdateDailyNutrition({
        userId,
        date: today,
        totalCalories: String(Number(existingDaily?.totalCalories || 0) + Number(mealData.calories)),
        totalProtein: String(Number(existingDaily?.totalProtein || 0) + Number(mealData.protein)),
        totalCarbs: String(Number(existingDaily?.totalCarbs || 0) + Number(mealData.carbs)),
        totalFat: String(Number(existingDaily?.totalFat || 0) + Number(mealData.fat)),
        totalFiber: String(Number(existingDaily?.totalFiber || 0) + Number(mealData.fiber || 0)),
        nutritionScore: Math.round(nutritionScore), // Use meal score as daily score for now
        waterIntake: existingDaily?.waterIntake || 0,
        caloriesBurned: existingDaily?.caloriesBurned || "0",
        steps: existingDaily?.steps || 0,
        activeMinutes: existingDaily?.activeMinutes || 0
      });

      // Update user XP and streaks (simplified for now)
      const user = await storage.getUser(userId);
      if (user) {
        await storage.updateUser(userId, {
          totalXp: (user.totalXp || 0) + xpEarned
        });
      }

      // Create event
      await storage.createEvent({
        userId,
        type: "meal_logged",
        data: { mealId: mealLog.id, nutritionScore },
        xpEarned
      });

      res.json({ mealLog, xpEarned });
    } catch (error) {
      console.error("Meal logging error:", error);
      res.status(500).json({ message: "Failed to log meal" });
    }
  });

  app.get("/api/meals", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit as string) || 20;
      
      const meals = await storage.getMealLogsByUser(userId, limit);
      
      res.json(meals);
    } catch (error) {
      console.error("Fetch meals error:", error);
      res.status(500).json({ message: "Failed to fetch meals" });
    }
  });

  // Diet plan endpoints
  app.get("/api/dietplan/active", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const activePlan = await storage.getActiveDietPlan(userId);
      
      res.json(activePlan);
    } catch (error) {
      console.error("Diet plan error:", error);
      res.status(500).json({ message: "Failed to fetch diet plan" });
    }
  });

  app.post("/api/dietplan", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const planData = insertDietPlanSchema.parse({
        ...req.body,
        userId
      });

      const plan = await storage.createDietPlan(planData);
      
      res.json(plan);
    } catch (error) {
      console.error("Create diet plan error:", error);
      res.status(500).json({ message: "Failed to create diet plan" });
    }
  });

  // ChefAI endpoints
  app.post("/api/chefai/chat", authenticateToken, async (req: any, res) => {
    try {
      const { message, context } = req.body;
      const userId = req.user.id;

      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      const response = await openAIService.chatWithChefAI(message, userId, context);
      
      res.json({ response });
    } catch (error) {
      console.error("ChefAI chat error:", error);
      res.status(500).json({ message: "Failed to get ChefAI response" });
    }
  });

  app.post("/api/chefai/generate-recipe", authenticateToken, async (req: any, res) => {
    try {
      const { requirements } = req.body;
      const userId = req.user.id;

      const recipe = await openAIService.generateRecipe(requirements, userId);
      
      res.json(recipe);
    } catch (error) {
      console.error("Recipe generation error:", error);
      res.status(500).json({ message: "Failed to generate recipe" });
    }
  });

  // My meals endpoints
  app.get("/api/my-meals", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const meals = await storage.getMyMealsByUser(userId);
      
      res.json(meals);
    } catch (error) {
      console.error("Fetch my meals error:", error);
      res.status(500).json({ message: "Failed to fetch saved meals" });
    }
  });

  app.post("/api/my-meals", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const mealData = insertMyMealSchema.parse({
        ...req.body,
        userId
      });

      const meal = await storage.createMyMeal(mealData);
      
      res.json(meal);
    } catch (error) {
      console.error("Save meal error:", error);
      res.status(500).json({ message: "Failed to save meal" });
    }
  });

  // Profile endpoints
  app.get("/api/profile", authenticateToken, async (req: any, res) => {
    try {
      const user = req.user;
      const stats = await storage.getUserStats(user.id);
      
      res.json({
        user: { ...user, password: undefined },
        stats
      });
    } catch (error) {
      console.error("Profile error:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put("/api/profile", authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const updates = req.body;

      // Don't allow updating sensitive fields
      delete updates.password;
      delete updates.id;
      delete updates.createdAt;
      delete updates.updatedAt;

      const updatedUser = await storage.updateUser(userId, updates);
      
      res.json({ ...updatedUser, password: undefined });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
