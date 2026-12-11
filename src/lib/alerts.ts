"use client";

/** Ask for notification permission; resolves true if alerts can be shown. */
export async function requestAlerts() {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  if (result === "granted") {
    new Notification("SunTable", { body: "Sun alerts are on. We'll ping you when a saved terrace gets sun.", icon: "/assets/icon-sun.png" });
  }
  return result === "granted";
}
