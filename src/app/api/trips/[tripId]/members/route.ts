import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { memberSchema } from "@/lib/validation";

export async function GET(_: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from("trip_members").select("*").eq("trip_id", tripId).order("joined_at");
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ members: data });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const payload = memberSchema.parse(await request.json());
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trip_members")
    .insert({
      trip_id: tripId,
      display_name: payload.displayName,
      email: payload.email,
      role: payload.role,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ member: data }, { status: 201 });
}
