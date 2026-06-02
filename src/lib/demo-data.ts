import type { CurrencyCode, ExpenseCategory, SplitMode } from "@/types/domain";

export interface DemoMember {
  id: string;
  displayName: string;
  email: string;
  role: "owner" | "admin" | "member";
}

export interface DemoExpenseParticipant {
  memberId: string;
  shareAmount: number;
}

export interface DemoExpense {
  id: string;
  title: string;
  amount: number;
  currency: CurrencyCode;
  category: ExpenseCategory;
  expenseDate: string;
  paidByMemberId: string;
  splitMode: SplitMode;
  participants: DemoExpenseParticipant[];
  notes?: string;
}

export interface DemoTrip {
  id: string;
  name: string;
  location: string;
  startDate: string;
  endDate: string;
  defaultCurrency: CurrencyCode;
  members: DemoMember[];
  expenses: DemoExpense[];
}

export const demoTrips: DemoTrip[] = [
  {
    id: "himalayan-basecamp",
    name: "Himalayan basecamp",
    location: "Leh, Ladakh",
    startDate: "2026-06-12",
    endDate: "2026-06-20",
    defaultCurrency: "INR",
    members: [
      { id: "aarav", displayName: "Aarav", email: "aarav@example.com", role: "owner" },
      { id: "maya", displayName: "Maya", email: "maya@example.com", role: "admin" },
      { id: "kabir", displayName: "Kabir", email: "kabir@example.com", role: "member" },
      { id: "nia", displayName: "Nia", email: "nia@example.com", role: "member" },
    ],
    expenses: [
      {
        id: "exp-dinner",
        title: "Dinner at Leh market",
        amount: 4200,
        currency: "INR",
        category: "food",
        expenseDate: "2026-06-12",
        paidByMemberId: "maya",
        splitMode: "equal",
        participants: [
          { memberId: "aarav", shareAmount: 1050 },
          { memberId: "maya", shareAmount: 1050 },
          { memberId: "kabir", shareAmount: 1050 },
          { memberId: "nia", shareAmount: 1050 },
        ],
      },
      {
        id: "exp-traveller",
        title: "Tempo traveller advance",
        amount: 18000,
        currency: "INR",
        category: "travel",
        expenseDate: "2026-06-13",
        paidByMemberId: "aarav",
        splitMode: "equal",
        participants: [
          { memberId: "aarav", shareAmount: 4500 },
          { memberId: "maya", shareAmount: 4500 },
          { memberId: "kabir", shareAmount: 4500 },
          { memberId: "nia", shareAmount: 4500 },
        ],
      },
      {
        id: "exp-stay",
        title: "Two nights homestay",
        amount: 22500,
        currency: "INR",
        category: "stay",
        expenseDate: "2026-06-14",
        paidByMemberId: "kabir",
        splitMode: "equal",
        participants: [
          { memberId: "aarav", shareAmount: 5625 },
          { memberId: "maya", shareAmount: 5625 },
          { memberId: "kabir", shareAmount: 5625 },
          { memberId: "nia", shareAmount: 5625 },
        ],
      },
    ],
  },
  {
    id: "monsoon-goa",
    name: "Monsoon Goa",
    location: "Goa",
    startDate: "2026-08-14",
    endDate: "2026-08-18",
    defaultCurrency: "INR",
    members: [
      { id: "isha", displayName: "Isha", email: "isha@example.com", role: "owner" },
      { id: "veer", displayName: "Veer", email: "veer@example.com", role: "member" },
      { id: "zoya", displayName: "Zoya", email: "zoya@example.com", role: "member" },
    ],
    expenses: [
      {
        id: "exp-villa",
        title: "Villa booking",
        amount: 30000,
        currency: "INR",
        category: "stay",
        expenseDate: "2026-08-14",
        paidByMemberId: "isha",
        splitMode: "equal",
        participants: [
          { memberId: "isha", shareAmount: 10000 },
          { memberId: "veer", shareAmount: 10000 },
          { memberId: "zoya", shareAmount: 10000 },
        ],
      },
    ],
  },
];
