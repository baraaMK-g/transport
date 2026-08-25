import { useState, useEffect } from "react"
import MainLayout from "../Layout/MainLayout"
import { Card } from "@/components/ui/card"
import AdminHeader from "@/components/AdminHeader"

export default function Complaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/Admin/complaints")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setComplaints(data.data || [])
      })
      .catch((err) => console.error("فشل جلب الشكاوى:", err))
      .finally(() => setLoading(false))
  }, [])

  return (
    <MainLayout>
      <AdminHeader />
      <div className="space-y-6 text-sm dir-rtl mt-8 text-right px-4 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">إدارة الشكاوى</h1>
          <p className="text-sm text-[#6B86A3] mb-8">جميع الشكاوى الواردة وتفاصيلها</p>
        </div>

        <Card className="p-4 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-xl font-bold text-[#003B78] mb-5 text-right">جدول الشكاوى</h2>
          <div className="overflow-x-auto">
            <div className="min-w-[650px]">
              <div className="grid grid-cols-4 px-3 py-3 text-[#003B78] font-bold text-xs border-b border-gray-200">
                <div className="text-right">المرسل</div>
                <div className="text-center">التاريخ</div>
                <div className="text-center">البريد الإلكتروني</div>
                <div className="text-center">الرسالة</div>
              </div>

              {loading ? (
                <div className="text-center py-8 text-gray-400 text-xs">جاري التحميل...</div>
              ) : complaints.length > 0 ? (
                complaints.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="grid grid-cols-4 px-3 py-4 text-gray-600 text-xs border-b border-gray-100 items-center hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-right font-medium text-[#003B78]">
                      {item.passengerName || "---"}
                    </div>
                    <div className="text-center">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("ar-EG")
                        : "---"}
                    </div>
                    <div className="text-center truncate px-1">{item.email || "---"}</div>
                    <div
                      className="text-center truncate px-2 text-gray-700"
                      title={item.message}
                    >
                      {item.message || "---"}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 text-xs">لا توجد شكاوى حالياً</div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </MainLayout>
  )
}