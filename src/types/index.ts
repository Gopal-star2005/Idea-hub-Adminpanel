// src/types/index.ts

export interface AdminStats {
  totalUsers: number;
  totalIdeas: number;
  totalTransactions: number;
  totalRevenue: number;
  pendingIdeas: number;
  approvedIdeas: number;
  rejectedIdeas: number;
  pendingWithdrawals: number;
  newUsers7d: number;
  newIdeas7d: number;
  transactions7d: number;
  newUsers30d: number;
  newIdeas30d: number;
  totalWalletAvailable: number;
}

export interface Creator {
  _id: string;
  name: string;
  email: string;
  username?: string;
}

export interface Idea {
  _id: string;
  title: string;
  description: string;
  category: 'startup' | 'project' | 'research' | string;
  level: 'beginner' | 'intermediate' | 'advanced' | string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  isFree: boolean;
  price: number;
  tags: string[];
  creatorId: Creator;
  createdAt: string;
  views: number;
  likes: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  username?: string;
  role: 'admin' | 'user';
  createdAt: string;
  avatar?: string;
}

export interface Transaction {
  _id: string;
  amount: number;
  platformCommission: number;
  creatorEarning: number;
  payoutReleased: boolean;
  payoutReleaseAt: string;
  createdAt: string;
  buyer: { _id: string; name: string; email: string };
  creator: { _id: string; name: string; email: string };
  idea: { _id: string; title: string };
}

export interface Withdrawal {
  _id: string;
  userName: string;
  userEmail: string;
  amount: number;
  feePercent: number;
  feeAmount: number;
  finalAmount: number;
  upiId?: string;
  bankAccount?: string;
  bankIfsc?: string;
  requestDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin';
}
