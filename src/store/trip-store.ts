"use client";

import { create } from "zustand";
import type { Expense, SettlementSuggestion, Trip, TripMember } from "@/types/domain";

interface TripState {
  activeTrip: Trip | null;
  members: TripMember[];
  expenses: Expense[];
  settlements: SettlementSuggestion[];
  setActiveTrip: (trip: Trip | null) => void;
  upsertExpense: (expense: Expense) => void;
  setMembers: (members: TripMember[]) => void;
  setSettlements: (settlements: SettlementSuggestion[]) => void;
}

export const useTripStore = create<TripState>((set) => ({
  activeTrip: null,
  members: [],
  expenses: [],
  settlements: [],
  setActiveTrip: (trip) => set({ activeTrip: trip }),
  upsertExpense: (expense) =>
    set((state) => ({
      expenses: [expense, ...state.expenses.filter((item) => item.id !== expense.id)],
    })),
  setMembers: (members) => set({ members }),
  setSettlements: (settlements) => set({ settlements }),
}));
