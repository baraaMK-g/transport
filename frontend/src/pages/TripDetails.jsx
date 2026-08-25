import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { Pencil, Trash2, ChevronRight, ScanLine, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function TripDetails() {
  const navigate = useNavigate();
  const location = useLocation();

  // الحصول على بيانات الرحلة الممررة عبر navigate
  const tripData = location.state?.trip;

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);

  // حالة نموذج التعديل للراكب
  const [editForm, setEditForm] = useState({
    paymentStatus: true,
    bookingStatus: "CONFIRMED",
    attendance: false,
  });

  // دالة مخصصة لتحديد حالة الرحلة تلقائياً (مفعلة / معطلة / مكتملة)
  const getTripStatus = (trip) => {
    if (!trip) return { label: "---", colorClass: "text-gray-500" };

    if (trip.status === "ملغية" || trip.status === "DISABLED" || trip.status === "INACTIVE") {
      return { label: "ملغية", colorClass: "text-red-500" };
    }

    if (trip.date && trip.time) {
      try {
        const tripDateTime = new Date(`${trip.date}T${trip.time}`);
        const now = new Date();

        if (now > tripDateTime) {
          return { label: "مكتملة", colorClass: "text-blue-600" };
        }
      } catch (err) {
        console.error("Invalid date/time format", err);
      }
    }

    return { label: "مفعلة", colorClass: "text-green-600" };
  };

  const statusInfo = getTripStatus(tripData);

  // جلب تفاصيل الحجوزات والركاب من السيرفر
  const fetchTripDetails = async () => {
    if (!tripData?.id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(
        `http://localhost:3000/api/company/trips?tripId=${tripData.id}`
      );
      const data = await res.json();

      if (data.success && data.data) {
        const bookingsList = data.data.bookings || [];
        const formattedPassengers = bookingsList.map((b) => ({
          bookingId: b.id,
          name: b.passenger?.user?.fullName || "غير محدد",
          seats: b.seatsCount,
          email: b.passenger?.user?.email || "غير محدد",
          phone: b.passenger?.user?.phone || "غير محدد",
          payment: b.paymentStatus ? "تم الدفع" : "لم يتم الدفع",
          paymentStatusBool: b.paymentStatus,
          booking: b.status === "CANCELLED" ? "ملغي" : "مؤكد",
          bookingStatusRaw: b.status,
          attendance: b.attendance ? "حضر" : "لم يحضر",
          attendanceBool: b.attendance,
        }));
        setPassengers(formattedPassengers);
      }
    } catch (err) {
      console.error("Error fetching trip details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTripDetails();
  }, [tripData]);

  // تشغيل الكاميرا عند فتح الماسح
  useEffect(() => {
    let scanner = null;
    if (showScannerModal) {
      scanner = new Html5QrcodeScanner("reader", {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      });

      scanner.render(
        (decodedText) => {
          alert(`تم قراءة الكود بنجاح: ${decodedText}`);
          scanner.clear();
          setShowScannerModal(false);
        },
        (error) => {}
      );
    }

    return () => {
      if (scanner) {
        scanner.clear().catch((err) => console.error("Scanner clear error", err));
      }
    };
  }, [showScannerModal]);

  const handleOpenEdit = (passenger) => {
    setSelectedBooking(passenger);
    setEditForm({
      paymentStatus: passenger.paymentStatusBool,
      bookingStatus: passenger.bookingStatusRaw,
      attendance: passenger.attendanceBool,
    });
    setShowEditModal(true);
  };

  const handleSavePassengerEdit = async () => {
    if (!selectedBooking) return;
    try {
      const res = await fetch("http://localhost:3000/api/company/trips", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBooking.bookingId,
          paymentStatus: editForm.paymentStatus,
          attendance: editForm.attendance,
          status: editForm.bookingStatus,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("تم تحديث بيانات الحجز بنجاح");
        setShowEditModal(false);
        fetchTripDetails();
      } else {
        alert(data.error || "فشل التحديث");
      }
    } catch (err) {
      alert("تعذر الاتصال بالخادم");
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    try {
      const res = await fetch("http://localhost:3000/api/company/trips", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBooking.bookingId,
          status: "CANCELLED",
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("تم إلغاء الحجز بنجاح");
        setShowDeleteModal(false);
        fetchTripDetails();
      } else {
        alert(data.error || "فشل إلغاء الحجز");
      }
    } catch (err) {
      alert("تعذر الاتصال بالخادم");
    }
  };

  return (
    <AdminLayout>
      <CompanyHeader />
      <div dir="rtl" className="min-h-screen px-3 sm:px-6 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 mb-2">
            <ChevronRight
              size={20}
              onClick={() => navigate("/TripsManagement")}
              className="text-[#003B78] cursor-pointer hover:text-orange-500 transition shrink-0"
            />
            <h1 className="text-xl sm:text-2xl font-semibold text-[#003B78]">
              تفاصيل الرحلة
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#6B86A3]">
            المعلومات التفصيلية للرحلة وإدارة الركاب
          </p>
        </div>

        <div className="flex justify-end gap-4 mb-6 sm:mb-8">
          <Pencil
            size={20}
            onClick={() => navigate("/edit-trip", { state: { trip: tripData } })}
            className="text-[#6B86A3] hover:text-[#003B78] cursor-pointer transition"
          />
          <ScanLine
            size={20}
            onClick={() => setShowScannerModal(true)}
            className="text-[#6B86A3] hover:text-[#003B78] cursor-pointer transition"
          />
        </div>

        <div className="mb-8 sm:mb-10 overflow-x-auto">
          <div className="min-w-[750px]">
            <div className="grid grid-cols-8 text-xs sm:text-sm text-[#4B6B8A] font-medium border-b pb-3 text-center">
              <div>رقم الرحلة</div>
              <div>من</div>
              <div>إلى</div>
              <div>التاريخ</div>
              <div>التوقيت</div>
              <div>المقاعد</div>
              <div>رقم المركبة</div>
              <div>حالة الرحلة</div>
            </div>
            <Card className="grid grid-cols-8 text-xs sm:text-sm items-center py-4 mt-2 rounded-xl shadow-sm bg-white text-center">
              <div className="font-medium">
                {tripData?.tripNumber || "---"}
              </div>
              <div>{tripData?.from || "---"}</div>
              <div>{tripData?.to || "---"}</div>
              <div>{tripData?.date || "---"}</div>
              <div>{tripData?.time || "---"}</div>
              <div className="text-amber-600 font-medium">
                {tripData?.seats || "---"}
              </div>
              <div>{tripData?.bus || "---"}</div>
              <div className={`font-medium ${statusInfo.colorClass}`}>
                {statusInfo.label}
              </div>
            </Card>
          </div>
        </div>

        <Card className="p-4 sm:p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-lg sm:text-xl font-semibold text-[#003B78] mb-4 sm:mb-5 text-right">
            جدول الركاب
          </h2>

          <div className="overflow-x-auto">
            <div className="min-w-[850px]">
              <div className="grid grid-cols-8 text-xs sm:text-sm text-[#4B6B8A] font-medium border-b pb-3 text-center">
                <div>اسم الراكب</div>
                <div>المقاعد</div>
                <div>البريد</div>
                <div>الرقم</div>
                <div>الدفع</div>
                <div>الحجز</div>
                <div>الحضور</div>
                <div>الإجراءات</div>
              </div>

              <div className="mt-3 space-y-2">
                {loading ? (
                  <p className="text-center text-gray-400 py-6">جاري التحميل...</p>
                ) : passengers.length === 0 ? (
                  <p className="text-center text-gray-400 py-6">
                    لا يوجد ركاب محجوزين في هذه الرحلة
                  </p>
                ) : (
                  passengers.map((p, i) => (
                    <Card
                      key={p.bookingId || i}
                      className="grid grid-cols-8 items-center py-3 px-4 rounded-xl shadow-xs bg-white text-xs sm:text-sm text-center border-gray-100"
                    >
                      <div className="font-medium">{p.name}</div>
                      <div>{p.seats}</div>
                      <div className="truncate px-1">{p.email}</div>
                      <div>{p.phone}</div>
                      <div
                        className={`font-medium ${
                          p.payment === "تم الدفع" ? "text-green-500" : "text-red-400"
                        }`}
                      >
                        {p.payment}
                      </div>
                      <div>{p.booking}</div>
                      <div>{p.attendance}</div>
                      <div className="flex justify-center gap-3">
                        <Pencil
                          size={18}
                          onClick={() => handleOpenEdit(p)}
                          className="text-[#6B86A3] hover:text-[#003B78] cursor-pointer"
                        />
                        <Trash2
                          size={18}
                          onClick={() => {
                            setSelectedBooking(p);
                            setShowDeleteModal(true);
                          }}
                          className="text-[#6B86A3] hover:text-red-500 cursor-pointer transition"
                        />
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {showScannerModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-[450px] p-6 text-center shadow-xl relative">
            <button
              onClick={() => setShowScannerModal(false)}
              className="absolute top-4 left-4 text-gray-500 hover:text-black"
            >
              <X size={24} />
            </button>
            <h2 className="text-xl font-bold text-[#003B78] mb-4">
              مسح تذكرة الراكب (QR Code)
            </h2>
            <div id="reader" className="overflow-hidden rounded-xl"></div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-[340px] p-6 sm:p-8 text-center shadow-xl">
            <h2 className="text-xl sm:text-2xl font-bold text-[#003B78] mb-6 sm:mb-8">
              هل تريد إلغاء حجز الراكب فعلاً؟
            </h2>
            <div className="flex justify-center gap-4 sm:gap-5">
              <button
                onClick={handleCancelBooking}
                className="w-28 h-10 sm:h-11 border border-red-300 rounded-full text-red-400 hover:bg-red-50 transition text-sm font-medium"
              >
                نعم
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="w-28 h-10 sm:h-11 border border-gray-300 rounded-full text-[#35597B] hover:bg-gray-100 transition text-sm font-medium"
              >
                لا
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-[700px] p-6 sm:p-8 shadow-xl my-8">
            <h2 className="text-xl sm:text-2xl font-bold text-center text-[#003B78] mb-6 sm:mb-8">
              تعديل بيانات الحجز
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <div className="space-y-3 text-right">
                <h3 className="font-bold text-[#003B78] text-sm sm:text-base">معلومات الراكب</h3>
                <input
                  value={selectedBooking?.name || ""}
                  disabled
                  className="w-full border rounded-lg p-2 text-xs sm:text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
                <input
                  value={selectedBooking?.phone || ""}
                  disabled
                  className="w-full border rounded-lg p-2 text-xs sm:text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
                <input
                  value={selectedBooking?.email || ""}
                  disabled
                  className="w-full border rounded-lg p-2 text-xs sm:text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>

              <div className="space-y-3 text-right">
                <h3 className="font-bold text-[#003B78] text-sm sm:text-base">معلومات الحجز</h3>
                <label className="text-xs text-gray-500 block">حالة الحجز</label>
                <select
                  value={editForm.bookingStatus}
                  onChange={(e) =>
                    setEditForm({ ...editForm, bookingStatus: e.target.value })
                  }
                  className="w-full border rounded-lg p-2 text-xs sm:text-sm outline-none"
                >
                  <option value="CONFIRMED">مؤكد</option>
                  <option value="CANCELLED">ملغي</option>
                </select>

                <label className="text-xs text-gray-500 block">حالة الحضور</label>
                <select
                  value={editForm.attendance ? "true" : "false"}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      attendance: e.target.value === "true",
                    })
                  }
                  className="w-full border rounded-lg p-2 text-xs sm:text-sm outline-none"
                >
                  <option value="true">حضر</option>
                  <option value="false">لم يحضر</option>
                </select>
              </div>

              <div className="space-y-3 text-right">
                <h3 className="font-bold text-[#003B78] text-sm sm:text-base">حالة الدفع</h3>
                <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm">
                  <input
                    type="radio"
                    name="payment"
                    checked={editForm.paymentStatus === true}
                    onChange={() =>
                      setEditForm({ ...editForm, paymentStatus: true })
                    }
                  />{" "}
                  مدفوع
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm">
                  <input
                    type="radio"
                    name="payment"
                    checked={editForm.paymentStatus === false}
                    onChange={() =>
                      setEditForm({ ...editForm, paymentStatus: false })
                    }
                  />{" "}
                  غير مدفوع
                </label>
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-8 sm:mt-10">
              <button
                onClick={() => setShowEditModal(false)}
                className="border border-gray-300 rounded-full px-6 sm:px-8 py-2 text-xs sm:text-sm font-medium"
              >
                إلغاء
              </button>
              <button
                onClick={handleSavePassengerEdit}
                className="bg-[#003B78] text-white rounded-full px-8 sm:px-10 py-2 hover:bg-[#002855] transition text-xs sm:text-sm font-medium"
              >
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}