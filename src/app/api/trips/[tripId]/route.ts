import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { tripSchema } from "@/lib/validation";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const payload = tripSchema.partial().parse(await request.json());
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trips")
    .update({
      name: payload.name,
      description: payload.description,
      banner_url: payload.bannerUrl,
      location: payload.location,
      start_date: payload.startDate,
      end_date: payload.endDate,
      default_currency: payload.defaultCurrency,
    })
    .eq("id", tripId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ trip: data });
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { error } = await supabase.from("trips").delete().eq("id", tripId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
