import { useState } from "react";
import { ArrowLeftRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SYRIAN_CITIES = [
  "دمشق",
  "ريف دمشق",
  "حلب",
  "حمص",
  "حماة",
  "اللاذقية",
  "طرطوس",
  "إدلب",
  "درعا",
  "السويداء",
  "القنيطرة",
  "دير الزور",
  "الرقة",
  "الحسكة",
];

function SearchBox() {
  const navigate = useNavigate();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.append("from", from);
      if (to) params.append("to", to);
      if (date) params.append("date", date);
      if (time) params.append("time", time);
      const res = await fetch(`/api/visitor/trips?${params.toString()}`);
      const data = await res.json();
      setResults(data.results || []);
      setShowResults(true);
    } catch {
      setResults([]);
      setShowResults(true);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (tripId) => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.id) {
      navigate("/Login");
      return;
    }
    navigate(`/BookingDetails?tripId=${tripId}`);
  };

  const formatDate = (d) => {
    if (!d) return "";
    return d.split("T")[0].replace(/-/g, " / ");
  };

  return (
    <div className="relative z-30">
      <div className="absolute bottom-[-60px] sm:bottom-[-40px] left-1/2 -translate-x-1/2 w-[92%] sm:w-[85%] lg:w-[75%] flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0">
        <button
          onClick={handleSearch}
          className="bg-[#FF7C43] hover:bg-orange-600 text-[#EBF2FF] px-8 py-4 md:py-0 md:h-[90px] rounded-2xl md:rounded-r-2xl md:rounded-l-none text-lg font-bold shadow-lg transition-all shrink-0 order-last md:order-first"
        >
          {loading ? "جاري البحث..." : "ابحث"}
        </button>
        <div className="bg-white rounded-2xl md:rounded-l-2xl md:rounded-r-none shadow-xl flex flex-col md:flex-row items-center overflow-hidden w-full md:h-[90px]">
          <div className="h-full flex flex-col justify-center px-4 py-2 md:py-0 md:border-r border-gray-100 w-full md:w-1/4 text-right border-b md:border-b-0">
            <p className="text-xs font-semibold text-[#003C71] mb-1">من :</p>
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="text-[#777777] bg-transparent border-none outline-none text-right w-full text-sm cursor-pointer p-0"
            >
              <option value="">اختر المحافظة</option>
              {SYRIAN_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div className="px-2 flex items-center justify-center py-1 md:py-0 shrink-0">
            <div className="bg-gray-100 p-2 rounded-full shadow-xs">
              <ArrowLeftRight className="w-4 h-4 text-[#003C71]" />
            </div>
          </div>
          <div className="h-full flex flex-col justify-center px-4 py-2 md:py-0 md:border-r border-gray-100 w-full md:w-1/4 text-right border-b md:border-b-0">
            <p className="text-xs font-semibold text-[#003C71] mb-1">إلى :</p>
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="text-[#777777] bg-transparent border-none outline-none text-right w-full text-sm cursor-pointer p-0"
            >
              <option value="">اختر المحافظة</option>
              {SYRIAN_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
          <div className="h-full flex flex-col justify-center px-4 py-2 md:py-0 md:border-r border-gray-100 w-full md:w-1/4 text-right border-b md:border-b-0">
            <p className="text-xs font-semibold text-[#003C71] mb-1">التاريخ :</p>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="text-[#777777] bg-transparent border-none outline-none text-right w-full text-sm p-0"
            />
          </div>
          <div className="h-full flex flex-col justify-center px-4 py-2 md:py-0 w-full md:w-1/4 text-right">
            <p className="text-xs font-semibold text-[#003C71] mb-1">الوقت :</p>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="text-[#777777] bg-transparent border-none outline-none text-right w-full text-sm p-0"
            />
          </div>
        </div>
      </div>
      {showResults && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start justify-center z-50 pt-16 sm:pt-24 px-4">
          <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl max-h-[75vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl z-10">
              <h3 className="text-lg sm:text-xl font-bold text-[#003C71]">
                نتائج البحث ({results.length})
              </h3>
              <button
                onClick={() => setShowResults(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            {results.length === 0 ? (
              <p className="text-center text-gray-500 py-12">
                لا توجد رحلات مطابقة حالياً
              </p>
            ) : (
              <div className="divide-y divide-gray-100">
                {results.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-6 py-4 hover:bg-gray-50 transition"
                  >
                    <div className="text-right">
                      <p className="text-[#003C71] font-bold text-lg">
                        رحلة رقم {trip.tripNumber}
                      </p>
                      <p className="text-[#35597B] text-sm mt-1">
                        من {trip.route?.origin?.name || "---"} إلى{" "}
                        {trip.route?.destination?.name || "---"}
                      </p>
                      <p className="text-[#35597B] text-sm">
                        {formatDate(trip.departureDate)} - {trip.departureTime} - شركة {trip.company?.user?.fullName || "---"}
                      </p>
                      <p className="text-[#FF7C43] font-semibold mt-1">
                        {trip.price?.toLocaleString()} ل.س
                      </p>
                    </div>
                    <button
                      onClick={() => handleBook(trip.id)}
                      disabled={trip.availableSeats <= 0}
                      className="bg-[#FF7C43] hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      {trip.availableSeats > 0 ? "احجز الآن" : "ممتلئ"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchBox;