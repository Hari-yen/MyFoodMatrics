import { apiRequest } from './queryClient';

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatar?: string;
  age?: number;
  weight?: string;
  height?: string;
  activityLevel?: string;
  goal?: string;
  dietType?: string;
  allergies?: string[];
  restrictions?: string[];
  dailyCalories?: number;
  proteinTarget?: number;
  carbTarget?: number;
  fatTarget?: number;
  fiberTarget?: number;
  totalXp: number;
  currentStreak: number;
  longestStreak?: number;
  badges: string[];
  hasCompletedOnboarding: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

class AuthService {
  private tokenKey = 'mfm_token';
  private userKey = 'mfm_user';

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUser(): User | null {
    const userData = localStorage.getItem(this.userKey);
    return userData ? JSON.parse(userData) : null;
  }

  setAuth(token: string, user: User): void {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  clearAuth(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    const response = await apiRequest('POST', '/api/auth/login', credentials);
    const data = await response.json();
    
    this.setAuth(data.token, data.user);
    return data;
  }

  async register(userData: RegisterData): Promise<{ user: User; token: string }> {
    const response = await apiRequest('POST', '/api/auth/register', userData);
    const data = await response.json();
    
    this.setAuth(data.token, data.user);
    return data;
  }

  logout(): void {
    this.clearAuth();
    window.location.href = '/login';
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser();
  }
}

export const authService = new AuthService();
