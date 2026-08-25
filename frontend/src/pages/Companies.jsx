import { useEffect, useState } from "react"
import MainLayout from "../Layout/MainLayout"
import { Search, ChevronDown } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import AdminHeader from "@/components/AdminHeader"

export default function Companies() {
  const [open, setOpen] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [companies, setCompanies] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("ACTIVE")

  useEffect(() => {
    fetch("/api/Admin/companies")
      .then(r => r.json())
      .then(data => { if (data.success) setCompanies(data.data); });
  }, []);

  const handleOpenDialog = (company) => {
    setSelectedCompany(company)
    setSelectedStatus(company.status || "ACTIVE")
    setOpen(true)
  }

  const handleSaveStatus = async () => {
    if (!selectedCompany) return;
    try {
      const res = await fetch("/api/Admin/companies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId: selectedCompany.id, status: selectedStatus }),
      });
      const data = await res.json();
      
      if (data.success) {
        setCompanies(companies.map((c) => c.id === selectedCompany.id ? { ...c, status: selectedStatus } : c));
        setOpen(false);
      } else {
        alert(data.error || data.message || "حدث خطأ أثناء التحديث");
      }
    } catch (err) {
      console.error("فشل الاتصال بالخادم:", err);
    }
  };

  const filteredCompanies = companies.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name?.toLowerCase().includes(q) ||
      c.city?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.includes(q)
    );
  });

  return (
    <MainLayout>
      <AdminHeader />
      <div className="space-y-6 text-sm dir-rtl mt-8 text-right">
    

        <div>
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">إدارة الشركات</h1>
          <p className="text-sm text-[#6B86A3] mb-24">جميع الشركات وتفاصيلها</p>
        </div>

        <Card className="h-11 flex items-center px-4 justify-between rounded-2xl border-none shadow-sm bg-white">
          <div className="flex items-center gap-2 flex-1">
            <Search size={17} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="ابحث..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
            />
          </div>
        </Card>

        <Card className="p-4 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-xl font-bold text-[#003B78] mb-5 text-right">جدول الشركات</h2>
          
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid grid-cols-7 px-3 py-3 text-[#003B78] font-bold text-xs border-b border-gray-200">
                <div className="text-right">الاسم</div>
                <div className="text-center">المدينة</div>
                <div className="text-center">عدد الرحلات</div>
                <div className="text-center">تاريخ الانضمام</div>
                <div className="text-center">رقم الهاتف</div>
                <div className="text-center">البريد</div>
                <div className="text-center">الحالة</div>
              </div>

              {filteredCompanies.length > 0 ? (
                filteredCompanies.map((c, i) => (
                  <div
                    key={c.id || i}
                    onClick={() => handleOpenDialog(c)}
                    className="grid grid-cols-7 px-3 py-4 text-gray-600 text-xs border-b border-gray-100 items-center cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-right font-medium">{c.name}</div>
                    <div className="text-center">{c.city}</div>
                    <div className="text-center">{c.totalTrips || c.tripsCount || 0}</div>
                    <div className="text-center">{c.createdAt || "02/08/2026"}</div>
                    <div className="text-center">{c.phone}</div>
                    <div className="text-center truncate px-1">{c.email}</div>
                    <div className="text-center">
                      <Badge className={c.status === "ACTIVE" ? "bg-green-100 text-green-700 hover:bg-green-100 border-none px-3" : "bg-red-100 text-red-700 hover:bg-red-100 border-none px-3"}>
                        {c.status === "ACTIVE" ? "نشطة" : "متوقفة"}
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
                تعديل بيانات الشركة
              </DialogTitle>
            </DialogHeader>

            {selectedCompany && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 shadow-sm">
                  
                  <div className="space-y-2.5 sm:border-l border-slate-100 sm:pl-3 pb-3 sm:pb-0 border-b sm:border-b-0">
                    <h3 className="font-bold text-[#0A3967] text-xs sm:text-sm mb-2">معلومات الشركة</h3>
                    
                    <div>
                      <span className="text-gray-400 block text-[10px]">اسم الشركة</span>
                      <span className="font-semibold text-gray-400">{selectedCompany.name}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">المدينة</span>
                      <span className="font-semibold text-gray-400">{selectedCompany.city}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">الرقم</span>
                      <span className="font-semibold text-gray-400">{selectedCompany.phone}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">البريد الالكتروني</span>
                      <span className="font-semibold text-gray-400 break-all">{selectedCompany.email}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5 sm:border-l border-slate-100 sm:pl-3 pb-3 sm:pb-0 border-b sm:border-b-0">
                    <h3 className="font-bold text-[#0A3967] text-xs sm:text-sm mb-2">معلومات احصائية</h3>
                    
                    <div>
                      <span className="text-gray-400 block text-[10px]">عدد الرحلات</span>
                      <span className="font-semibold text-gray-400">{selectedCompany.totalTrips || selectedCompany.tripsCount || 18}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">عدد الرحلات المفعلة</span>
                      <span className="font-semibold text-gray-400">{selectedCompany.activeTrips || 5}</span>
                    </div>

                    <div>
                      <span className="text-gray-400 block text-[10px]">تاريخ الانضمام</span>
                      <span className="font-semibold text-gray-400">{selectedCompany.createdAt || "11/2/2024"}</span>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1 sm:pt-0">
                    <h3 className="font-bold text-[#0A3967] text-xs sm:text-sm mb-2">حالة الشركة</h3>
                    
                    <label className="flex items-center gap-2 cursor-pointer text-gray-600 font-medium">
                      <input
                        type="radio"
                        name="companyStatus"
                        value="ACTIVE"
                        checked={selectedStatus === "ACTIVE"}
                        onChange={() => setSelectedStatus("ACTIVE")}
                        className="accent-[#0A3967] w-4 h-4 cursor-pointer"
                      />
                      <span>نشطة</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-gray-600 font-medium">
                      <input
                        type="radio"
                        name="companyStatus"
                        value="INACTIVE"
                        checked={selectedStatus === "INACTIVE"}
                        onChange={() => setSelectedStatus("INACTIVE")}
                        className="accent-[#0A3967] w-4 h-4 cursor-pointer"
                      />
                      <span>متوقفة</span>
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