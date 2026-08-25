
import { useState, useEffect, useRef } from "react";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { Calendar, Clock3, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";

const SYRIAN_PROVINCES = [
  "دمشق", "ريف دمشق", "حلب", "حمص", "حماة", "اللاذقية",
  "طرطوس", "إدلب", "الحسكة", "دير الزور", "الرقة", "درعا", "السويداء", "القنيطرة"
];

export default function EditTrip() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedTrip = location.state?.trip || location.state || {};

  const dateInputRef = useRef(null);
  const timeInputRef = useRef(null);

  const [from, setFrom] = useState(selectedTrip.from || "دمشق");
  const [to, setTo] = useState(selectedTrip.to || "الحسكة");
  const [date, setDate] = useState(selectedTrip.date || "");
  const [time, setTime] = useState(selectedTrip.time || "");

  const [busNumber] = useState(selectedTrip.bus || selectedTrip.vehicleNumber || "1234");
  const [price, setPrice] = useState(selectedTrip.price ? String(selectedTrip.price).replace(/[^0-9.]/g, '') : "");

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const availableSeatsText = selectedTrip.seats || `${selectedTrip.availableSeats ?? 0} متاح`;

  const handleOpenDatePicker = () => {
    if (dateInputRef.current) {
      if (typeof dateInputRef.current.showPicker === "function") {
        dateInputRef.current.showPicker();
      } else {
        dateInputRef.current.focus();
      }
    }
  };

  const handleOpenTimePicker = () => {
    if (timeInputRef.current) {
      if (typeof timeInputRef.current.showPicker === "function") {
        timeInputRef.current.showPicker();
      } else {
        timeInputRef.current.focus();
      }
    }
  };

  const handleSaveChanges = async () => {
    if (!selectedTrip.id) {
      alert("معرف الرحلة غير موجود");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`http://localhost:3000/api/company/trips`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          originName: from,
          destinationName: to,
          departureDate: date,
          departureTime: time,
          price: price ? parseFloat(price) : undefined
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("تم حفظ التغييرات بنجاح");
        navigate("/TripsManagement");
      } else {
        alert(data.error || "حدث خطأ أثناء حفظ التغييرات");
      }
    } catch (err) {
      alert("تعذر الاتصال بالخادم");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmCancelTrip = async () => {
    if (!selectedTrip.id) return;
    try {
      const res = await fetch(`http://localhost:3000/api/company/trips`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          status: "CANCELLED"
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("تم إلغاء الرحلة بنجاح");
        setShowCancelModal(false);
        navigate("/TripsManagement");
      } else {
        alert(data.error || "فشل إلغاء الرحلة");
      }
    } catch (err) {
      alert("تعذر الاتصال بالخادم");
    }
  };

  return (
    <AdminLayout>
      <CompanyHeader />
      <div dir="rtl" className="px-8 py-6">
        

        <div className="flex items-center gap-2 mb-8">
          <ChevronRight
            size={20}
            onClick={() => navigate("/TripsManagement")}
            className="text-[#003B78] cursor-pointer hover:text-orange-500 transition"
          />
          <h1 className="text-xl font-bold text-[#003B78]">تعديل الرحلة</h1>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block mb-2 text-sm font-semibold text-[#35597B]">
                من
              </label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full border-b-2 py-2 outline-none text-lg text-[#35597B] bg-transparent cursor-pointer"
              >
                {SYRIAN_PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-[#35597B]">
                إلى
              </label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full border-b-2 py-2 outline-none text-lg text-[#35597B] bg-transparent cursor-pointer"
              >
                {SYRIAN_PROVINCES.map((province) => (
                  <option key={province} value={province}>
                    {province}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="relative">
              <label className="block mb-2 text-sm font-semibold text-[#35597B]">
                التاريخ
              </label>
              <div className="relative flex items-center">
                <input
                  ref={dateInputRef}
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  onClick={handleOpenDatePicker}
                  className="w-full border-b-2 py-2 pl-8 pr-2 outline-none text-base bg-transparent [&::-webkit-calendar-picker-indicator]:opacity-0 cursor-pointer"
                />
                <Calendar
                  size={18}
                  onClick={handleOpenDatePicker}
                  className="absolute left-2 text-[#003B78] cursor-pointer hover:text-orange-500 transition z-10"
                />
              </div>
            </div>

            <div className="relative">
              <label className="block mb-2 text-sm font-semibold text-[#35597B]">
                الوقت
              </label>
              <div className="relative flex items-center">
                <input
                  ref={timeInputRef}
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  onClick={handleOpenTimePicker}
                  className="w-full border-b-2 py-2 pl-8 pr-2 outline-none text-base bg-transparent [&::-webkit-calendar-picker-indicator]:opacity-0 cursor-pointer"
                />
                <Clock3
                  size={18}
                  onClick={handleOpenTimePicker}
                  className="absolute left-2 text-[#003B78] cursor-pointer hover:text-orange-500 transition z-10"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-gray-50 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[#35597B]">رقم المركبة</span>
              <input
                type="text"
                readOnly
                value={busNumber}
                className="font-semibold text-gray-500 bg-gray-200/60 rounded-lg px-3 py-1 text-center outline-none w-32 cursor-not-allowed text-sm"
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#35597B]">المقاعد المتاحة</span>
              <input
                type="text"
                readOnly
                value={availableSeatsText}
                className="font-semibold text-gray-500 bg-gray-200/60 rounded-lg px-3 py-1 text-center outline-none w-32 cursor-not-allowed text-sm"
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="text-[#35597B]">سعر الرحلة (ل.س)</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="السعر"
                className="font-semibold text-[#003B78] bg-white border rounded-lg px-3 py-1 text-left outline-none w-32 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-10">
            <Button
              variant="outline"
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="w-40 h-10 rounded-full border-red-300 text-red-400 hover:bg-red-50 text-sm"
            >
              إلغاء الرحلة
            </Button>
            <Button
              type="button"
              disabled={saving}
              onClick={handleSaveChanges}
              className="w-48 h-10 rounded-full bg-[#003B78] hover:bg-[#0b4f93] text-sm text-white"
            >
              {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </div>
        </div>
      </div>

      {showCancelModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-[340px] p-8 text-center shadow-xl">
            <h2 className="text-2xl font-bold text-[#003B78] mb-8">
              هل تريد إلغاء الرحلة فعلاً؟
            </h2>
            <div className="flex justify-center gap-5">
              <button
                onClick={handleConfirmCancelTrip}
                className="w-28 h-11 border border-red-300 rounded-full text-red-400 hover:bg-red-50 transition"
              >
                نعم
              </button>
              <button
                onClick={() => setShowCancelModal(false)}
                className="w-28 h-11 border border-gray-300 rounded-full text-[#35597B] hover:bg-gray-100 transition"
              >
                لا
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}