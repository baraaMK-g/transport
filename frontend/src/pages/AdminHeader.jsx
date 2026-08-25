import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, User } from "lucide-react";

export default function AdminHeader() {
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState("المدير");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.fullName) setAdminName(parsed.fullName);
      } catch (e) {
        console.error("Error parsing user from localStorage", e);
      }
    }
  }, []);

  return (
    <div className="flex items-center justify-between relative">
      <div
        onClick={() => navigate("/AdminProfile")}
        className="flex items-center gap-2 text-gray-700 cursor-pointer hover:opacity-80 transition"
      >
        <span className="font-semibold">{adminName}</span>
        <User className="w-4 h-4" />
      </div>

      <button onClick={() => navigate("/Notifications")} className="text-[#003B78] hover:text-[#F39B78] transition">
        <Bell className="w-5 h-5" />
      </button>
    </div>
  );
}