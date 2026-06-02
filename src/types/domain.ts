export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AUD" | "CAD" | "SGD" | "JPY";
export type MemberRole = "owner" | "admin" | "member";
export type ExpenseCategory = "food" | "travel" | "stay" | "equipment" | "emergency" | "miscellaneous";
export type SplitMode = "equal" | "percentage" | "custom" | "shares";
export type InvitationStatus = "pending" | "accepted" | "revoked" | "expired";
export type SettlementStatus = "suggested" | "paid" | "cancelled";

export interface Profile {
  id: string;
  email: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  isGuest: boolean;
}

export interface Trip {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  bannerUrl: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  defaultCurrency: CurrencyCode;
  createdAt: string;
  updatedAt: string;
}

export interface TripMember {
  id: string;
  tripId: string;
  userId: string | null;
  displayName: string;
  email: string | null;
  role: MemberRole;
  joinedAt: string;
}

export interface Expense {
  id: string;
  tripId: string;
  title: string;
  description: string | null;
  amount: number;
  currency: CurrencyCode;
  convertedAmount: number;
  category: ExpenseCategory;
  expenseDate: string;
  paidByMemberId: string;
  receiptUrl: string | null;
  splitMode: SplitMode;
  tags: string[];
  createdBy: string | null;
  createdAt: string;
}

export interface ExpenseParticipant {
  id: string;
  expenseId: string;
  memberId: string;
  shareAmount: number;
  percentage: number | null;
  shares: number | null;
}

export interface Settlement {
  id: string;
  tripId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  currency: CurrencyCode;
  status: SettlementStatus;
}

export interface SettlementSuggestion {
  fromMemberId: string;
  toMemberId: string;
  amount: number;
}

export interface MemberBalance {
  memberId: string;
  paid: number;
  owes: number;
  net: number;
}
