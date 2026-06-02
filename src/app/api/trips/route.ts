import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { tripSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const limited = rateLimit(request);
  if (!limited.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const supabase = await createClient();
  const { data, error } = await supabase.from("trips").select("*").order("updated_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ trips: data });
}

export async function POST(request: NextRequest) {
  const limited = rateLimit(request);
  if (!limited.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const payload = tripSchema.parse(await request.json());
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  const { data, error } = await supabase
    .from("trips")
    .insert({
      owner_id: user.id,
      name: payload.name,
      description: payload.description,
      banner_url: payload.bannerUrl,
      location: payload.location,
      start_date: payload.startDate,
      end_date: payload.endDate,
      default_currency: payload.defaultCurrency,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ trip: data }, { status: 201 });
}
