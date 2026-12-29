import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getUserClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null };
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function GET() {
  const { supabase, user } = await getUserClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { data, error } = await supabase.from("saved_items").select("item_id,created_at,catalog_items(id,slug,type,name,short_description,category,version,integration_status)").eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load saved items." }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: NextRequest) {
  const { supabase, user } = await getUserClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { item_id?: string } | null;
  if (!body?.item_id || typeof body.item_id !== "string") return NextResponse.json({ error: "item_id is required." }, { status: 400 });
  const { error } = await supabase.from("saved_items").upsert({ user_id: user.id, item_id: body.item_id }, { onConflict: "user_id,item_id", ignoreDuplicates: true });
  if (error) return NextResponse.json({ error: "Could not save this item." }, { status: 400 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const { supabase, user } = await getUserClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { item_id?: string } | null;
  if (!body?.item_id || typeof body.item_id !== "string") return NextResponse.json({ error: "item_id is required." }, { status: 400 });
  const { error } = await supabase.from("saved_items").delete().eq("user_id", user.id).eq("item_id", body.item_id);
  if (error) return NextResponse.json({ error: "Could not remove this item." }, { status: 400 });
  return NextResponse.json({ success: true });
}
