import { storage } from "../storage";

export class GamificationService {
  calculateMealXP(nutritionScore: number): number {
    // Base XP for logging a meal
    let xp = 10;
    
    // Bonus XP based on nutrition score
    if (nutritionScore >= 90) xp += 25; // A+
    else if (nutritionScore >= 85) xp += 20; // A
    else if (nutritionScore >= 80) xp += 15; // B+
    else if (nutritionScore >= 75) xp += 10; // B
    else if (nutritionScore >= 70) xp += 5; // C+
    
    return xp;
  }

  async updateUserProgress(userId: string, xpEarned: number): Promise<void> {
    try {
      const user = await storage.getUser(userId);
      if (!user) return;

      const newTotalXp = user.totalXp + xpEarned;
      
      // Check for streak updates
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const todayNutrition = await storage.getDailyNutrition(userId, today);
      const yesterdayNutrition = await storage.getDailyNutrition(userId, yesterday);
      
      let newStreak = user.currentStreak;
      
      // If user logged meals today and yesterday, increment streak
      if (todayNutrition && yesterdayNutrition) {
        newStreak = user.currentStreak + 1;
      } else if (todayNutrition && !yesterdayNutrition && user.currentStreak === 0) {
        // Starting a new streak
        newStreak = 1;
      }
      
      // Update longest streak if current streak is higher
      const newLongestStreak = Math.max(user.longestStreak, newStreak);
      
      // Check for new badges
      const newBadges = await this.checkForNewBadges(userId, newTotalXp, newStreak);
      
      await storage.updateUser(userId, {
        totalXp: newTotalXp,
        currentStreak: newStreak,
        longestStreak: newLongestStreak,
        badges: [...user.badges, ...newBadges]
      });
      
      // Create events for new badges
      for (const badge of newBadges) {
        await storage.createEvent({
          userId,
          type: "badge_earned",
          data: { badge },
          xpEarned: this.getBadgeXP(badge)
        });
      }
      
    } catch (error) {
      console.error("Error updating user progress:", error);
    }
  }

  private async checkForNewBadges(userId: string, totalXp: number, currentStreak: number): Promise<string[]> {
    const user = await storage.getUser(userId);
    if (!user) return [];
    
    const newBadges: string[] = [];
    const existingBadges = user.badges;
    
    // XP-based badges
    if (totalXp >= 100 && !existingBadges.includes("first_hundred")) {
      newBadges.push("first_hundred");
    }
    if (totalXp >= 1000 && !existingBadges.includes("xp_master")) {
      newBadges.push("xp_master");
    }
    if (totalXp >= 5000 && !existingBadges.includes("xp_legend")) {
      newBadges.push("xp_legend");
    }
    
    // Streak badges
    if (currentStreak >= 7 && !existingBadges.includes("week_warrior")) {
      newBadges.push("week_warrior");
    }
    if (currentStreak >= 30 && !existingBadges.includes("month_master")) {
      newBadges.push("month_master");
    }
    if (currentStreak >= 100 && !existingBadges.includes("century_champion")) {
      newBadges.push("century_champion");
    }
    
    // Meal count badges
    const stats = await storage.getUserStats(userId);
    if (stats.totalMealsLogged >= 1 && !existingBadges.includes("first_meal")) {
      newBadges.push("first_meal");
    }
    if (stats.totalMealsLogged >= 50 && !existingBadges.includes("meal_tracker")) {
      newBadges.push("meal_tracker");
    }
    if (stats.totalMealsLogged >= 500 && !existingBadges.includes("nutrition_ninja")) {
      newBadges.push("nutrition_ninja");
    }
    
    // Score-based badges
    if (stats.averageScore >= 85 && !existingBadges.includes("health_hero")) {
      newBadges.push("health_hero");
    }
    if (stats.averageScore >= 95 && !existingBadges.includes("perfect_plate")) {
      newBadges.push("perfect_plate");
    }
    
    return newBadges;
  }

  private getBadgeXP(badge: string): number {
    const badgeXP: Record<string, number> = {
      "first_meal": 50,
      "first_hundred": 100,
      "week_warrior": 150,
      "meal_tracker": 200,
      "month_master": 300,
      "xp_master": 400,
      "health_hero": 250,
      "nutrition_ninja": 500,
      "century_champion": 1000,
      "perfect_plate": 300,
      "xp_legend": 750
    };
    
    return badgeXP[badge] || 50;
  }

  getBadgeInfo(badge: string): { name: string; description: string; icon: string } {
    const badgeInfo: Record<string, { name: string; description: string; icon: string }> = {
      "first_meal": { name: "First Meal", description: "Logged your first meal", icon: "🍽️" },
      "first_hundred": { name: "First Century", description: "Earned 100 XP", icon: "💯" },
      "week_warrior": { name: "Week Warrior", description: "7-day logging streak", icon: "🔥" },
      "meal_tracker": { name: "Meal Tracker", description: "Logged 50 meals", icon: "📊" },
      "month_master": { name: "Month Master", description: "30-day logging streak", icon: "🗓️" },
      "xp_master": { name: "XP Master", description: "Earned 1,000 XP", icon: "⭐" },
      "health_hero": { name: "Health Hero", description: "85+ average nutrition score", icon: "🦸" },
      "nutrition_ninja": { name: "Nutrition Ninja", description: "Logged 500 meals", icon: "🥷" },
      "century_champion": { name: "Century Champion", description: "100-day logging streak", icon: "🏆" },
      "perfect_plate": { name: "Perfect Plate", description: "95+ average nutrition score", icon: "🌟" },
      "xp_legend": { name: "XP Legend", description: "Earned 5,000 XP", icon: "👑" }
    };
    
    return badgeInfo[badge] || { name: "Unknown Badge", description: "", icon: "🎖️" };
  }
}

export const gamificationService = new GamificationService();
