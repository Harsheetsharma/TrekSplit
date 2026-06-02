import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { expenseSchema } from "@/lib/validation";
import { calculateParticipantShares } from "@/lib/splitting";

export async function GET(_: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expenses")
    .select("*, expense_participants(*)")
    .eq("trip_id", tripId)
    .order("expense_date", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ expenses: data });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const payload = expenseSchema.parse(await request.json());
  const shares = calculateParticipantShares(payload);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: expense, error } = await supabase
    .from("expenses")
    .insert({
      trip_id: tripId,
      title: payload.title,
      description: payload.description,
      amount: payload.amount,
      currency: payload.currency,
      converted_amount: payload.convertedAmount ?? payload.amount,
      category: payload.category,
      expense_date: payload.expenseDate,
      paid_by_member_id: payload.paidByMemberId,
      receipt_url: payload.receiptUrl,
      split_mode: payload.splitMode,
      tags: payload.tags,
      created_by: user?.id ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const { error: participantError } = await supabase.from("expense_participants").insert(
    shares.map((share) => ({
      expense_id: expense.id,
      member_id: share.memberId,
      share_amount: share.shareAmount,
      percentage: share.percentage,
      shares: share.shares,
    })),
  );

  if (participantError) return NextResponse.json({ error: participantError.message }, { status: 400 });
  return NextResponse.json({ expense }, { status: 201 });
}
