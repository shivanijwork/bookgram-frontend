import { useEffect, useState } from "react";
import Link from "next/link";
import { PiFireFill } from "react-icons/pi";
import { journeyApi, localDay } from "@/lib/api";

export const REMIND_KEY = "bookgram_remind";
const HOUR = 21; // 9 pm

// After 9 pm, if you haven't logged any reading today and have a streak going, a gentle nudge.
// With reminders switched on (Profile), it also shows a browser notification, once a day, while Bookgram is open.
export default function ReminderBanner() {
  const [nudge, setNudge] = useState(null);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      if (new Date().getHours() < HOUR) return;
      try {
        const { data } = await journeyApi.streak();
        if (!alive || data.readToday || data.current === 0) return;
        setNudge(data.current);
        const today = localDay();
        if (localStorage.getItem(REMIND_KEY) === "on" && "Notification" in window && Notification.permission === "granted"
          && localStorage.getItem("bookgram_reminded") !== today) {
          new Notification("Keep your streak going", { body: `Read a few pages tonight to keep your ${data.current}-day streak.`, icon: "/favicon.ico" });
          localStorage.setItem("bookgram_reminded", today);
        }
      } catch {
        // offline or logged out: no nudge
      }
    };
    check();
    const t = setInterval(check, 15 * 60 * 1000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  if (!nudge) return null;
  return (
    <Link href="/journey" className="reminder">
      <PiFireFill /> Don&apos;t break your {nudge}-day streak. Read a few pages tonight.
    </Link>
  );
}
