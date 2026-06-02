"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTripStore } from "@/store/trip-store";
import type { Expense } from "@/types/domain";

export function useTripRealtime(tripId: string) {
  const upsertExpense = useTripStore((state) => state.upsertExpense);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`trip:${tripId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "expenses", filter: `trip_id=eq.${tripId}` },
        (payload) => upsertExpense(payload.new as Expense),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "trip_members", filter: `trip_id=eq.${tripId}` }, () => {
        window.dispatchEvent(new CustomEvent("treksplit:members-changed"));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "settlements", filter: `trip_id=eq.${tripId}` }, () => {
        window.dispatchEvent(new CustomEvent("treksplit:settlements-changed"));
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [tripId, upsertExpense]);
}
