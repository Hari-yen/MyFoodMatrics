import OpenAI from "openai";
import { storage } from "../storage";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.API_KEY || "default_key"
});

export class OpenAIService {
  async analyzeFoodPhoto(base64Image: string): Promise<{
    ingredients: Array<{ name: string; quantity?: string; confidence: number }>;
    estimatedNutrition: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber?: number;
    };
    mealName: string;
    description: string;
    nutritionScore: number;
  }> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are a nutrition expert AI that analyzes food photos. Analyze the image and provide detailed nutritional information. Respond with JSON in this exact format:
            {
              "ingredients": [{"name": "ingredient_name", "quantity": "estimated_amount", "confidence": 0.95}],
              "estimatedNutrition": {"calories": 450, "protein": 25, "carbs": 35, "fat": 15, "fiber": 8},
              "mealName": "Descriptive meal name",
              "description": "Brief description of the meal and cooking method",
              "nutritionScore": 85
            }`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this food photo and provide detailed nutritional information including ingredients, estimated nutrition values, and a nutrition score (1-100 based on healthiness)."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ],
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 1000,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      return result;
    } catch (error) {
      console.error("OpenAI photo analysis error:", error);
      throw new Error("Failed to analyze food photo");
    }
  }

  async chatWithChefAI(message: string, userId: string, context?: any): Promise<string> {
    try {
      // Get user profile for personalization
      const user = await storage.getUser(userId);
      const recentMeals = await storage.getMealLogsByUser(userId, 5);
      const activePlan = await storage.getActiveDietPlan(userId);

      const systemPrompt = `You are ChefAI, a friendly and knowledgeable culinary assistant specialized in nutrition and healthy cooking. 
      
      User profile:
      - Diet type: ${user?.dietType || 'balanced'}
      - Goal: ${user?.goal || 'maintenance'}
      - Daily calories target: ${user?.dailyCalories || 2000}
      - Protein target: ${user?.proteinTarget}g
      - Allergies: ${user?.allergies?.join(', ') || 'none'}
      - Restrictions: ${user?.restrictions?.join(', ') || 'none'}
      
      Recent meals context: ${recentMeals.map(m => m.name).join(', ')}
      Active diet plan: ${activePlan?.name || 'none'}
      
      Provide helpful, personalized responses about recipes, cooking tips, meal planning, and nutrition. Be encouraging and supportive.
      Keep responses concise but informative. If suggesting recipes, include basic nutrition estimates.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 800,
        temperature: 0.7,
      });

      return response.choices[0].message.content || "I'm sorry, I couldn't process your request. Please try again.";
    } catch (error) {
      console.error("ChefAI chat error:", error);
      throw new Error("Failed to get ChefAI response");
    }
  }

  async generateRecipe(requirements: string, userId: string): Promise<{
    name: string;
    description: string;
    ingredients: Array<{ name: string; quantity: string; unit: string }>;
    instructions: string[];
    nutrition: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      fiber: number;
    };
    prepTime: number;
    cookTime: number;
    servings: number;
    nutritionScore: number;
    tags: string[];
  }> {
    try {
      const user = await storage.getUser(userId);
      
      const prompt = `Create a detailed recipe based on these requirements: "${requirements}"
      
      User preferences:
      - Diet type: ${user?.dietType || 'balanced'}
      - Goal: ${user?.goal || 'maintenance'}
      - Allergies: ${user?.allergies?.join(', ') || 'none'}
      - Restrictions: ${user?.restrictions?.join(', ') || 'none'}
      
      Provide a complete recipe with accurate nutrition calculations. Respond with JSON in this exact format:
      {
        "name": "Recipe Name",
        "description": "Brief appetizing description",
        "ingredients": [{"name": "ingredient", "quantity": "1", "unit": "cup"}],
        "instructions": ["Step 1", "Step 2", "Step 3"],
        "nutrition": {"calories": 450, "protein": 25, "carbs": 35, "fat": 15, "fiber": 8},
        "prepTime": 15,
        "cookTime": 25,
        "servings": 2,
        "nutritionScore": 85,
        "tags": ["healthy", "quick", "protein-rich"]
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: "You are an expert chef and nutritionist. Create detailed, healthy recipes with accurate nutrition information." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        max_tokens: 1200,
      });

      const recipe = JSON.parse(response.choices[0].message.content || "{}");
      return recipe;
    } catch (error) {
      console.error("Recipe generation error:", error);
      throw new Error("Failed to generate recipe");
    }
  }
}

export const openAIService = new OpenAIService();
