import { NextResponse } from "next/server";
import webpush from "web-push";
import { supabase } from "@/lib/supabase";

webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);

export async function POST(request) {
  const { customerName, productName } = await request.json();
  if (!customerName || !productName) return NextResponse.json({ error: "Missing order details" }, { status: 400 });

  const { data: subscriptions, error } = await supabase.from("push_subscriptions").select("id, endpoint, subscription");
  if (error) return NextResponse.json({ error: "Could not load subscriptions" }, { status: 500 });

  const payload = JSON.stringify({ title: "You have got another order", body: `${customerName} placed an order for ${productName}.`, url: "/" });
  await Promise.all((subscriptions || []).map(async ({ id, subscription }) => {
    try {
      await webpush.sendNotification(subscription, payload);
    } catch (pushError) {
      if (pushError.statusCode === 404 || pushError.statusCode === 410) {
        await supabase.from("push_subscriptions").delete().eq("id", id);
      }
    }
  }));
  return NextResponse.json({ ok: true, notified: subscriptions?.length || 0 });
}
