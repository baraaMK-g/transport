import { useEffect, useState } from "react"
import MainLayout from "../Layout/MainLayout"
import { Search, Power, Ban } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import AdminHeader from "@/components/AdminHeader"

export default function Trips() {
  const [trips, setTrips] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusDialog, setStatusDialog] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [dateFilter, setDateFilter] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchTrips = (date) => {
    setLoading(true)
    const url = date
      ? `http://localhost:3000/api/Admin/trips?date=${date}`
      : "http://localhost:3000/api/Admin/trips"

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setTrips(data.data || [])
      })
      .catch((err) => console.error("Fetch error:", err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTrips(dateFilter)
  }, [])

  const handleToggleStatusClick = (trip) => {
    setSelectedTrip(trip)
    setStatusDialog(true)
  }

  const confirmToggleStatus = async () => {
    if (!selectedTrip) return
    const newStatus = selectedTrip.status === "ACTIVE" ? "CANCELLED" : "ACTIVE"

    try {
      const res = await fetch("http://localhost:3000/api/Admin/trips", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          status: newStatus
        }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        alert(data.message || "تم تحديث حالة الرحلة بنجاح")
        fetchTrips(dateFilter)
        setStatusDialog(false)
      } else {
        alert(data.error || "حدث خطأ أثناء تعديل الحالة")
      }
    } catch (err) {
      console.error(err)
      alert("تعذر الاتصال بالخادم")
    }
  }

  const applyDateFilter = () => {
    fetchTrips(dateFilter)
  }

  const filteredTrips = trips.filter((trip) => {
    const term = searchTerm.toLowerCase()
    return (
      trip.tripNumber?.toString().toLowerCase().includes(term) ||
      trip.origin?.toLowerCase().includes(term) ||
      trip.destination?.toLowerCase().includes(term) ||
      trip.companyName?.toLowerCase().includes(term)
    )
  })

  return (
    <MainLayout>
      <AdminHeader />
      <div className="mt-8 space-y-6 text-sm dir-rtl text-right px-2 sm:px-4 md:px-0">
        <div className="text-right">
          <h1 className="text-2xl font-bold text-[#003B78]">إدارة الرحلات</h1>
          <p className="text-[#35597B] mt-1 text-sm">جميع الرحلات وتفاصيلها</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="ابحث..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pr-11 pl-4 rounded-2xl border border-gray-100 bg-white shadow-xs outline-none text-sm text-[#003B78]"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-12 px-4 rounded-2xl border border-gray-200 outline-none text-sm text-[#003B78] flex-1 sm:flex-none"
            />
            <Button
              onClick={applyDateFilter}
              className="h-12 px-6 rounded-2xl bg-[#003B78] text-white text-sm hover:bg-[#002d5c] shrink-0"
            >
              تصفية
            </Button>
          </div>
        </div>

        <Card className="p-4 sm:p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-lg sm:text-xl font-bold text-[#003B78] mb-4 sm:mb-5 text-right">جدول الرحلات</h2>

          <div className="hidden md:block overflow-x-auto">
            <div className="min-w-[900px]">
              <div className="grid grid-cols-8 px-4 py-3 text-[#003B78] font-bold text-xs border-b border-gray-100 text-center">
                <div className="text-right">رقم الرحلة</div>
                <div>من</div>
                <div>إلى</div>
                <div>التاريخ</div>
                <div>التوقيت</div>
                <div>حالة الرحلة</div>
                <div>شركة النقل</div>
                <div>الإجراءات</div>
              </div>

              <div className="divide-y">
                {loading ? (
                  <p className="text-center text-gray-400 py-8">جاري التحميل...</p>
                ) : filteredTrips.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">لا توجد رحلات مطابقة</p>
                ) : (
                  filteredTrips.map((trip, index) => (
                    <div
                      key={trip.id || index}
                      className="grid grid-cols-8 items-center bg-white px-4 py-4 rounded-xl text-gray-600 text-sm shadow-xs border border-gray-50 text-center hover:bg-gray-50/50 transition"
                    >
                      <div className="text-right font-medium text-[#003B78]">
                        {trip.tripNumber}
                      </div>
                      <div>{trip.origin}</div>
                      <div>{trip.destination}</div>
                      <div>{trip.departureDate}</div>
                      <div>{trip.departureTime}</div>
                      <div className="font-medium">
                        <Badge
                          className={
                            trip.status === "ACTIVE"
                              ? "bg-green-100 text-green-700 hover:bg-green-100 shadow-none"
                              : trip.status === "CANCELLED"
                              ? "bg-gray-100 text-gray-500 hover:bg-gray-100 shadow-none"
                              : "bg-red-100 text-red-700 hover:bg-red-100 shadow-none"
                          }
                        >
                          {trip.status === "ACTIVE" ? "مفعلة" : trip.status === "CANCELLED" ? "ملغية" : "مكتملة"}
                        </Badge>
                      </div>
                      <div>{trip.companyName}</div>
                      <div className="flex items-center justify-center">
                        {trip.status === "CANCELLED" ? (
                          <button
                            onClick={() => handleToggleStatusClick(trip)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition cursor-pointer"
                          >
                            <Power size={14} /> تفعيل
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggleStatusClick(trip)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                          >
                            <Ban size={14} /> إلغاء
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </Card>

        {statusDialog && selectedTrip && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl w-[340px] p-6 text-center shadow-xl">
              <h2 className="text-lg font-bold text-[#003B78] mb-6">
                {selectedTrip.status === "ACTIVE"
                  ? "هل تريد إلغاء هذه الرحلة فعلاً؟"
                  : "هل تريد إعادة تفعيل هذه الرحلة؟"}
              </h2>

              <div className="flex items-center justify-center gap-3">
                <Button
                  onClick={confirmToggleStatus}
                  className={`h-10 px-6 rounded-full text-white ${
                    selectedTrip.status === "ACTIVE"
                      ? "bg-rose-500 hover:bg-rose-600"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  نعم
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setStatusDialog(false)}
                  className="h-10 px-6 rounded-full border-gray-300 text-gray-600"
                >
                  لا
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}