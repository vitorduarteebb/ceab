export enum UserRole {
  ADMIN = 'admin',
  MARKETING = 'marketing',
  FINANCE = 'finance'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Tipos para área financeira
export interface FinancialTransaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface FinancialReport {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactions: FinancialTransaction[];
}

// Tipos para área de marketing
export interface SocialMediaPost {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  caption: string;
  hashtags: string[];
  platforms: SocialPlatform[];
  scheduledDate?: Date;
  publishedDate?: Date;
  status: PostStatus;
  createdAt: Date;
  updatedAt: Date;
}

export enum SocialPlatform {
  INSTAGRAM = 'instagram',
  FACEBOOK = 'facebook',
  TWITTER = 'twitter'
}

export enum PostStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  PUBLISHED = 'published',
  FAILED = 'failed'
}

export interface AIGeneratedContent {
  imageUrl: string;
  caption: string;
  hashtags: string[];
}

export interface PostCreationData {
  title: string;
  description: string;
  platforms: SocialPlatform[];
  scheduledDate?: Date;
}

// Tipos para configurações de API
export interface SocialMediaConfig {
  instagram: {
    accessToken: string;
    pageId: string;
  };
  facebook: {
    accessToken: string;
    pageId: string;
  };
}

export interface AIConfig {
  openaiApiKey: string;
  dalleModel: string;
} 