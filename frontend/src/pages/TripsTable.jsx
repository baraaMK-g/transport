import { useEffect, useState } from "react";
import UserNavbar from "@/components/UserNavbar";

function TripsTable() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchBookings = () => {
    if (!user.id) return;
    const profileId = user.profileId;
    fetch(`/api/passenger/bookings?passengerId=${profileId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setBookings(data.results || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!confirm("هل تريد إلغاء الحجز فعلاً؟")) return;
    try {
      const res = await fetch(`/api/passenger/cancelBooking/${bookingId}`, {
        method: "PATCH",
      });
      const data = await res.json();
      alert(data.message || data.error);
      if (data.success) fetchBookings();
    } catch {
      alert("فشل إلغاء الحجز");
    }
  };

  // دالة للتحقق مما إذا كانت الرحلة لم تنطلق بعد (مسموح الإلغاء قبل الرحلة بـ 40 دقيقة)
  const isTripUpcoming = (bookingDate, bookingTime) => {
    if (!bookingDate) return false;

    let tripDateTime;

    if (bookingTime) {
      tripDateTime = new Date(`${bookingDate}T${bookingTime}`);
    } else {
      tripDateTime = new Date(`${bookingDate}T23:59:59`);
    }

    if (isNaN(tripDateTime.getTime())) return false;

    const cancelDeadline = new Date(tripDateTime.getTime() - 40 * 60 * 1000);

    return new Date() < cancelDeadline;
  };

  return (
    <section className="min-h-screen bg-[#E8F0FF] px-4 sm:px-6 py-8 sm:py-12" dir="rtl">
      <UserNavbar />

      <div className="max-w-6xl mx-auto mt-6">

        <div className="p-4 sm:p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[750px]">
              <div className="grid grid-cols-8 text-center text-[#003C71] text-sm sm:text-base font-bold pb-4 border-b border-gray-100 px-2">
                <h2>رقم الرحلة</h2>
                <h2>شركة النقل</h2>
                <h2>من</h2>
                <h2>إلى</h2>
                <h2>عدد المقاعد</h2>
                <h2>التاريخ</h2>
                <h2>حالة الحجز</h2>
                <h2>الإجراءات</h2>
              </div>

              {loading && (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#003C71] border-t-transparent mb-2"></div>
                  <p className="text-[#003C71] font-medium text-sm">جاري التحميل...</p>
                </div>
              )}

              {!loading && bookings.length === 0 && (
                <div className="text-center py-12 text-gray-500 font-medium text-sm">
                  لا توجد حجوزات حالياً
                </div>
              )}

              <div className="mt-4 space-y-3">
                {bookings.map((booking, index) => {
                  const canCancel =
                    booking.status !== "CANCELLED" &&
                    isTripUpcoming(booking.date, booking.time || booking.departureTime);

                  return (
                    <div
                      key={booking.id || index}
                      className="grid grid-cols-8 text-center items-center text-[#003C71] text-xs sm:text-sm bg-[#F8FBFF] hover:bg-[#F0F5FF] rounded-2xl py-4 px-2 transition-all duration-200"
                    >
                      <p className="font-semibold">{booking.tripNumber || "---"}</p>
                      <p className="font-medium truncate px-1">{booking.company || "---"}</p>
                      <p>{booking.from || "---"}</p>
                      <p>{booking.to || "---"}</p>
                      <p className="font-bold">{booking.seats || 1}</p>
                      <p>{booking.date || "---"}</p>
                      <div>
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                            booking.status === "CANCELLED"
                              ? "bg-red-50 text-red-600"
                              : "bg-green-50 text-green-600"
                          }`}
                        >
                          {booking.status === "CANCELLED" ? "ملغي" : "مؤكد"}
                        </span>
                      </div>
                      <div>
                        {canCancel ? (
                          <button
                            onClick={() => handleCancel(booking.id)}
                            className="text-red-500 hover:text-white hover:bg-red-500 border border-red-200 text-xs font-semibold rounded-xl px-3 py-1.5 transition-all duration-200 active:scale-95 cursor-pointer"
                          >
                            إلغاء
                          </button>
                        ) : (
                          <span className="text-gray-400 text-xs">---</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TripsTable;