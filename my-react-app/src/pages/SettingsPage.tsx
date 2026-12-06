import { useState } from "react";
import { useTheme, type Theme } from "../lib/themeContext";

const NOTIF_KEY = "app-notifications";

export default function SettingsPage({ title = "Settings" }: { title?: string }) {
  const { theme, setTheme } = useTheme();
  const [notifications, setNotifications] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem(NOTIF_KEY) !== "false";
  });

  function handleNotificationsChange(checked: boolean) {
    setNotifications(checked);
    localStorage.setItem(NOTIF_KEY, String(checked));
  }

  return (
    <>
      <h1>{title}</h1>
      <div className="card" style={{ maxWidth: 480 }}>
        <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <span>Theme</span>
          <select value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => handleNotificationsChange(e.target.checked)}
          />
          <span>Email notifications</span>
        </label>

        <small>Theme preference is saved automatically in your browser.</small>
      </div>
    </>
  );
}
