import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateMemberBalances, simplifyDebts } from "@/lib/settlements";

export async function GET(_: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const supabase = await createClient();
  const [{ data: expenses, error: expenseError }, { data: participants, error: participantError }] = await Promise.all([
    supabase.from("expenses").select("id, paid_by_member_id, converted_amount").eq("trip_id", tripId),
    supabase
      .from("expense_participants")
      .select("expense_id, member_id, share_amount, expenses!inner(trip_id)")
      .eq("expenses.trip_id", tripId),
  ]);

  if (expenseError || participantError) {
    return NextResponse.json({ error: expenseError?.message ?? participantError?.message }, { status: 400 });
  }

  const normalizedExpenses = (expenses ?? []).map((expense) => ({
    id: expense.id,
    paidByMemberId: expense.paid_by_member_id,
    convertedAmount: expense.converted_amount,
  }));
  const normalizedParticipants = (participants ?? []).map((participant) => ({
    expenseId: participant.expense_id,
    memberId: participant.member_id,
    shareAmount: participant.share_amount,
  }));

  const balances = calculateMemberBalances(normalizedExpenses, normalizedParticipants);
  const settlements = simplifyDebts(balances);
  return NextResponse.json({ balances, settlements });
}
