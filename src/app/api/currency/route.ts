import { NextRequest, NextResponse } from "next/server";

const fallbackRates: Record<string, number> = { INR: 1, USD: 83.2, EUR: 90.1, GBP: 105.4, AUD: 55.1, CAD: 61.4, SGD: 62.0, JPY: 0.57 };

export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get("from") ?? "INR";
  const to = request.nextUrl.searchParams.get("to") ?? "INR";
  const amount = Number(request.nextUrl.searchParams.get("amount") ?? 1);
  const converted = (amount * (fallbackRates[from] ?? 1)) / (fallbackRates[to] ?? 1);
  return NextResponse.json({ from, to, amount, converted: Math.round(converted * 100) / 100 });
}
