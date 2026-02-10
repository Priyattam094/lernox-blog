// Blog Types
export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  excerpt: string;
  coverImage: string;
  category: string[];
  tags: string[];
  author: Author;
  status: BlogStatus;
  seo: SEOMetadata;
  ai: AIMetadata;
  metrics: BlogMetrics;
  featured: boolean;
  hotTopic: boolean;
  readingTime: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
}

export type BlogStatus = 'draft' | 'review' | 'scheduled' | 'published' | 'archived';

export interface Author {
  id: string;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  role: string;
  social: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
}

export interface SEOMetadata {
  title: string;
  description: string;
  keywords: string[];
  primaryKeyword: string;
  secondaryKeywords: string[];
  lsiKeywords: string[];
  ogImage: string;
  ogTitle: string;
  ogDescription: string;
  twitterCard: 'summary' | 'summary_large_image';
  canonical: string;
  robots: string;
  schema: BlogSchema;
}

export interface BlogSchema {
  article: object;
  faq?: object;
  breadcrumb: object;
  author: object;
  organization: object;
}

export interface AIMetadata {
  seoScore: number;
  readabilityScore: number;
  intentMatch: number;
  optimizationLog: OptimizationEntry[];
  lastOptimized: Date | null;
  topicCluster: string;
  contentGrade: string;
}

export interface OptimizationEntry {
  timestamp: Date;
  action: string;
  before: string;
  after: string;
  improvement: number;
}

export interface BlogMetrics {
  views: number;
  reads: number;
  shares: number;
  avgReadTime: number;
  bounceRate: number;
}

// Category Types
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  blogCount: number;
  featured: boolean;
  order: number;
}

// User/Admin Types
export type UserRole = 'super_admin' | 'editor' | 'seo_manager';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: UserRole;
  createdAt: Date;
  lastLogin: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Newsletter Types
export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: Date;
  verified: boolean;
  preferences: string[];
}
