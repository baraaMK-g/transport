import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bus, MapPin, Calendar, Clock } from "lucide-react";
import trip1 from "@/assets/trip1.jpg"; // تأكد من صحة مسار الصورة لديك

function TripsSection() {
  const navigate = useNavigate();
  const [showMore, setShowMore] = useState(false);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/visitor/trips")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.results) {
          const now = new Date();

          // فلترة الرحلات لعدم عرض الرحلات التي انتهى تاريخها وتوقيتها
          const activeTrips = data.results.filter((trip) => {
            if (!trip.departureDate) return false;

            const dateStr = trip.departureDate.split("T")[0];
            const timeStr = trip.departureTime || "00:00";
            const tripDateTime = new Date(`${dateStr}T${timeStr}`);

            return tripDateTime > now;
          });

          setTrips(activeTrips);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const visibleTrips = showMore ? trips : trips.slice(0, 2);

  const handleDetails = (tripId) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const passengerId = user.profileId || user.passengerProfile?.id || user.id;

    if (!passengerId) {
      navigate("/login");
      return;
    }
    navigate(`/BookingDetails?tripId=${tripId}`);
  };

  return (
    <section id="trips" className="scroll-mt-24 px-8 py-12 bg-[#E8F0FF]">
      <div dir="rtl" className="pt-10 pb-20 flex flex-col items-center gap-8">
        <div className="flex flex-col items-center mb-10">
          <h2 className="text-3xl font-extrabold text-[#003C71] tracking-tight">
            الرحلات المتاحة
          </h2>
          <div className="h-1 w-20 bg-[#FF7C43] rounded-full mt-2"></div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#003C71] border-t-transparent mb-3"></div>
            <p className="text-gray-500 font-medium">جاري تحميل الرحلات...</p>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-md">
            <p className="text-gray-500 font-medium">لا توجد رحلات متاحة حالياً</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 w-full max-w-[1100px]">
            {visibleTrips.map((trip) => (
              <div
                key={trip.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col sm:flex-row-reverse group"
              >
                <div className="relative sm:w-2/5 h-48 sm:h-auto overflow-hidden shrink-0">
                  <img
                    src={trip1}
                    alt="Trip"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-l from-black/20 to-transparent pointer-events-none" />
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Bus className="w-5 h-5 text-[#FF7C43] shrink-0" />
                      <h3 className="font-bold text-lg text-[#003C71] truncate">
                        {trip.company?.user?.fullName || "شركة النقل"}
                      </h3>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl mb-4 border border-slate-100 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1.5 font-bold text-[#003C71]">
                        <MapPin className="w-4 h-4 text-[#FF7C43]" />
                        <span>{trip.route?.origin?.name || "غير محدد"}</span>
                      </div>
                      <span className="text-gray-400 font-bold">←</span>
                      <div className="flex items-center gap-1.5 font-bold text-[#003C71]">
                        <MapPin className="w-4 h-4 text-[#003C71]" />
                        <span>{trip.route?.destination?.name || "غير محدد"}</span>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>التاريخ:</span>
                        <span className="font-semibold text-gray-800">
                          {trip.departureDate
                            ? new Date(trip.departureDate).toLocaleDateString("en-GB")
                            : "غير محدد"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span>التوقيت:</span>
                        <span className="font-semibold text-gray-800">
                          {trip.departureTime || "غير محدد"}
                        </span>
                      </div>
                    </div>
                  </div>


                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-gray-400 block">السعر</span>
                      <span className="text-lg font-black text-[#003C71]">
                        {trip.price ? trip.price.toLocaleString() : "0"}{" "}
                        <span className="text-xs font-semibold text-[#FF7C43]">ل.س</span>
                      </span>
                    </div>

                    <button
                      onClick={() => handleDetails(trip.id)}
                      disabled={trip.availableSeats <= 0}
                      className="bg-[#FF7C43] hover:bg-orange-600 active:scale-95 text-white font-bold px-6 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 text-sm whitespace-nowrap"
                    >
                      {trip.availableSeats > 0 ? "احجز الآن" : "ممتلئ"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {trips.length > 2 && (
          <button
            onClick={() => setShowMore(!showMore)}
            className="mt-8 flex items-center gap-2 px-6 py-2.5 bg-white hover:bg-[#003C71] text-[#003C71] hover:text-white border border-[#003C71]/20 hover:border-[#003C71] rounded-xl font-bold shadow-sm hover:shadow-md transition-all duration-300 group"
          >
            <span>{showMore ? "عرض أقل" : "عرض المزيد من الرحلات"}</span>
            <span className="text-sm transition-transform duration-300 group-hover:translate-y-0.5">
              {showMore ? "▲" : "▼"}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}

export default TripsSection;