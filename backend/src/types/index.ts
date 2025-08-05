export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'marketing' | 'finance';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface UserCreate {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'marketing' | 'finance';
}

export interface UserUpdate {
  name?: string;
  email?: string;
  password?: string;
  role?: 'admin' | 'marketing' | 'finance';
  is_active?: boolean;
}

export interface Revenue {
  id: number;
  description: string;
  amount: number;
  category?: string;
  date: Date;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface RevenueCreate {
  description: string;
  amount: number;
  category?: string;
  date: Date;
}

export interface Expense {
  id: number;
  description: string;
  amount: number;
  category?: string;
  date: Date;
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface ExpenseCreate {
  description: string;
  amount: number;
  category?: string;
  date: Date;
}

export interface MarketingPost {
  id: number;
  title: string;
  description?: string;
  image_url?: string;
  caption?: string;
  hashtags?: string[];
  scheduled_date?: Date;
  published_date?: Date;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  platforms: string[];
  created_by: number;
  created_at: Date;
  updated_at: Date;
}

export interface MarketingPostCreate {
  title: string;
  description?: string;
  caption?: string;
  hashtags?: string[];
  scheduled_date?: Date;
  platforms: string[];
}

export interface SocialMediaConfig {
  id: number;
  platform: string;
  access_token?: string;
  refresh_token?: string;
  expires_at?: Date;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AuditLog {
  id: number;
  user_id?: number;
  action: string;
  table_name?: string;
  record_id?: number;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: Date;
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface AIGeneratedContent {
  image_url: string;
  caption: string;
  hashtags: string[];
}

export interface SocialMediaPost {
  platform: string;
  message: string;
  image_url?: string;
  scheduled_time?: Date;
} 