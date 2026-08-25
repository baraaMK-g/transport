"use client";
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Bell, User } from "lucide-react";

export default function CompanyHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [companyName, setCompanyName] = useState("الشركة");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setCompanyName(parsed.fullName || "الشركة");
    }
  }, []);

  const isProfileActive = location.pathname === "/Company-Profile";
  const isAddTripActive = location.pathname === "/add-trip";

  return (
    <div className="sticky top-0 z-30 bg-[#EEF3FB] flex items-center justify-between w-full px-4 sm:px-8 py-4">
      <div className="flex items-center gap-4 sm:gap-6 pr-12 lg:pr-0">
        <button
          onClick={() => navigate("/Company-Profile")}
          className={`flex items-center gap-2 text-sm transition ${
            isProfileActive ? "text-orange-500 font-semibold" : "text-[#35597B] hover:text-orange-400"
          }`}
        >
          <User size={18} />
          <div className={`w-2 h-2 rounded-full ${isProfileActive ? "bg-orange-500" : "bg-green-500"}`} />
          <span>{companyName}</span>
        </button>

        <Bell
          size={18}
          onClick={() => navigate("/CompanyNotifications")}
          className="text-[#35597B] hover:text-orange-400 transition cursor-pointer"
        />
      </div>

      <button
        onClick={() => navigate("/add-trip")}
        className={`flex items-center gap-1.5 text-sm font-medium transition ${
          isAddTripActive ? "text-orange-500" : "text-[#35597B] hover:text-orange-400"
        }`}
      >
        <span>إضافة رحلة</span>
        <span className="text-xl font-bold">+</span>
      </button>
    </div>
  );
}