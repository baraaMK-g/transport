"use client"; 

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader"; 

export default function CompanySettings() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}"); 

  const [notifyBefore, setNotifyBefore] = useState(30); // 30 أو 60
  const [notifyOnSeatsFull, setNotifyOnSeatsFull] = useState(true);
  const [notifyOnTripCancel, setNotifyOnTripCancel] = useState(true); 

  // الاحتفاظ بالقيم الأصلية لاستعادتها عند الإلغاء
  const [initialSettings, setInitialSettings] = useState(null); 

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [msg, setMsg] = useState(""); 

  // جلب الإعدادات من الخادم عند فتح الواجهة
  useEffect(() => {
    if (!user.id) return;
    fetch(`/api/company/settings?userId=${user.id}`)
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success && resData.data) {
          const s = resData.data;
          setNotifyBefore(s.notifyBefore ?? 30);
          setNotifyOnSeatsFull(s.notifyOnSeatsFull ?? true);
          setNotifyOnTripCancel(s.notifyOnTripCancel ?? true);
          setInitialSettings(s);
        }
      })
      .catch(() => {});
  }, [user.id]); 

  // إرجاع الخيارات كما كانت قبل التعديل
  const handleResetSettings = () => {
    if (initialSettings) {
      setNotifyBefore(initialSettings.notifyBefore ?? 30);
      setNotifyOnSeatsFull(initialSettings.notifyOnSeatsFull ?? true);
      setNotifyOnTripCancel(initialSettings.notifyOnTripCancel ?? true);
    }
    setShowCancelModal(false);
  }; 

  // حفظ التغييرات
  const handleSave = async () => {
    setMsg("");
    try {
      const res = await fetch("/api/company/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          notifyBefore: Number(notifyBefore),
          notifyOnSeatsFull,
          notifyOnTripCancel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMsg(data.message || "تم حفظ الإعدادات بنجاح");
        setInitialSettings(data.data);
      } else {
        setMsg(data.error || "حدث خطأ أثناء الحفظ");
      }
    } catch {
      setMsg("فشل الاتصال بالخادم");
    }
  }; 

  return (
    <AdminLayout>
      <div className="space-y-6 dir-rtl" dir="rtl">
        <CompanyHeader /> 

        <div className="text-right">
          <h1 className="text-2xl font-bold text-[#003B78]">الإعدادات</h1>
        </div> 

        <div className="space-y-8 text-right">
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-[#003B78]">
              إعدادات الإشعارات
            </h2> 

            <div className="space-y-3">
              <p className="text-base text-[#35597B]">إشعار قبل الرحلة بـ :</p>
              <div className="space-y-2 text-sm pr-2">
                <label className="flex items-center gap-2 cursor-pointer w-fit">
                  <input
                    type="radio"
                    name="notifyBefore"
                    value={30}
                    checked={Number(notifyBefore) === 30}
                    onChange={() => setNotifyBefore(30)}
                  />
                  <span>30 دقيقة</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer w-fit">
                  <input
                    type="radio"
                    name="notifyBefore"
                    value={60}
                    checked={Number(notifyBefore) === 60}
                    onChange={() => setNotifyBefore(60)}
                  />
                  <span>1 ساعة</span>
                </label>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-base text-[#35597B]">إشعار عند :</p>
              <div className="space-y-2 text-sm pr-2">
                <label className="flex items-center gap-2 cursor-pointer w-fit">
                  <input
                    type="checkbox"
                    checked={notifyOnSeatsFull}
                    onChange={(e) => setNotifyOnSeatsFull(e.target.checked)}
                  />
                  <span>اكتمال المقاعد</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer w-fit">
                  <input
                    type="checkbox"
                    checked={notifyOnTripCancel}
                    onChange={(e) => setNotifyOnTripCancel(e.target.checked)}
                  />
                  <span>إلغاء رحلة</span>
                </label>
              </div>
            </div>
          </div> 

          <div>
            <h2 className="text-lg font-bold text-[#003B78] mb-4">
              إعدادات التشغيل
            </h2>
            <div className="space-y-2 text-sm text-[#35597B]">
              <p>الحد الأدنى لتفعيل رحلة : 20 راكب</p>
              <p>إغلاق الحجز قبل الانطلاق : 15 دقيقة</p>
            </div>
          </div> 

          <div className="mt-8">
            <h2 className="text-xl font-bold text-[#003B78] mb-4">حول</h2>
            <p className="text-sm text-[#35597B] leading-8">
              نبذة عن الخدمات المقدمة من الشركة، يمكن كتابة وصف مختصر هنا يوضح
              آلية العمل والخدمات المتوفرة للمستخدمين.
            </p>
          </div>
        </div> 

        {msg && <p className="text-center text-sm text-green-600">{msg}</p>} 

        <div className="flex justify-center gap-4 pt-6">
          <button
            onClick={() => setShowCancelModal(true)}
            className="w-36 h-10 border border-[#7D9CB8] rounded-xl text-sm text-[#35597B] hover:bg-gray-100 transition"
          >
            إلغاء
          </button>
          <button
            onClick={handleSave}
            className="w-48 h-10 bg-[#003B78] text-white rounded-xl text-sm hover:bg-[#002f61] transition"
          >
            حفظ
          </button>
        </div> 

        {showCancelModal && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white w-[270px] rounded-2xl p-5 shadow-xl">
              <h2 className="text-lg font-bold text-center text-[#003B78] mb-6">
                هل تريد إلغاء التعديلات؟
              </h2>
              <div className="flex justify-center gap-4">
                <button
                  onClick={handleResetSettings}
                  className="w-20 h-9 rounded-full border border-red-300 text-red-400 text-sm hover:bg-red-50 transition"
                >
                  نعم
                </button>
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="w-20 h-9 rounded-full border border-[#7D9CB8] text-[#35597B] text-sm hover:bg-gray-100 transition"
                >
                  لا
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}