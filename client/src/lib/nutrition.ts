export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

export interface MacroPercentages {
  protein: number;
  carbs: number;
  fat: number;
}

export class NutritionCalculator {
  static calculateMacroPercentages(nutrition: NutritionData): MacroPercentages {
    const proteinCals = nutrition.protein * 4;
    const carbsCals = nutrition.carbs * 4;
    const fatCals = nutrition.fat * 9;
    const totalMacroCals = proteinCals + carbsCals + fatCals;

    if (totalMacroCals === 0) {
      return { protein: 0, carbs: 0, fat: 0 };
    }

    return {
      protein: Math.round((proteinCals / totalMacroCals) * 100),
      carbs: Math.round((carbsCals / totalMacroCals) * 100),
      fat: Math.round((fatCals / totalMacroCals) * 100)
    };
  }

  static calculateNutritionScore(nutrition: NutritionData): number {
    let score = 50; // Base score

    const { calories, protein, carbs, fat, fiber = 0, sugar = 0, sodium = 0 } = nutrition;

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

  static getScoreGrade(score: number): string {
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

  static getScoreColor(score: number): string {
    if (score >= 85) return 'text-chart-1'; // Green
    if (score >= 70) return 'text-chart-3'; // Orange
    return 'text-destructive'; // Red
  }

  static calculateCalorieDistribution(nutrition: NutritionData): {
    proteinCals: number;
    carbsCals: number;
    fatCals: number;
    totalMacroCals: number;
  } {
    const proteinCals = nutrition.protein * 4;
    const carbsCals = nutrition.carbs * 4;
    const fatCals = nutrition.fat * 9;
    const totalMacroCals = proteinCals + carbsCals + fatCals;

    return { proteinCals, carbsCals, fatCals, totalMacroCals };
  }

  static calculateDailyProgress(
    consumed: NutritionData,
    targets: { calories: number; protein: number; carbs: number; fat: number; fiber: number }
  ): {
    caloriesProgress: number;
    proteinProgress: number;
    carbsProgress: number;
    fatProgress: number;
    fiberProgress: number;
  } {
    return {
      caloriesProgress: Math.round((consumed.calories / targets.calories) * 100),
      proteinProgress: Math.round((consumed.protein / targets.protein) * 100),
      carbsProgress: Math.round((consumed.carbs / targets.carbs) * 100),
      fatProgress: Math.round((consumed.fat / targets.fat) * 100),
      fiberProgress: Math.round(((consumed.fiber || 0) / targets.fiber) * 100)
    };
  }

  static isNutritionBalanced(nutrition: NutritionData): boolean {
    const macros = this.calculateMacroPercentages(nutrition);
    
    // Check if macros are within healthy ranges
    const proteinOk = macros.protein >= 10 && macros.protein <= 35;
    const carbsOk = macros.carbs >= 45 && macros.carbs <= 65;
    const fatOk = macros.fat >= 20 && macros.fat <= 35;
    
    return proteinOk && carbsOk && fatOk;
  }

  static getMacroRecommendations(nutrition: NutritionData): string[] {
    const recommendations: string[] = [];
    const macros = this.calculateMacroPercentages(nutrition);

    if (macros.protein < 15) {
      recommendations.push("+ Add Protein");
    }
    if (macros.protein > 30) {
      recommendations.push("- Reduce Protein");
    }
    if (macros.carbs < 40) {
      recommendations.push("+ Add Carbs");
    }
    if (macros.carbs > 70) {
      recommendations.push("- Reduce Carbs");
    }
    if (macros.fat < 15) {
      recommendations.push("+ Add Healthy Fats");
    }
    if (macros.fat > 40) {
      recommendations.push("- Reduce Fat");
    }

    if ((nutrition.fiber || 0) < 5) {
      recommendations.push("+ Add Fiber");
    }

    if ((nutrition.sodium || 0) > 600) {
      recommendations.push("- Reduce Sodium");
    }

    return recommendations;
  }
}

export const nutritionCalculator = new NutritionCalculator();
