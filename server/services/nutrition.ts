export class NutritionService {
  calculateNutritionScore(mealData: {
    calories: string | number;
    protein: string | number;
    carbs: string | number;
    fat: string | number;
    fiber?: string | number;
    sugar?: string | number;
    sodium?: string | number;
  }): number {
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

    // Fat quality (10 points max)
    const fatPercentage = (fat * 9) / calories * 100;
    if (fatPercentage <= 30 && fatPercentage >= 20) score += 10;
    else if (fatPercentage <= 35) score += 5;
    else score -= 5;

    // Sugar penalty (subtract up to 10 points)
    const sugarPercentage = (sugar * 4) / calories * 100;
    if (sugarPercentage > 20) score -= 10;
    else if (sugarPercentage > 15) score -= 5;

    // Sodium penalty (subtract up to 15 points)
    if (sodium > 1000) score -= 15;
    else if (sodium > 600) score -= 10;
    else if (sodium > 400) score -= 5;

    // Calorie density bonus/penalty (5 points max)
    const calorieDensity = calories / 100; // per 100g estimate
    if (calorieDensity < 150) score += 5;
    else if (calorieDensity > 300) score -= 5;

    return Math.min(100, Math.max(0, Math.round(score)));
  }

  async calculateDailyScore(userId: string, date: Date): Promise<number> {
    // This would calculate the overall daily nutrition score
    // based on all meals logged for the day
    // For now, return a placeholder
    return 85;
  }

  calculateMacroPercentages(nutrition: {
    protein: number;
    carbs: number;
    fat: number;
    calories: number;
  }): { protein: number; carbs: number; fat: number } {
    const totalCalories = nutrition.calories;
    
    return {
      protein: Math.round((nutrition.protein * 4) / totalCalories * 100),
      carbs: Math.round((nutrition.carbs * 4) / totalCalories * 100),
      fat: Math.round((nutrition.fat * 9) / totalCalories * 100)
    };
  }

  getScoreGrade(score: number): string {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'B+';
    if (score >= 75) return 'B';
    if (score >= 70) return 'C+';
    if (score >= 65) return 'C';
    if (score >= 60) return 'D+';
    if (score >= 55) return 'D';
    return 'F';
  }

  calculateCaloriesBurned(weight: number, activityLevel: string, minutes: number): number {
    const baseRate = {
      'sedentary': 1.2,
      'lightly_active': 1.375,
      'moderately_active': 1.55,
      'very_active': 1.725,
      'extremely_active': 1.9
    };

    const bmr = 88.362 + (13.397 * weight); // Simplified BMR for males
    const rate = baseRate[activityLevel as keyof typeof baseRate] || 1.2;
    
    return Math.round((bmr * rate * minutes) / (24 * 60));
  }
}

export const nutritionService = new NutritionService();
