import { useEffect, useState } from "react"
import MainLayout from "../Layout/MainLayout"
import AdminHeader from "@/components/AdminHeader"

export default function Notifications() {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    fetch('/api/Admin/notifications')
      .then(r => r.json())
      .then(data => {
        if (data.success) setNotifications(data.results || [])
      })
  }, [])

  return (
    <MainLayout>
      <AdminHeader/>
      <div className="min-h-screen p-6 bg-gray-100 flex justify-center">
        <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-6">
          
          <h1 className="text-2xl font-bold text-[#003B78] mb-4 text-right">التنبيهات</h1>
          <div className="space-y-3 text-gray-700 text-sm">
            {notifications.length > 0 ? notifications.map((note, idx) => (
              <div key={idx} className="border-b border-gray-300 last:border-none py-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>{note.from}</span>
                  <span>{note.createdAt ? new Date(note.createdAt).toLocaleString("ar-SA") : ""}</span>
                </div>
                <p>{note.message}</p>
              </div>
            )) : (
              <p className="text-center text-gray-500 py-8">لا توجد إشعارات حالياً</p>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
