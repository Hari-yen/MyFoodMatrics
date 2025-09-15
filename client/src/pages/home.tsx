import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProgressRing } from '@/components/ui/progress-ring';
import { WeeklyTrends } from '@/components/charts/weekly-trends';
import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';

interface DashboardData {
  nutrition: {
    totalCalories: number;
    totalProtein: number;
    waterIntake: number;
    nutritionScore: number;
  } | null;
  meals: any[];
  activity: {
    caloriesBurned: number;
  } | null;
}

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: dashboardData, isLoading } = useQuery<DashboardData>({
    queryKey: ['/api/dashboard/today'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const { data: trendsData } = useQuery({
    queryKey: ['/api/dashboard/trends'],
    staleTime: 15 * 60 * 1000, // 15 minutes
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-6">
        <div className="loading-shimmer h-20 rounded-lg"></div>
        <div className="loading-shimmer h-32 rounded-lg"></div>
        <div className="loading-shimmer h-40 rounded-lg"></div>
      </div>
    );
  }

  const caloriesProgress = dashboardData?.nutrition 
    ? Math.round((Number(dashboardData.nutrition.totalCalories) / (user?.dailyCalories || 2000)) * 100)
    : 0;

  const proteinProgress = dashboardData?.nutrition 
    ? Math.round((Number(dashboardData.nutrition.totalProtein) / (user?.proteinTarget || 150)) * 100)
    : 0;

  const waterProgress = dashboardData?.nutrition 
    ? Math.round((dashboardData.nutrition.waterIntake / 8) * 100)
    : 0;

  const nutritionScore = dashboardData?.nutrition?.nutritionScore || 0;
  const scoreGrade = nutritionScore >= 90 ? 'A+' : nutritionScore >= 85 ? 'A' : nutritionScore >= 80 ? 'B+' : nutritionScore >= 75 ? 'B' : 'C';

  const caloriesIn = Number(dashboardData?.nutrition?.totalCalories || 0);
  const caloriesOut = Number(dashboardData?.activity?.caloriesBurned || 0) + 1850; // Base metabolic rate
  const deficit = caloriesOut - caloriesIn;

  return (
    <div className="p-4 space-y-6" data-testid="home-dashboard">
      {/* Greeting Section */}
      <div className="text-center py-4">
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Good Morning, {user?.fullName?.split(' ')[0] || 'User'} 🌸
        </h2>
        <p className="text-muted-foreground">Let's make today amazing!</p>
      </div>

      {/* Progress Rings Section */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <ProgressRing progress={Math.min(caloriesProgress, 100)} size={80}>
                <span className="text-sm font-bold">{caloriesProgress}%</span>
              </ProgressRing>
              <p className="text-xs text-muted-foreground mt-2">Calories</p>
              <p className="text-sm font-semibold" data-testid="calories-progress">
                {caloriesIn}/{user?.dailyCalories || 2000}
              </p>
            </div>
            
            <div className="text-center">
              <ProgressRing 
                progress={Math.min(proteinProgress, 100)} 
                size={80}
                color="hsl(var(--chart-2))"
              >
                <span className="text-sm font-bold">{proteinProgress}%</span>
              </ProgressRing>
              <p className="text-xs text-muted-foreground mt-2">Protein</p>
              <p className="text-sm font-semibold" data-testid="protein-progress">
                {Number(dashboardData?.nutrition?.totalProtein || 0).toFixed(0)}/{user?.proteinTarget || 150}g
              </p>
            </div>
            
            <div className="text-center">
              <ProgressRing 
                progress={Math.min(waterProgress, 100)} 
                size={80}
                color="hsl(var(--chart-3))"
              >
                <span className="text-sm font-bold">{waterProgress}%</span>
              </ProgressRing>
              <p className="text-xs text-muted-foreground mt-2">Water</p>
              <p className="text-sm font-semibold" data-testid="water-progress">
                {dashboardData?.nutrition?.waterIntake || 0}/8 cups
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Nutrition Score */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Smart Nutrition Score</h3>
            <span className="text-2xl font-bold text-chart-1" data-testid="nutrition-score">
              {nutritionScore}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <ProgressRing progress={nutritionScore} size={64}>
              <span className="text-xl font-bold text-chart-1">{scoreGrade}</span>
            </ProgressRing>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">
                {nutritionScore >= 85 
                  ? "Excellent progress! You're hitting most macro targets."
                  : nutritionScore >= 70 
                  ? "Good work! Keep focusing on balanced nutrition."
                  : "Room for improvement. Try adding more nutrients!"
                }
              </p>
              <div className="flex space-x-2">
                <span className="px-2 py-1 bg-chart-1/10 text-chart-1 text-xs rounded-full">
                  High Fiber
                </span>
                <span className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-full">
                  Low Sodium
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <WeeklyTrends data={trendsData} />
        </CardContent>
      </Card>

      {/* Recommended Meal */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Meal of the Day</h3>
            <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full">
              ChefAI Recommended
            </span>
          </div>
          <div className="flex space-x-4">
            <div className="w-20 h-20 bg-gradient-chart rounded-lg flex items-center justify-center">
              <span className="text-2xl">🥗</span>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold">Quinoa Buddha Bowl</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Roasted vegetables, quinoa, chickpeas, tahini dressing
              </p>
              <div className="flex space-x-4 text-xs">
                <span className="text-chart-1 font-medium">520 kcal</span>
                <span className="text-muted-foreground">25g protein</span>
                <span className="text-accent font-medium">Score: 92</span>
              </div>
            </div>
          </div>
          <Button 
            className="w-full mt-4"
            onClick={() => setLocation('/chef-ai')}
            data-testid="button-add-meal-plan"
          >
            Add to Today's Plan
          </Button>
        </CardContent>
      </Card>

      {/* Calories In vs Out */}
      <Card>
        <CardHeader>
          <CardTitle>Energy Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-1" data-testid="calories-in">
                {caloriesIn.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Calories In</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-3" data-testid="calories-out">
                {caloriesOut.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Calories Out</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-chart-1/10 rounded-lg">
            <p className="text-sm text-chart-1 text-center font-medium">
              {deficit > 0 
                ? `Great job! You're in a healthy deficit of ${deficit} calories today.`
                : `You're consuming ${Math.abs(deficit)} calories above your burn rate.`
              }
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
