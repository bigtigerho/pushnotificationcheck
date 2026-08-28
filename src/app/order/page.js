"use client";

import { useState } from "react";
import { ArrowLeft, Check, LoaderCircle, ShoppingBag, Sparkles } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const initialForm = { customerName: "", customerEmail: "", productName: "Canvas Weekender", quantity: "1", shippingAddress: "" };

export default function OrderForm() {
  const [form, setForm] = useState(initialForm);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submitOrder(event) {
    event.preventDefault();
    setState("loading");
    setError("");
    const { error: insertError } = await supabase.from("orders").insert({
      customer_name: form.customerName.trim(),
      customer_email: form.customerEmail.trim(),
      product_name: form.productName.trim(),
      quantity: Number(form.quantity),
      total: 128 * Number(form.quantity),
      source: "Order form",
      shipping_address: form.shippingAddress.trim(),
    });

    if (insertError) {
      setError("We could not place your order. Please check your details and try again.");
      setState("idle");
      return;
    }
    const notificationData = { customerName: form.customerName.trim(), productName: form.productName.trim() };
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.ready;
      const pushSubscription = "PushManager" in window ? await registration.pushManager.getSubscription() : null;
      if (!pushSubscription) registration.active?.postMessage({ type: "NEW_ORDER", ...notificationData });
    }
    fetch("/api/push/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(notificationData) }).catch(() => {});
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("linkcart-orders");
      channel.postMessage(notificationData);
      channel.close();
    }
    setState("success");
  }

  if (state === "success") {
    return <main className="order-page"><div className="order-card success-card"><span className="success-icon"><Check size={25} /></span><p className="form-kicker">ORDER RECEIVED</p><h1>Thanks for your order.</h1><p className="form-copy">We&apos;ve sent a confirmation to <strong>{form.customerEmail}</strong>. Studio Supply will be in touch with shipping details soon.</p><Link className="back-link" href="/"><ArrowLeft size={15} />Back to store</Link></div></main>;
  }

  return <main className="order-page"><div className="order-header"><Link className="form-brand" href="/"><span className="brand-mark"><Sparkles size={16} /></span>linkcart</Link><span>Studio Supply</span></div><div className="order-card"><div className="form-intro"><div className="product-badge"><ShoppingBag size={19} /></div><p className="form-kicker">STUDIO SUPPLY</p><h1>Place your order</h1><p className="form-copy">A few details and we&apos;ll get your order moving.</p></div><form onSubmit={submitOrder}><label>Your name<input name="customerName" value={form.customerName} onChange={updateField} placeholder="Alex Morgan" required minLength={2} /></label><label>Email address<input type="email" name="customerEmail" value={form.customerEmail} onChange={updateField} placeholder="you@example.com" required /></label><label>What would you like?<select name="productName" value={form.productName} onChange={updateField}><option>Canvas Weekender</option><option>Linen Shirt / Moss</option><option>Everyday Tote</option><option>Studio Mug Set</option></select></label><label>Quantity<input type="number" name="quantity" value={form.quantity} onChange={updateField} min="1" max="99" required /></label><label>Shipping address<textarea name="shippingAddress" value={form.shippingAddress} onChange={updateField} placeholder="Street, city, state" required rows="3" /></label>{error && <p className="form-error">{error}</p>}<button className="form-submit" type="submit" disabled={state === "loading"}>{state === "loading" ? <><LoaderCircle className="spin" size={17} />Placing order...</> : <>Place order <span>$128.00</span></>}</button></form><p className="form-footnote">Secure checkout powered by Linkcart</p></div></main>;
}
