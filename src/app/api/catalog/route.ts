import { NextRequest, NextResponse } from "next/server";
import { getCatalogItems } from "@/lib/catalog/repository";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  if (type && type !== "skill" && type !== "plugin") return NextResponse.json({ error: "Invalid catalog type." }, { status: 400 });
  const items = await getCatalogItems({
    type: type === "skill" || type === "plugin" ? type : undefined,
    query: request.nextUrl.searchParams.get("q") ?? undefined,
    category: request.nextUrl.searchParams.get("category") ?? undefined,
  });
  return NextResponse.json({ items, count: items.length });
}
