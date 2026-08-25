import { useEffect, useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Plus, Minus, Download, ArrowLeftRight } from "lucide-react";
import UserNavbar from "@/components/UserNavbar";
import { useNavigate, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

function BookingDetails() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tripId = searchParams.get("tripId");
  const [trip, setTrip] = useState(null);
  const [seatsCount, setSeatsCount] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const qrRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (!tripId) return;
    fetch(`/api/visitor/trips`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          const found = data.results.find((t) => t.id === Number(tripId));
          if (found) setTrip(found);
        }
      });
  }, [tripId]);

  const handleConfirmBooking = async () => {
    if (!user.profileId) {
      setMsg("يجب تسجيل الدخول أولاً");
      return;
    }
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/passenger/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passengerId: user.profileId,
          tripId: Number(tripId),
          seatsCount,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBookingResult(data.data);
        setShowModal(true);
      } else {
        setMsg(data.error || "فشل الحجز");
      }
    } catch {
      setMsg("حدث خطأ أثناء الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadQR = () => {
    const svgElement = qrRef.current?.querySelector("svg");
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 40; // إضافة هامش أبيض حول الكود
      canvas.height = img.height + 40;
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 20, 20);
        const pngFile = canvas.toDataURL("image/png");

        const downloadLink = document.createElement("a");
        downloadLink.href = pngFile;
        downloadLink.download = `Booking_QR_${bookingResult?.qrCode || "ticket"}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  const formatDate = (d) => (d ? d.split("T")[0].replace(/-/g, " / ") : "---");

  return (
    <>
      <UserNavbar />
      <div dir="rtl" className="min-h-screen bg-[#EEF2F7] px-4 sm:px-8 pt-24 sm:pt-32 pb-12 font-[Cairo]">
        
        <div className="max-w-5xl mx-auto mb-6 sm:mb-8 text-right">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#123B63]">تفاصيل الحجز</h2>
        </div>

        {msg && (
          <div className="max-w-5xl mx-auto mb-4 p-3 bg-red-100 border border-red-300 text-red-600 text-center rounded-xl font-medium text-sm sm:text-base">
            {msg}
          </div>
        )}

        <div className="flex justify-center max-w-5xl mx-auto">
          <Card className="w-full rounded-3xl shadow-lg overflow-hidden flex flex-col md:flex-row bg-white border-0">
            
            <div className="w-full md:w-[45%] h-52 md:h-auto relative">
              <img
                src="/src/assets/buss.png"
                alt="bus"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 p-6 sm:p-10 flex flex-col justify-between text-right space-y-6">
              
              <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                <h3 className="text-xl sm:text-2xl font-bold text-[#123B63]">
                  رحلة رقم {trip?.tripNumber || "---"}
                </h3>
                <h3 className="text-lg sm:text-2xl font-semibold text-[#123B63]">
                  {trip?.company?.user?.fullName || "شركة النقل"}
                </h3>
              </div>

              <div className="relative flex items-center justify-between bg-[#F8FAFC] p-4 rounded-2xl">
                <span className="text-base sm:text-xl text-[#123B63] font-semibold">
                  {trip?.route?.origin?.name || "---"}
                </span>
                <div className="w-8 h-8 rounded-full bg-white shadow-sm border border-gray-200 flex items-center justify-center text-[#123B63]">
                  <ArrowLeftRight size={16} className="hidden sm:block" />
                  <ChevronLeft size={18} className="sm:hidden" />
                </div>
                <span className="text-base sm:text-xl text-[#123B63] font-semibold">
                  {trip?.route?.destination?.name || "---"}
                </span>
              </div>

              <div className="space-y-4 text-sm sm:text-lg text-[#123B63]">
                <div className="flex justify-between">
                  <p className="font-medium text-gray-500">موعد الانطلاق:</p>
                  <p className="font-semibold">{trip?.departureTime || "---"}</p>
                </div>
                <div className="flex justify-between">
                  <p className="font-medium text-gray-500">تاريخ الرحلة:</p>
                  <p className="font-semibold">{formatDate(trip?.departureDate)}</p>
                </div>
                <div className="flex justify-between">
                  <p className="font-medium text-gray-500">حالة الحجز:</p>
                  <p className="font-semibold text-green-600">جديد</p>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <p className="font-medium text-gray-500">المقاعد:</p>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="text-xs sm:text-sm text-gray-500">
                      متاح ({trip?.availableSeats || 0})
                    </span>
                    <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-xl border border-gray-200">
                      <button
                        type="button"
                        onClick={() => setSeatsCount(Math.max(1, seatsCount - 1))}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center text-[#123B63] hover:bg-gray-100 transition active:scale-95"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-base sm:text-xl font-bold w-6 text-center">
                        {seatsCount}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSeatsCount(
                            Math.min(trip?.availableSeats || 1, seatsCount + 1)
                          )
                        }
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center text-[#123B63] hover:bg-gray-100 transition active:scale-95"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="text-gray-500 text-sm sm:text-base">السعر الإجمالي:</span>
                <p className="text-xl sm:text-2xl text-[#F27A52] font-bold">
                  {((trip?.price || 0) * seatsCount).toLocaleString()} ل.س
                </p>
              </div>

              <div className="flex flex-col items-center gap-3 pt-2">
                <Button
                  disabled={loading}
                  onClick={handleConfirmBooking}
                  className="w-full h-12 sm:h-14 rounded-2xl bg-[#F27A52] hover:bg-[#ee6f45] text-white text-lg sm:text-xl font-bold shadow-md hover:shadow-lg transition active:scale-98"
                >
                  {loading ? "جاري التأكيد..." : "تأكيد الحجز"}
                </Button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="text-gray-500 text-sm sm:text-base font-medium hover:text-red-500 transition py-1"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </Card>
        </div>

        {showModal && bookingResult && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-sm bg-[#EEF2F7] rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
              
              <div
                ref={qrRef}
                className="w-full h-56 rounded-2xl border border-gray-200 flex items-center justify-center bg-white p-4 mb-5 shadow-inner"
              >
                {bookingResult.qrCode ? (
                  <QRCodeSVG value={bookingResult.qrCode} size={180} />
                ) : (
                  <span className="text-gray-400">لا يوجد كود</span>
                )}
              </div>

              <div className="space-y-2.5 text-[#123B63] text-sm sm:text-base">
                <div className="flex justify-between font-bold text-base sm:text-lg border-b border-gray-200 pb-2">
                  <span>رحلة رقم {trip?.tripNumber}</span>
                  <span>{trip?.company?.user?.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">اسم الراكب:</span>
                  <span className="font-semibold">{user.fullName || "غير محدد"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">حالة الحجز:</span>
                  <span className="text-green-600 font-bold">مؤكد</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">رمز الحجز:</span>
                  <span className="font-mono font-bold">{bookingResult.qrCode}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col items-center gap-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    navigate("/TripsTable");
                  }}
                  className="w-full h-12 rounded-xl bg-[#F27A52] hover:bg-[#ee6f45] text-white text-lg font-bold transition shadow-md active:scale-95 cursor-pointer"
                >
                  تم
                </button>
                <button
                  onClick={handleDownloadQR}
                  className="flex items-center justify-center gap-2 text-[#F27A52] hover:text-[#d9623b] text-sm font-bold transition py-1 cursor-pointer"
                >
                  <Download size={18} /> حفظ إلى الجهاز
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default BookingDetails;