import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Homepage";
import AccountPage from "./pages/Accountpage";
import BookingsPage from "./pages/BookingsPage";
import LoginPage from "./pages/LoginPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import ProfilePage from "./pages/ProfilePage";
import ProgressPage from "./pages/ProgressPage";
import SettingsPage from "./pages/SettingsPage";
import SignUpPage from "./pages/SignUpPage";
import SupportPage from "./pages/Supportpage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* No sidebar */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/homepage" replace />} />
        <Route path="/signup" element={<SignUpPage title="Create an account" />} />

        {/* With sidebar */}
        <Route element={<DashboardLayout />}>
          <Route path="/homepage" element={<Home />} />
          <Route path="/progress" element={<ProgressPage title="Progress" />} />
          <Route path="/settings" element={<SettingsPage title="Settings" />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/support" element={<SupportPage title="Support" />} />
          <Route path="/information" element={<PlaceholderPage title="Information" />} />
          <Route path="/profile" element={<ProfilePage title="Profile" />} />
          <Route path="/account" element={<AccountPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
