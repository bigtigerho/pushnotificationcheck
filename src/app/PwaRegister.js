"use client";

import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return undefined;
    let registration;
    async function registerPush() {
      registration = await navigator.serviceWorker.register("/sw.js");
      if (!("PushManager" in window) || !("Notification" in window) || Notification.permission !== "granted") return;
      const existing = await registration.pushManager.getSubscription();
      const subscription = existing || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY),
      });
      await fetch("/api/push/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(subscription) });
    }
    function requestPushRegistration() {
      registerPush().catch(() => {});
    }
    registerPush().catch(() => {});
    window.addEventListener("linkcart:enable-push", requestPushRegistration);
    return () => window.removeEventListener("linkcart:enable-push", requestPushRegistration);
  }, []);

  return null;
}

function urlBase64ToUint8Array(value) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}
