import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { calculateMemberBalances, simplifyDebts } from "@/lib/settlements";

export async function GET(request: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const format = request.nextUrl.searchParams.get("format") ?? "json";
  const supabase = await createClient();
  const [tripResult, memberResult, expenseResult, participantResult] = await Promise.all([
    supabase.from("trips").select("*").eq("id", tripId).single(),
    supabase.from("trip_members").select("*").eq("trip_id", tripId),
    supabase.from("expenses").select("*").eq("trip_id", tripId),
    supabase.from("expense_participants").select("*, expenses!inner(trip_id)").eq("expenses.trip_id", tripId),
  ]);

  if (tripResult.error || memberResult.error || expenseResult.error || participantResult.error) {
    return NextResponse.json(
      { error: tripResult.error?.message ?? memberResult.error?.message ?? expenseResult.error?.message ?? participantResult.error?.message },
      { status: 400 },
    );
  }

  const expenses = expenseResult.data ?? [];
  const participants = participantResult.data ?? [];
  const balances = calculateMemberBalances(
    expenses.map((expense) => ({
      id: expense.id,
      paidByMemberId: expense.paid_by_member_id,
      convertedAmount: expense.converted_amount,
    })),
    participants.map((participant) => ({
      expenseId: participant.expense_id,
      memberId: participant.member_id,
      shareAmount: participant.share_amount,
    })),
  );
  const settlements = simplifyDebts(balances);

  if (format === "csv") {
    const rows = expenses.map((expense) =>
      [expense.title, expense.category, expense.amount, expense.currency, expense.expense_date].join(","),
    );
    return new NextResponse(["title,category,amount,currency,date", ...rows].join("\n"), {
      headers: { "Content-Type": "text/csv" },
    });
  }

  return NextResponse.json({
    trip: tripResult.data,
    members: memberResult.data,
    expenses,
    balances,
    settlements,
  });
}
