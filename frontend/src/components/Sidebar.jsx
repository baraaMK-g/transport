"use client"

import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import { Search, User, Users, Calendar, Bus, MessageSquare, TrendingUp, Settings, LogOut, Menu, X } from "lucide-react"

export default function Sidebar() {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  const menuItems = [
    { title: "التقارير والاحصائيات", icon: <TrendingUp size={20} />, path: "/Admin" },
    { title: "ادارة الشركات", icon: <User size={20} />, path: "/companies" },
    { title: "ادارة الركاب", icon: <Users size={20} />, path: "/passengers" },
    { title: "ادارة الحجوزات", icon: <Calendar size={20} />, path: "/bookings" },
    { title: "ادارة الرحلات", icon: <Bus size={20} />, path: "/trips" },
    { title: "ادارة الشكاوي", icon: <MessageSquare size={20} />, path: "/complaints" },
  ]

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 right-4 z-[60] p-2 bg-[#003B78] text-white rounded-lg shadow-md cursor-pointer"
        aria-label="Toggle Menu"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 right-0 h-screen w-[250px] bg-[#003B78] text-white
        rounded-l-[30px] px-6 pt-6 pb-16 flex flex-col justify-between overflow-y-auto z-50 transition-transform duration-300
        ${isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}`}
        dir="rtl"
      >
        <div>
          <h1 className="text-center text-3xl font-serif mb-24 mt-8 text-center w-full   ">
            JOURNEY
          </h1>

          <p className="text-[#8DA6C1] text-sm mb-4 text-right">
            القائمة
          </p>
          <div className="space-y-6">
            {menuItems.map((item, index) => (
              <NavLink
                key={index}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-4 text-sm transition ${
                    isActive
                      ? "text-[#F39B78]"
                      : "text-white hover:text-[#F39B78]"
                  }`
                }
              >
                {item.icon}
                <span>{item.title}</span>
              </NavLink>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-[#8DA6C1] text-sm mb-4 text-right cursor-pointer ">
            الدعم
          </p>
          <button
            onClick={() => {
              setIsOpen(false);
              navigate("/settings");
            }}
            className="flex items-center gap-4 w-full text-sm text-white  hover:text-[#F39B78] transition cursor-pointer"
          >
            <Settings size={20} />
            <span>الاعدادات</span>
          </button>

          <button
            onClick={() => {
              setIsOpen(false);
              localStorage.clear();
              navigate("/");
            }}
            className="flex items-center gap-4 w-full text-sm text-white hover:text-[#F39B78] transition cursor-pointer"
          >
            <LogOut size={20} />
            <span>تسجيل خروج</span>
          </button>
        </div>
      </aside>
    </>
  )
}