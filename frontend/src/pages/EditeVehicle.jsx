"use client";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { ChevronRight, ChevronDown } from "lucide-react"; 

export default function EditVehicle() {
const navigate = useNavigate();
const location = useLocation();
const vehicleData = location.state?.vehicle || {}; 
const [id, setId] = useState(vehicleData.id || "");
const [vehicleNumber, setVehicleNumber] = useState(vehicleData.vehicleNumber || "");
const [driverName, setDriverName] = useState(vehicleData.driverName || "");
const [driverPhone, setDriverPhone] = useState(vehicleData.driverPhone || "");
const [status, setStatus] = useState(vehicleData.status || "READY");
  const [tripId, setTripId] = useState(vehicleData.tripId || "");
  const [capacity, setCapacity] = useState(vehicleData.capacity || 23); 
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false); 

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/company/vehicles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          driverName,
          driverPhone,
          status,
          tripId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("تم تحديث بيانات المركبة بنجاح");
        navigate("/Vehicles");
      } else {
        alert(data.error || "حدث خطأ أثناء التحديث");
      }
    } catch (err) {
      alert("تعذر الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  }; 

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/company/vehicles?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        alert("تم حذف المركبة بنجاح");
        navigate("/Vehicles");
      } else {
        alert(data.error || "فشل الحذف");
      }
    } catch (err) {
      alert("تعذر الاتصال بالسيرفر");
    }
  }; 

  return (
    <AdminLayout>
      <div className="space-y-6 text-sm dir-rtl text-right px-2 sm:px-4 md:px-0">
        <CompanyHeader /> 

        <div className="flex items-center gap-3">
          <ChevronRight 
            size={22} 
            className="text-[#003B78] cursor-pointer hover:opacity-80 transition" 
            onClick={() => navigate("/Vehicles")} 
          />
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">تعديل مركبة</h1>
        </div> 

        <div className="max-w-xl mx-auto space-y-6 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
          
          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">رقم المركبة</label>
            <input
              value={vehicleNumber}
              disabled
              className="w-full border-b border-gray-200 bg-gray-50 py-2 mt-1 outline-none text-right text-gray-400 cursor-not-allowed text-sm rounded-t-sm px-2"
            />
          </div> 

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">السائق</label>
            <input
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
              placeholder="أدخل اسم السائق"
              className="w-full border-b border-gray-300 bg-transparent py-2 mt-1 outline-none text-right text-[#003B78] focus:border-[#003B78] text-sm transition"
            />
          </div> 

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">رقم السائق</label>
            <input
              value={driverPhone}
              onChange={(e) => setDriverPhone(e.target.value)}
              className="w-full border-b border-gray-300 bg-transparent py-2 mt-1 outline-none text-right text-[#003B78] focus:border-[#003B78] text-sm transition"
            />
          </div> 

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">حالة المركبة</label>
            <div className="relative mt-1">
              <ChevronDown size={18} className="absolute left-0 top-3 text-gray-400 pointer-events-none" />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border-b border-gray-300 bg-transparent py-2 appearance-none outline-none text-right text-[#003B78] text-sm cursor-pointer"
              >
                <option value="READY">جاهزة</option>
                <option value="BUSY">مشغولة</option>
                <option value="MAINTENANCE">صيانة</option>
              </select>
            </div>
          </div> 

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">الرحلة المرتبطة</label>
            <input
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              placeholder="رقم الرحلة"
              className="w-full border-b border-gray-300 bg-transparent py-2 mt-1 outline-none text-right text-[#003B78] focus:border-[#003B78] text-sm transition"
            />
          </div> 

          <div className="text-right text-base sm:text-lg font-medium text-[#35597B] pt-2">
            سعة المقاعد: <span className="font-bold">{capacity}</span> مقعد متاح
          </div> 

          <div className="flex flex-col-reverse sm:flex-row justify-center items-center gap-3 sm:gap-4 pt-6">
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="w-full sm:w-1/3 h-12 border border-red-300 text-red-500 rounded-2xl hover:bg-red-50 transition text-sm font-medium"
            >
              حذف المركبة
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="w-full sm:w-2/3 h-12 bg-[#003B78] text-white rounded-2xl hover:bg-[#002d5b] transition text-sm font-medium shadow-sm disabled:opacity-50"
            >
              {loading ? "جاري الحفظ..." : "حفظ"}
            </button>
          </div>
        </div> 

        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex justify-center items-center p-4 z-50">
            <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-[320px] text-center shadow-xl animate-in fade-in zoom-in duration-150">
              <h2 className="text-base sm:text-lg font-bold text-[#003B78] mb-6">هل تريد الحذف فعلاً؟</h2>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="w-24 h-10 border border-red-300 rounded-full text-red-500 hover:bg-red-50 transition text-xs font-semibold"
                >
                  نعم
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="w-24 h-10 border border-gray-300 rounded-full text-[#35597B] hover:bg-gray-100 transition text-xs font-semibold"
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