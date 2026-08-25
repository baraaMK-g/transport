import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, User } from "lucide-react";

export default function AdminHeader() {
  const navigate = useNavigate();
  const [adminName, setAdminName] = useState("المدير");

  const loadUserData = () => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.fullName) setAdminName(parsed.fullName);
      } catch (e) {
        console.error("Error parsing user from localStorage", e);
      }
    }
  };

  useEffect(() => {
    loadUserData();

    window.addEventListener("userUpdated", loadUserData);
    return () => {
      window.removeEventListener("userUpdated", loadUserData);
    };
  }, []);

  return (
    <div dir="rtl" className="flex items-center justify-between w-full relative">
      <button
        type="button"
        onClick={() => navigate("/AdminProfile")}
        className="flex items-center gap-2 text-[#35597B] hover:text-orange-400 transition cursor-pointer outline-none"
      >
        <User className="w-5 h-5" />
        <span className="font-semibold text-sm sm:text-base">{adminName}</span>
      </button>

      <button
        type="button"
        onClick={() => navigate("/Notifications")}
        className="text-[#003B78] hover:text-[#F39B78] transition cursor-pointer p-1 rounded-full hover:bg-gray-100"
      >
        <Bell className="w-5 h-5" />
      </button>
    </div>
  );
}