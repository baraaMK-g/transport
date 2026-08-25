import { useEffect, useState } from "react";

function LastBookings() {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState("ممتاز");

  const fetchLastBooking = () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const passengerId = user.profileId || user.passengerProfile?.id || user.id;

    if (!passengerId) {
      setLoading(false);
      return;
    }

    fetch(`/api/passenger/bookings?passengerId=${passengerId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && data.success && data.results && data.results.length > 0) {
          setBooking(data.results[0]);
        }
      })
      .catch((err) => console.error("Error fetching booking:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLastBooking();
  }, []);

  const handleCancel = async () => {
    if (!booking || !confirm("هل تريد إلغاء الحجز فعلاً؟")) return;
    try {
      const res = await fetch(`/api/passenger/cancelBooking/${booking.id}`, {
        method: "PATCH",
      });
      const data = await res.json();
      alert(data.message || data.error);
      if (data.success) fetchLastBooking();
    } catch {
      alert("فشل الاتصال بالسيرفر");
    }
  };

  if (loading) {
    return (
      <section className="px-4 py-8 text-center text-gray-500 font-medium">
        جاري تحميل آخر الحجوزات...
      </section>
    );
  }

  if (!booking) {
    return (
      <section className="px-4 py-8 text-center text-gray-400 font-medium bg-[#E8F0FF]/50 rounded-2xl my-6">
        لا توجد حجوزات سابقة لعرضها
      </section>
    );
  }

  // استخراج اسم الوجهة والتاريخ حسب هيكلية البيانات المتوقعة
  const destinationName =
    booking.to || booking.trip?.route?.destination?.name || "غير محدد";
  const bookingDate = booking.date
    ? booking.date
    : booking.trip?.departureDate
    ? new Date(booking.trip.departureDate).toLocaleDateString("en-GB")
    : "غير محدد";

  return (
    <section className="scroll-mt-24 px-4 sm:px-6 py-8 sm:py-12 bg-[#E8F0FF]">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col items-center mb-10">
          <h2 className="text-3xl font-extrabold text-[#003C71] tracking-tight">
            آخر الحجوزات
          </h2>
          <div className="h-1 w-20 bg-[#FF7C43] rounded-full mt-2"></div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 sm:p-8 shadow-md border border-white/60 text-right space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-5">
            <div>
              <p className="text-sm sm:text-base text-gray-500 mb-1">
                رحلتك السابقة كانت إلى
              </p>
              <p className="text-xl font-bold text-[#003C71]">
                {destinationName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-2">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <p className="text-xs sm:text-sm text-gray-500 mb-1">
                تاريخ الحجز السابق
              </p>
              <p className="text-lg font-bold text-[#003C71]">
                {bookingDate}
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col justify-center">
              <p className="text-xs sm:text-sm text-gray-500 mb-1">حالة الحجز</p>
              <div className="flex items-center justify-between mt-0.5">
                {booking.status !== "CANCELLED" ? (
                  <>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-green-100 text-green-700 border border-green-200">
                      مؤكد
                    </span>
                    <button
                      onClick={handleCancel}
                      className="text-xs sm:text-sm font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-xl transition"
                    >
                      إلغاء الحجز
                    </button>
                  </>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-sm font-semibold bg-red-100 text-red-600 border border-red-200">
                    ملغي
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-[#DCEEFF] rounded-2xl p-4 sm:p-5 border border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-sm sm:text-base font-bold text-gray-600">
              تقييم الرحلة
            </span>
            <div className="relative w-full sm:w-auto">
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full sm:w-auto bg-white/90 text-[#003C71] text-base font-bold py-2 px-4 rounded-xl outline-none cursor-pointer border border-blue-200 focus:ring-2 focus:ring-[#DCEEFF]/20 transition"
              >
                <option value="ممتاز">ممتاز </option>
                <option value="جيد جدا">جيد جداً </option>
                <option value="جيد">جيد </option>
                <option value="سيء">سيء </option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LastBookings;