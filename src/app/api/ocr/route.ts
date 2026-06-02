import { NextRequest, NextResponse } from "next/server";
import { createWorker } from "tesseract.js";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const receipt = form.get("receipt");
  if (!(receipt instanceof File)) return NextResponse.json({ error: "Receipt file is required" }, { status: 400 });

  const worker = await createWorker("eng");
  const result = await worker.recognize(Buffer.from(await receipt.arrayBuffer()));
  await worker.terminate();

  const text = result.data.text;
  const match = text.match(/(?:total|amount|grand total)[^\d]*(\d+(?:[.,]\d{1,2})?)/i) ?? text.match(/(\d+(?:[.,]\d{1,2})?)/);
  return NextResponse.json({
    text,
    amount: match ? Number(match[1].replace(",", ".")) : null,
  });
}
