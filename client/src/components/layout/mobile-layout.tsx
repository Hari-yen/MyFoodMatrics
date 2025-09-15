import { ReactNode } from 'react';
import { BottomNavigation } from './bottom-navigation';

interface MobileLayoutProps {
  children: ReactNode;
}

export function MobileLayout({ children }: MobileLayoutProps) {
  return (
    <div className="mobile-container">
      {/* App Header */}
      <header className="bg-background border-b border-border px-4 py-3 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">MyFoodMatrics</h1>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-sm font-bold">
              <span>240</span>
            </div>
            <div className="relative">
              <div className="w-8 h-8 bg-muted rounded-full" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-chart-1 rounded-full flex items-center justify-center">
                <span className="text-xs text-white font-bold">7</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Bottom navigation */}
      <BottomNavigation />
    </div>
  );
}
