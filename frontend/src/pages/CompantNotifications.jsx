"use client";

import { useEffect, useState } from "react";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";

export default function CompanyNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      setLoading(false);
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (!user.id) {
        setLoading(false);
        return;
      }

      fetch(`/api/company/notifications?userId=${user.id}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success && Array.isArray(data.data)) {
            setNotifications(data.data.map((n) => n.content));
          }
        })
        .catch((err) => console.error("Error fetching notifications:", err))
        .finally(() => setLoading(false));
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  }, []);

  return (
    <AdminLayout>
      <CompanyHeader />
      <div className="min-h-screen p-6 bg-gray-100 flex justify-center dir-rtl" dir="rtl">
        <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-6">
          
          <h1 className="text-2xl font-bold text-[#003B78] mb-4 text-right">
            التنبيهات
          </h1>
          <div className="space-y-3 text-gray-700 text-sm">
            {loading ? (
              <p className="text-center text-gray-500 py-8">جاري التحميل...</p>
            ) : notifications.length > 0 ? (
              notifications.map((note, idx) => (
                <div
                  key={idx}
                  className="border-b border-gray-200 last:border-none py-3 text-right text-base text-[#003B78] font-medium"
                >
                  {note}
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">
                لا توجد إشعارات حالياً
              </p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}