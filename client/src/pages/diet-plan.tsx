import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, TrendingUp, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface DietPlan {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'paused' | 'completed';
  startDate: string;
  endDate?: string;
  totalDays: number;
  completedDays: number;
  dailyCalories: number;
  macroSplit: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

interface MealSuggestion {
  id: string;
  name: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  nutritionScore: number;
  description?: string;
}

const mealTypeIcons = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🥨'
};

const mealTypeColors = {
  breakfast: 'bg-accent/20 text-accent',
  lunch: 'bg-chart-1/20 text-chart-1',
  dinner: 'bg-chart-2/20 text-chart-2',
  snack: 'bg-chart-3/20 text-chart-3'
};

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DietPlan() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activePlan, isLoading: planLoading } = useQuery<DietPlan>({
    queryKey: ['/api/dietplan/active'],
  });

  const { data: todaysMeals = [], isLoading: mealsLoading } = useQuery<MealSuggestion[]>({
    queryKey: ['/api/dietplan/today'],
    enabled: !!activePlan,
  });

  const swapMealMutation = useMutation({
    mutationFn: async ({ mealId, mealType }: { mealId: string; mealType: string }) => {
      return await apiRequest('POST', '/api/chefai/generate-recipe', {
        requirements: `A healthy ${mealType} meal for my diet plan`
      });
    },
    onSuccess: () => {
      toast({
        title: "Meal Swapped!",
        description: "ChefAI has suggested a new meal for you.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dietplan/today'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Swap Failed",
        description: error.message,
      });
    }
  });

  const autoAdjustMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/dietplan/auto-adjust', {});
    },
    onSuccess: () => {
      toast({
        title: "Plan Adjusted!",
        description: "AI has optimized your diet plan based on your progress.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/dietplan'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Adjustment Failed",
        description: error.message,
      });
    }
  });

  if (planLoading) {
    return (
      <div className="p-4 space-y-6">
        <div className="loading-shimmer h-8 rounded-lg"></div>
        <div className="loading-shimmer h-32 rounded-lg"></div>
        <div className="loading-shimmer h-40 rounded-lg"></div>
      </div>
    );
  }

  if (!activePlan) {
    return (
      <div className="p-4 space-y-6" data-testid="diet-plan-empty">
        <h2 className="text-xl font-bold text-foreground">Diet Plan</h2>
        
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Active Diet Plan</h3>
            <p className="text-muted-foreground mb-6">
              Create a personalized diet plan to start tracking your nutrition goals.
            </p>
            <Button data-testid="button-create-plan">
              Create Diet Plan
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progressPercentage = Math.round((activePlan.completedDays / activePlan.totalDays) * 100);

  return (
    <div className="p-4 space-y-6" data-testid="diet-plan-page">
      <h2 className="text-xl font-bold text-foreground">Diet Plan</h2>
      
      {/* Plan Overview Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold" data-testid="plan-name">
                {activePlan.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {activePlan.description}
              </p>
            </div>
            <Badge 
              variant={activePlan.status === 'active' ? 'default' : 'secondary'}
              className="bg-chart-1/10 text-chart-1"
            >
              {activePlan.status}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-1" data-testid="days-completed">
                {activePlan.completedDays}
              </p>
              <p className="text-sm text-muted-foreground">Days Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-muted-foreground" data-testid="days-remaining">
                {activePlan.totalDays - activePlan.completedDays}
              </p>
              <p className="text-sm text-muted-foreground">Days Remaining</p>
            </div>
          </div>
          
          <div className="mt-4">
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-xs text-muted-foreground mt-1 text-center">
              {progressPercentage}% Complete
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Daily Plan Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Today's Meals
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mealsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="loading-shimmer h-16 rounded-lg"></div>
              ))}
            </div>
          ) : todaysMeals.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No meals planned for today</p>
            </div>
          ) : (
            <div className="space-y-4">
              {todaysMeals.map((meal) => (
                <div key={meal.id} className="flex items-center space-x-4 p-3 bg-muted rounded-lg">
                  <div className="flex-shrink-0">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${mealTypeColors[meal.mealType]}`}>
                      <span className="text-lg">{mealTypeIcons[meal.mealType]}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium" data-testid={`meal-${meal.mealType}`}>
                        {meal.name}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        Score: {meal.nutritionScore}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {meal.calories} kcal • {meal.protein}g protein
                    </p>
                    {meal.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {meal.description}
                      </p>
                    )}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => swapMealMutation.mutate({ 
                      mealId: meal.id, 
                      mealType: meal.mealType 
                    })}
                    disabled={swapMealMutation.isPending}
                    data-testid={`button-swap-${meal.mealType}`}
                  >
                    {swapMealMutation.isPending ? 'Swapping...' : 'Swap'}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Calendar View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Weekly Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day, index) => {
              const status = index < 5 ? (index === 2 ? 'partial' : index === 4 ? 'missed' : 'complete') : 
                             index === 5 ? 'today' : 'future';
              
              const bgColor = {
                complete: 'bg-chart-1',
                partial: 'bg-accent',
                missed: 'bg-destructive',
                today: 'bg-primary',
                future: 'bg-border'
              }[status];
              
              const icon = {
                complete: '✓',
                partial: '!',
                missed: '✗',
                today: '📍',
                future: '-'
              }[status];
              
              const textColor = status === 'future' ? 'text-muted-foreground' : 'text-white';
              
              return (
                <div key={day} className="text-center">
                  <p className="text-xs text-muted-foreground mb-2">{day}</p>
                  <div className={`w-8 h-8 ${bgColor} rounded-full flex items-center justify-center mx-auto`}>
                    <span className={`text-xs font-bold ${textColor}`}>
                      {icon}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex justify-center space-x-4 mt-4 text-xs">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-chart-1 rounded-full mr-1"></div>
              <span className="text-muted-foreground">On Track</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-accent rounded-full mr-1"></div>
              <span className="text-muted-foreground">Partial</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-destructive rounded-full mr-1"></div>
              <span className="text-muted-foreground">Missed</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Adjustments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Smart Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-chart-1/10 rounded-lg">
              <div>
                <p className="font-medium text-chart-1">Boost Protein Intake</p>
                <p className="text-sm text-muted-foreground">
                  You're averaging 15g below daily target
                </p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-apply-protein">
                Apply
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
              <div>
                <p className="font-medium text-accent">Reduce Sodium</p>
                <p className="text-sm text-muted-foreground">
                  Consider low-sodium alternatives
                </p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-apply-sodium">
                Apply
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-chart-2/10 rounded-lg">
              <div>
                <p className="font-medium text-chart-2">Add More Vegetables</p>
                <p className="text-sm text-muted-foreground">
                  Increase daily fiber and micronutrients
                </p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-apply-vegetables">
                Apply
              </Button>
            </div>
          </div>
          
          <Button 
            className="w-full mt-4" 
            onClick={() => autoAdjustMutation.mutate()}
            disabled={autoAdjustMutation.isPending}
            data-testid="button-auto-adjust"
          >
            <Zap className="w-4 h-4 mr-2" />
            {autoAdjustMutation.isPending ? 'Adjusting...' : 'Auto-adjust with AI'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
