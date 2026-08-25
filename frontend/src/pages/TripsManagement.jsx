import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { MoreVertical } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TripsManagement() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const getUserProfileId = () => {
    try {
      const stored = localStorage.getItem("user");
      if (!stored || stored === "undefined") return null;
      const parsed = JSON.parse(stored);
      return parsed?.profileId || null;
    } catch {
      return null;
    }
  };

  // دالة لحساب حالة الرحلة الفعلية (مكتملة / مفعلة / ملغية)
  const getCalculatedStatus = (trip) => {
    if (
      trip.status === "CANCELLED" ||
      trip.status === "ملغية" ||
      trip.status === "ملغي"
    ) {
      return "ملغية";
    }

    if (trip.date) {
      const timeStr = trip.time || "00:00";
      const tripDateTime = new Date(`${trip.date}T${timeStr}`);
      if (!isNaN(tripDateTime.getTime()) && tripDateTime < new Date()) {
        return "مكتملة";
      }
    }

    return trip.status || "مفعلة";
  };

  const fetchTrips = (date) => {
    const profileId = getUserProfileId();
    if (!profileId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    let url = `http://localhost:3000/api/company/trips?companyId=${profileId}`;
    if (date) url += `&date=${date}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setTrips(data.data || []);
      })
      .catch((err) => console.error("Fetch error:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTrips(dateFilter);
  }, []);

  const handleCancelTrip = async () => {
    if (!selectedTrip) return;
    try {
      const res = await fetch(`http://localhost:3000/api/company/trips`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: selectedTrip.id, status: "CANCELLED" }),
      });
      const data = await res.json();
      alert(data.message || data.error);
      if (data.success) {
        setTrips(
          trips.map((t) =>
            t.id === selectedTrip.id ? { ...t, status: "ملغية" } : t
          )
        );
        setShowDeleteModal(false);
      }
    } catch (err) {
      alert("تعذر الإتصال بالخادم");
    }
  };

  return (
    <AdminLayout>
      <div dir="rtl" className="w-full px-6">
        <CompanyHeader />

        <div className="text-right mt-8 mb-8">
          <h1 className="text-2xl font-bold text-[#003B78]">إدارة الرحلات</h1>
          <p className="text-[#35597B] mt-1 text-sm">جميع الرحلات وتفاصيلها</p>
        </div>

        <div className="flex gap-3 mb-4 justify-end">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-11 px-4 rounded-xl border border-gray-200 outline-none text-sm text-[#003B78]"
          />
          <button
            onClick={() => fetchTrips(dateFilter)}
            className="h-11 px-5 rounded-xl bg-[#003B78] text-white text-sm"
          >
            تصفية
          </button>
        </div>

        <Card className="p-4 sm:p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-lg sm:text-xl font-bold text-[#003B78] mb-4 sm:mb-5 text-right">
            جدول الرحلات
          </h2>
          <div className="hidden md:block overflow-x-auto">
            <div className="min-w-[900px]">
              <div className="grid grid-cols-9 px-4 py-3 text-[#003B78] font-bold text-xs border-b border-gray-100">
                <div className="text-center">رقم الرحلة</div>
                <div className="text-center">من</div>
                <div className="text-center">إلى</div>
                <div className="text-center">التاريخ</div>
                <div className="text-center">التوقيت</div>
                <div className="text-center">المقاعد</div>
                <div className="text-center">رقم المركبة</div>
                <div className="text-center">حالة الرحلة</div>
                <div className="text-center">الإجراءات</div>
              </div>

              <div className="divide-y">
                {loading ? (
                  <p className="text-center text-gray-400 py-8">
                    جاري التحميل...
                  </p>
                ) : trips.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">
                    لا توجد رحلات
                  </p>
                ) : (
                  trips.map((trip, index) => {
                    const currentStatus = getCalculatedStatus(trip);

                    return (
                      <div
                        key={trip.id || index}
                        className="grid grid-cols-9 items-center py-3 px-4 text-xs hover:bg-gray-50 transition"
                      >
                        <div className="text-center font-medium text-[#35597B]">
                          {trip.tripNumber}
                        </div>
                        <div className="text-center text-[#35597B]">
                          {trip.from}
                        </div>
                        <div className="text-center text-[#35597B]">
                          {trip.to}
                        </div>
                        <div className="text-center text-[#35597B]">
                          {trip.date}
                        </div>
                        <div className="text-center text-[#35597B]">
                          {trip.time}
                        </div>
                        <div
                          className={`text-center ${
                            trip.seats === "ممتلئ" || trip.seats === "0 متاح"
                              ? "text-red-500"
                              : "text-[#35597B]"
                          }`}
                        >
                          {trip.seats}
                        </div>
                        <div className="text-center text-[#35597B]">
                          {trip.bus}
                        </div>
                        <div
                          className={`text-center font-medium ${
                            currentStatus === "ملغية"
                              ? "text-gray-400"
                              : currentStatus === "مكتملة"
                              ? "text-blue-600 font-semibold"
                              : "text-green-600"
                          }`}
                        >
                          {currentStatus}
                        </div>
                        <div className="flex justify-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-1 rounded-md hover:bg-gray-100 transition">
                                <MoreVertical
                                  size={18}
                                  className="text-[#35597B]"
                                />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-40 text-right bg-white opacity-100 shadow-md border border-gray-100 z-50">
                              <DropdownMenuItem
                                onClick={() =>
                                  navigate("/TripDetails", { state: { trip } })
                                }
                                className="justify-end cursor-pointer hover:text-orange-500 hover:bg-orange-50 text-[#003B78]"
                              >
                                تفاصيل
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  navigate("/edit-trip", { state: { trip } })
                                }
                                className="justify-end cursor-pointer hover:text-orange-500 hover:bg-orange-50 text-[#003B78]"
                              >
                                تعديل
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedTrip(trip);
                                  setShowDeleteModal(true);
                                }}
                                className="justify-end cursor-pointer hover:text-orange-500 hover:bg-orange-50 text-red-500"
                              >
                                إلغاء
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </Card>

        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl w-[340px] p-8 text-center shadow-xl">
              <h2 className="text-2xl font-bold text-[#003B78] mb-8">
                هل تريد إلغاء الرحلة فعلاً؟
              </h2>
              <div className="flex justify-center gap-5">
                <button
                  onClick={handleCancelTrip}
                  className="w-28 h-11 border border-red-300 rounded-full text-red-400 hover:bg-red-50 transition"
                >
                  نعم
                </button>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="w-28 h-11 border border-gray-300 rounded-full text-[#35597B] hover:bg-gray-100 transition"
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