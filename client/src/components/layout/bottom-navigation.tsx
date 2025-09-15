import { useLocation } from 'wouter';
import { Home, Plus, FileText, MessageCircle, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

const tabs = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/log-meal', icon: Plus, label: 'Log Meal' },
  { path: '/diet-plan', icon: FileText, label: 'Diet Plan' },
  { path: '/chef-ai', icon: MessageCircle, label: 'ChefAI' },
  { path: '/profile', icon: User, label: 'Profile' }
];

export function BottomNavigation() {
  const [location, setLocation] = useLocation();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-background border-t border-border"
      data-testid="bottom-navigation"
    >
      <div className="mobile-container">
        <div className="flex justify-around py-2">
          {tabs.map(({ path, icon: Icon, label }) => (
            <Button
              key={path}
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                location === path 
                  ? 'text-primary' 
                  : 'text-muted-foreground'
              }`}
              onClick={() => setLocation(path)}
              data-testid={`nav-${label.toLowerCase().replace(' ', '-')}`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs">{label}</span>
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
