import { useEffect, useState } from "react"
import MainLayout from "../Layout/MainLayout"
import { Search } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import AdminHeader from "@/components/AdminHeader"

export default function Passengers() {
  const [open, setOpen] = useState(false)
  const [selectedPassenger, setSelectedPassenger] = useState(null)
  const [passengers, setPassengers] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("ACTIVE")

  //  جلب البيانات
  useEffect(() => {
    fetch("/api/Admin/passengers")
      .then(r => r.json())
      .then(data => { if (data.success) setPassengers(data.data); });
  }, []);

  //  فتح النافذة
  const handleOpenDialog = (passenger) => {
    setSelectedPassenger(passenger)
    setSelectedStatus(passenger.status || "ACTIVE")
    setOpen(true)
  }

  // حفظ تغيير الحالة
  const handleSaveStatus = async () => {
    if (!selectedPassenger) return;
    try {
      const res = await fetch("/api/Admin/passengers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passengerId: selectedPassenger.id, status: selectedStatus }),
      });
      const data = await res.json();
      
      if (data.success) {
        setPassengers(passengers.map((p) => p.id === selectedPassenger.id ? { ...p, status: selectedStatus } : p));
        setOpen(false);
      } else {
        alert(data.error || data.message || "حدث خطأ أثناء التحديث");
      }
    } catch (err) {
      console.error("فشل الاتصال بالخادم:", err);
    }
  };

  // فلترة البحث الفوري
  const filteredPassengers = passengers.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name?.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.phone?.includes(q)
    );
  });

  return (
    <MainLayout>
      <AdminHeader />
      <div className="space-y-6 text-sm dir-rtl mt-8 text-right">
        

        <div>
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">إدارة الركاب</h1>
          <p className="text-sm text-[#003B78] mb-24">جميع الركاب وتفاصيلهم</p>
        </div>

        <Card className="h-11 flex items-center px-4 justify-between rounded-2xl border-none shadow-sm bg-white">
          <div className="flex items-center gap-2 flex-1">
            <Search size={17} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="ابحث عن راكب (الاسم، البريد، الرقم)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
            />
          </div>
        </Card>

        <Card className="p-4 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-xl font-bold text-[#003B78] mb-5 text-right">جدول الركاب</h2>
          
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid grid-cols-7 px-3 py-3 text-[#003B78] font-bold text-xs border-b border-gray-200">
                <div className="text-right">الاسم</div>
                <div className="text-center">الإيميل</div>
                <div className="text-center">الرقم</div>
                <div className="text-center">الحجوزات</div>
                <div className="text-center">آخر رحلة</div>
                <div className="text-center">تاريخ التسجيل</div>
                <div className="text-center">الحالة</div>
              </div>

              {filteredPassengers.length > 0 ? (
                filteredPassengers.map((p, i) => (
                  <div
                    key={p.id || i}
                    onClick={() => handleOpenDialog(p)}
                    className="grid grid-cols-7 px-3 py-4 text-gray-600 text-xs border-b border-gray-100 items-center cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-right font-medium">{p.name}</div>
                    <div className="text-center truncate px-1">{p.email}</div>
                    <div className="text-center">{p.phone}</div>
                    <div className="text-center">{p.totalBookings || 0}</div>
                    <div className="text-center">{p.lastTripNumber || "لا يوجد"}</div>
                    <div className="text-center">{p.createdAt || "02/08/2026"}</div>
                    <div className="text-center">
                      <Badge className={p.status === "ACTIVE" ? "bg-green-100 text-green-700 hover:bg-green-100 border-none px-3" : "bg-red-100 text-red-700 hover:bg-red-100 border-none px-3"}>
                        {p.status === "ACTIVE" ? "نشط" : "متوقف"}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 text-xs">لا توجد نتائج مطابقة للبحث</div>
              )}
            </div>
          </div>
        </Card>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-[95%] max-w-2xl rounded-3xl p-4 sm:p-6 dir-rtl text-right border-none shadow-xl bg-[#F8FAFC]">
            <DialogHeader className="mb-2 text-center">
              <DialogTitle className="text-center text-[#0A3967] font-bold text-base sm:text-lg">
                تعديل بيانات الراكب
              </DialogTitle>
            </DialogHeader>

            {selectedPassenger && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-sm">
                  
                  <div className="space-y-2.5 sm:border-l border-slate-100 sm:pl-3 pb-3 sm:pb-0 border-b sm:border-b-0">
                    <h3 className="font-bold text-[#0A3967] text-xs sm:text-sm mb-2">معلومات الراكب</h3>
                    
                    <div>
                      <span className="text-gray-400 block text-[10px]">اسم الراكب</span>
                      <span className="font-semibold text-gray-400">{selectedPassenger.name}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">الرقم</span>
                      <span className="font-semibold text-gray-400">{selectedPassenger.phone}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">البريد الالكتروني</span>
                      <span className="font-semibold text-gray-400 break-all">{selectedPassenger.email}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 sm:border-l border-slate-100 sm:pl-3 pb-3 sm:pb-0 border-b sm:border-b-0">
                    <h3 className="font-bold text-[#0A3967] text-xs sm:text-sm mb-2">معلومات احصائية</h3>
                    
                    <div>
                      <span className="text-gray-400 block text-[10px]">إجمالي الحجوزات</span>
                      <span className="font-semibold text-gray-400">{selectedPassenger.totalBookings || 0}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">رقم آخر رحلة</span>
                      <span className="font-semibold text-gray-400">{selectedPassenger.lastTripNumber || "لا يوجد"}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">تاريخ التسجيل</span>
                      <span className="font-semibold text-gray-400">{selectedPassenger.createdAt || "02/08/2026"}</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1 sm:pt-0">
                    <h3 className="font-bold text-[#0A3967] text-xs sm:text-sm mb-2">حالة الحساب</h3>
                    
                    <label className="flex items-center gap-2 cursor-pointer text-gray-600 font-medium">
                      <input
                        type="radio"
                        name="passengerStatus"
                        value="ACTIVE"
                        checked={selectedStatus === "ACTIVE"}
                        onChange={() => setSelectedStatus("ACTIVE")}
                        className="accent-[#0A3967] w-4 h-4 cursor-pointer"
                      />
                      <span>نشط</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-gray-600 font-medium">
                      <input
                        type="radio"
                        name="passengerStatus"
                        value="INACTIVE"
                        checked={selectedStatus === "INACTIVE"}
                        onChange={() => setSelectedStatus("INACTIVE")}
                        className="accent-[#0A3967] w-4 h-4 cursor-pointer"
                      />
                      <span>متوقف</span>
                    </label>
                  </div>

                </div>

                <div className="flex justify-center items-center gap-3 pt-2">
                  <button
                    onClick={handleSaveStatus}
                    className="px-8 py-2 rounded-full bg-[#003B78] hover:bg-[#072849] text-white text-xs font-semibold shadow-md transition-all active:scale-95 cursor-pointer"
                  >
                    حفظ
                  </button>
                  <button
                    onClick={() => setOpen(false)}
                    className="px-8 py-2 rounded-full border border-[#003B78] text-[#003B78] hover:bg-[#E0E7FF] text-xs font-semibold transition-all active:scale-95 cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  )
}