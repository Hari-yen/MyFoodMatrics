import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  User, Settings, Heart, Activity, Download, 
  FileText, Trophy, Calendar, Target, Zap 
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface UserStats {
  totalMealsLogged: number;
  averageScore: number;
  daysActive: number;
  currentStreak: number;
  totalXp: number;
}

interface ProfileData {
  user: {
    id: string;
    fullName: string;
    email: string;
    avatar?: string;
    dietType: string;
    dailyCalories: number;
    goal: string;
    allergies: string[];
    currentStreak: number;
    totalXp: number;
    badges: string[];
  };
  stats: UserStats;
}

const badgeInfo: Record<string, { name: string; icon: string; description: string }> = {
  'first_meal': { name: 'First Meal', icon: '🍽️', description: 'Logged your first meal' },
  'week_warrior': { name: 'Week Warrior', icon: '🔥', description: '7-day logging streak' },
  'month_master': { name: 'Month Master', icon: '🗓️', description: '30-day logging streak' },
  'health_hero': { name: 'Health Hero', icon: '🦸', description: '85+ average nutrition score' },
  'nutrition_ninja': { name: 'Nutrition Ninja', icon: '🥷', description: 'Logged 500 meals' },
  'perfect_plate': { name: 'Perfect Plate', icon: '🌟', description: '95+ average nutrition score' },
  'xp_master': { name: 'XP Master', icon: '⭐', description: 'Earned 1,000 XP' },
  'xp_legend': { name: 'XP Legend', icon: '👑', description: 'Earned 5,000 XP' }
};

const integrationStatus = [
  { name: 'Apple Health', icon: '❤️', status: 'connected', color: 'bg-chart-1' },
  { name: 'Fitbit', icon: 'F', status: 'disconnected', color: 'bg-chart-2' },
  { name: 'Google Fit', icon: 'G', status: 'disconnected', color: 'bg-accent' }
];

export default function Profile() {
  const { user: authUser, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profileData, isLoading } = useQuery<ProfileData>({
    queryKey: ['/api/profile'],
  });

  const exportDataMutation = useMutation({
    mutationFn: async (format: 'csv' | 'pdf') => {
      return await apiRequest('POST', `/api/profile/export/${format}`, {});
    },
    onSuccess: (response, format) => {
      toast({
        title: "Export Started",
        description: `Your ${format.toUpperCase()} export will be ready shortly.`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: error.message,
      });
    }
  });

  const connectIntegrationMutation = useMutation({
    mutationFn: async (provider: string) => {
      // This would start OAuth flow in a real app
      return await apiRequest('POST', `/api/integrations/connect/${provider}`, {});
    },
    onSuccess: (data, provider) => {
      toast({
        title: "Integration Connected",
        description: `Successfully connected ${provider}.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/profile'] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Connection Failed",
        description: error.message,
      });
    }
  });

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-6">
        <div className="loading-shimmer h-8 rounded-lg"></div>
        <div className="loading-shimmer h-32 rounded-lg"></div>
        <div className="loading-shimmer h-40 rounded-lg"></div>
      </div>
    );
  }

  const userData = profileData?.user || authUser;
  const stats = profileData?.stats || {
    totalMealsLogged: 0,
    averageScore: 0,
    daysActive: 0,
    currentStreak: 0,
    totalXp: 0
  };

  const level = Math.floor(stats.totalXp / 1000) + 1;
  const xpProgress = (stats.totalXp % 1000) / 1000 * 100;

  return (
    <div className="p-4 space-y-6" data-testid="profile-page">
      <h2 className="text-xl font-bold text-foreground">Profile</h2>
      
      {/* User Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative">
              {userData?.avatar ? (
                <img 
                  src={userData.avatar} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-chart-1 rounded-full flex items-center justify-center">
                <span className="text-xs text-white font-bold">{userData?.currentStreak || 0}</span>
              </div>
            </div>
            
            <div className="flex-1">
              <h3 className="text-lg font-semibold" data-testid="user-name">
                {userData?.fullName || 'User'}
              </h3>
              <p className="text-sm text-muted-foreground mb-2">
                {userData?.goal && userData.goal.replace('_', ' ').toUpperCase()} • Level {level}
              </p>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-bold text-chart-1" data-testid="current-streak">
                    {stats.currentStreak} days
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Zap className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-bold text-accent" data-testid="total-xp">
                    {stats.totalXp.toLocaleString()} XP
                  </span>
                </div>
              </div>
              
              {/* XP Progress Bar */}
              <div className="mt-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Level {level}</span>
                  <span>Level {level + 1}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-accent h-2 rounded-full transition-all duration-500"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
          
          <Button className="w-full" data-testid="button-edit-profile">
            <Settings className="w-4 h-4 mr-2" />
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      {/* Dietary Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Dietary Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Diet Type</span>
              <Badge variant="outline">{userData?.dietType || 'Balanced'}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Daily Calories</span>
              <span className="text-sm text-muted-foreground">
                {userData?.dailyCalories?.toLocaleString() || '2,000'} kcal
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Goal</span>
              <span className="text-sm text-muted-foreground">
                {userData?.goal?.replace('_', ' ') || 'Maintenance'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Allergies</span>
              <span className="text-sm text-muted-foreground">
                {userData?.allergies?.length ? userData.allergies.join(', ') : 'None'}
              </span>
            </div>
          </div>
          
          <Separator className="my-4" />
          
          <Button variant="outline" className="w-full" data-testid="button-update-preferences">
            Update Preferences
          </Button>
        </CardContent>
      </Card>

      {/* Lifetime Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Lifetime Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-1" data-testid="total-meals">
                {stats.totalMealsLogged}
              </p>
              <p className="text-sm text-muted-foreground">Meals Logged</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-2" data-testid="days-active">
                {stats.daysActive}
              </p>
              <p className="text-sm text-muted-foreground">Days Active</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent" data-testid="average-score">
                {stats.averageScore}
              </p>
              <p className="text-sm text-muted-foreground">Avg Score</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-3" data-testid="level-display">
                {level}
              </p>
              <p className="text-sm text-muted-foreground">Current Level</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Health Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5" />
            Health Integrations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {integrationStatus.map((integration) => (
              <div key={integration.name} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${integration.color} rounded-lg flex items-center justify-center`}>
                    <span className="text-white text-xs font-bold">{integration.icon}</span>
                  </div>
                  <span className="text-sm font-medium">{integration.name}</span>
                </div>
                
                {integration.status === 'connected' ? (
                  <Badge className="bg-chart-1/10 text-chart-1">Connected</Badge>
                ) : (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => connectIntegrationMutation.mutate(integration.name.toLowerCase().replace(' ', ''))}
                    disabled={connectIntegrationMutation.isPending}
                    data-testid={`button-connect-${integration.name.toLowerCase().replace(' ', '-')}`}
                  >
                    Connect
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievement Gallery */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-3">
            {Object.entries(badgeInfo).map(([badgeId, badge]) => {
              const isEarned = userData?.badges?.includes(badgeId);
              
              return (
                <div key={badgeId} className={`text-center ${!isEarned ? 'opacity-50' : ''}`}>
                  <div className={`w-12 h-12 ${
                    isEarned 
                      ? 'bg-gradient-to-br from-chart-1 to-accent' 
                      : 'bg-muted border-2 border-dashed border-border'
                  } rounded-full flex items-center justify-center mx-auto mb-1`}>
                    <span className={`text-lg ${isEarned ? 'text-white' : 'text-muted-foreground'}`}>
                      {badge.icon}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground" title={badge.description}>
                    {badge.name}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline"
              onClick={() => exportDataMutation.mutate('csv')}
              disabled={exportDataMutation.isPending}
              data-testid="button-export-csv"
            >
              <FileText className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button 
              variant="outline"
              onClick={() => exportDataMutation.mutate('pdf')}
              disabled={exportDataMutation.isPending}
              data-testid="button-export-pdf"
            >
              <FileText className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sign Out */}
      <Card>
        <CardContent className="pt-6">
          <Button 
            variant="destructive" 
            className="w-full"
            onClick={handleLogout}
            data-testid="button-sign-out"
          >
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
