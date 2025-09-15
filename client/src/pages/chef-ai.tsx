import { useState, useRef, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Send, Calendar, Bookmark, ShoppingCart, ChefHat } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  recipe?: Recipe;
}

interface Recipe {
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
}

export default function ChefAI() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I'm ChefAI, your personal culinary assistant. I can help you create delicious, nutritious meals based on your dietary preferences, available ingredients, or specific nutritional goals. What would you like to cook today?",
      timestamp: new Date()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest('POST', '/api/chefai/chat', { 
        message,
        context: messages.slice(-5) // Send last 5 messages for context
      });
      return await response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        recipe: data.recipe // If the response includes a recipe
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Chat Failed",
        description: error.message,
      });
    }
  });

  const generateRecipeMutation = useMutation({
    mutationFn: async (requirements: string) => {
      const response = await apiRequest('POST', '/api/chefai/generate-recipe', { 
        requirements 
      });
      return await response.json();
    },
    onSuccess: (recipe: Recipe) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `I've created a delicious ${recipe.name} recipe for you! This ${recipe.nutrition.calories}-calorie meal has ${recipe.nutrition.protein}g of protein and a nutrition score of ${recipe.nutritionScore}.`,
        timestamp: new Date(),
        recipe
      };
      setMessages(prev => [...prev, assistantMessage]);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Recipe Generation Failed",
        description: error.message,
      });
    }
  });

  const addToDietPlanMutation = useMutation({
    mutationFn: async (recipe: Recipe) => {
      return await apiRequest('POST', '/api/my-meals', {
        name: recipe.name,
        description: recipe.description,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
        calories: recipe.nutrition.calories,
        protein: recipe.nutrition.protein,
        carbs: recipe.nutrition.carbs,
        fat: recipe.nutrition.fat,
        fiber: recipe.nutrition.fiber,
        nutritionScore: recipe.nutritionScore,
        prepTime: recipe.prepTime,
        cookTime: recipe.cookTime,
        servings: recipe.servings,
        tags: recipe.tags,
        source: 'chefai'
      });
    },
    onSuccess: () => {
      toast({
        title: "Added to Diet Plan!",
        description: "Recipe has been saved to your meal collection.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/my-meals'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to Add Recipe",
        description: error.message,
      });
    }
  });

  const saveRecipeMutation = useMutation({
    mutationFn: async (recipe: Recipe) => {
      return await apiRequest('POST', '/api/my-meals', {
        ...recipe,
        calories: recipe.nutrition.calories,
        protein: recipe.nutrition.protein,
        carbs: recipe.nutrition.carbs,
        fat: recipe.nutrition.fat,
        fiber: recipe.nutrition.fiber,
        source: 'chefai'
      });
    },
    onSuccess: () => {
      toast({
        title: "Recipe Saved!",
        description: "Added to your saved recipes collection.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/my-meals'] });
    }
  });

  const addToShoppingListMutation = useMutation({
    mutationFn: async (ingredients: Recipe['ingredients']) => {
      return await apiRequest('POST', '/api/shopping-lists', {
        name: 'ChefAI Recipe Ingredients',
        items: ingredients.map(ing => ({
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit,
          checked: false
        }))
      });
    },
    onSuccess: () => {
      toast({
        title: "Added to Shopping List!",
        description: "Ingredients have been added to your shopping list.",
      });
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Check if the message is asking for a recipe
    if (inputMessage.toLowerCase().includes('recipe') || 
        inputMessage.toLowerCase().includes('make me') ||
        inputMessage.toLowerCase().includes('cook')) {
      generateRecipeMutation.mutate(inputMessage);
    } else {
      chatMutation.mutate(inputMessage);
    }
    
    setInputMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full" data-testid="chef-ai-page">
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-accent to-chart-3 rounded-full flex items-center justify-center">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">ChefAI</h2>
            <p className="text-sm text-muted-foreground">Your personal recipe assistant</p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto scrollbar-thin" style={{ maxHeight: 'calc(100vh - 220px)' }}>
        {messages.map((message) => (
          <div key={message.id} className={`flex space-x-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
            {message.role === 'assistant' && (
              <div className="w-8 h-8 bg-gradient-to-br from-accent to-chart-3 rounded-full flex items-center justify-center flex-shrink-0">
                <ChefHat className="w-4 h-4 text-white" />
              </div>
            )}
            
            <div className={`flex-1 ${message.role === 'user' ? 'max-w-xs' : ''}`}>
              <div className={`rounded-lg p-4 ${
                message.role === 'user' 
                  ? 'bg-primary text-primary-foreground ml-auto' 
                  : 'bg-card border border-border'
              }`}>
                <p className="text-sm" data-testid={`message-${message.role}`}>
                  {message.content}
                </p>
                
                {/* Recipe Card */}
                {message.recipe && (
                  <Card className="mt-3 bg-muted">
                    <CardContent className="p-4">
                      <div className="flex space-x-3 mb-3">
                        <div className="w-20 h-20 bg-gradient-chart rounded-lg flex items-center justify-center">
                          <span className="text-2xl">🍽️</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold" data-testid="recipe-name">
                            {message.recipe.name}
                          </h4>
                          <div className="flex space-x-3 text-xs mt-1">
                            <span className="text-chart-1 font-medium">
                              {message.recipe.nutrition.calories} kcal
                            </span>
                            <span className="text-chart-2 font-medium">
                              {message.recipe.nutrition.protein}g protein
                            </span>
                            <Badge variant="outline" className="text-xs">
                              Score: {message.recipe.nutritionScore}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Recipe Details */}
                      <div className="space-y-3">
                        <div>
                          <h5 className="font-medium text-sm mb-2">Ingredients:</h5>
                          <div className="text-xs text-muted-foreground space-y-1">
                            {message.recipe.ingredients.slice(0, 6).map((ingredient, index) => (
                              <p key={index}>
                                • {ingredient.quantity} {ingredient.unit} {ingredient.name}
                              </p>
                            ))}
                            {message.recipe.ingredients.length > 6 && (
                              <p className="text-accent">+ {message.recipe.ingredients.length - 6} more ingredients</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium text-sm mb-2">Instructions:</h5>
                          <div className="text-xs text-muted-foreground space-y-1">
                            {message.recipe.instructions.slice(0, 3).map((step, index) => (
                              <p key={index}>
                                {index + 1}. {step}
                              </p>
                            ))}
                            {message.recipe.instructions.length > 3 && (
                              <p className="text-accent">+ {message.recipe.instructions.length - 3} more steps</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>⏱️ {message.recipe.prepTime + message.recipe.cookTime} min total</span>
                          <span>🍽️ Serves {message.recipe.servings}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2 mt-4">
                        <Button
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => addToDietPlanMutation.mutate(message.recipe!)}
                          disabled={addToDietPlanMutation.isPending}
                          data-testid="button-add-to-diet-plan"
                        >
                          <Calendar className="w-3 h-3 mr-1" />
                          {addToDietPlanMutation.isPending ? 'Adding...' : 'Add to Plan'}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => saveRecipeMutation.mutate(message.recipe!)}
                          disabled={saveRecipeMutation.isPending}
                          data-testid="button-save-recipe"
                        >
                          <Bookmark className="w-3 h-3 mr-1" />
                          {saveRecipeMutation.isPending ? 'Saving...' : 'Save'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => addToShoppingListMutation.mutate(message.recipe!.ingredients)}
                          disabled={addToShoppingListMutation.isPending}
                          data-testid="button-add-to-shopping"
                        >
                          <ShoppingCart className="w-3 h-3 mr-1" />
                          {addToShoppingListMutation.isPending ? 'Adding...' : 'Shop'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              <p className={`text-xs text-muted-foreground mt-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                {formatTime(message.timestamp)}
              </p>
            </div>
          </div>
        ))}
        
        {(chatMutation.isPending || generateRecipeMutation.isPending) && (
          <div className="flex space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-accent to-chart-3 rounded-full flex items-center justify-center flex-shrink-0">
              <ChefHat className="w-4 h-4 text-white" />
            </div>
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse delay-75"></div>
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse delay-150"></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-border bg-background">
        <div className="flex space-x-3">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask for recipes, cooking tips, or meal ideas..."
            className="flex-1"
            disabled={chatMutation.isPending || generateRecipeMutation.isPending}
            data-testid="input-chat-message"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || chatMutation.isPending || generateRecipeMutation.isPending}
            data-testid="button-send-message"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
