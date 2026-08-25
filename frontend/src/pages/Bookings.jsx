import { useEffect, useState } from "react"
import MainLayout from "../Layout/MainLayout"
import { Search, ChevronDown } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import AdminHeader from "@/components/AdminHeader"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [chartData, setChartData] = useState([])
  const [topRoutes, setTopRoutes] = useState([])
  
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState("")
  const [filterType, setFilterType] = useState("monthly")

  const fetchBookings = (date, filter) => {
    let url = `/api/Admin/bookings?filter=${filter || filterType}`;
    if (date) url += `&date=${date}`;

    fetch(url)
      .then(r => r.json())
      .then(data => { 
        if (data.success && data.data) {
          setBookings(data.data.tableData || []);
          setChartData(data.data.chartData || []);
          setTopRoutes(data.data.topRoutes || []);
        } 
      })
      .catch(err => console.error(err));
  };

  useEffect(() => { 
    fetchBookings(dateFilter, filterType); 
  }, [filterType, dateFilter]);

  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      b.tripNumber?.toString().includes(q) ||
      b.passengerName?.toLowerCase().includes(q) ||
      b.companyName?.toLowerCase().includes(q)
    );
  });

  return (
    <MainLayout>
      <AdminHeader />
      <div className="space-y-6 text-sm dir-rtl mt-8 text-right" dir="rtl">

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-[#003B78] mb-1">إدارة الحجوزات</h1>
            <p className="text-sm text-[#003B78]">جميع الحجوزات وتفاصيلها</p>
          </div>

          <div className="relative inline-block w-40">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-white border border-slate-200 text-[#003B78] text-xs font-semibold rounded-xl px-3 py-2 appearance-none cursor-pointer outline-none shadow-sm transition-all hover:border-[#86AFCF]"
            >
              <option value="daily">يومياً</option>
              <option value="weekly">أسبوعياً</option>
              <option value="monthly">شهرياً</option>
              <option value="yearly">سنوياً</option>
            </select>
            <ChevronDown className="w-4 h-4 text-[#003B78] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <Card className="h-11 flex items-center px-4 justify-between rounded-2xl border-none shadow-sm bg-white">
          <div className="flex items-center gap-2 flex-1">
            <Search size={17} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="ابحث برقم الرحلة، اسم الراكب، أو الشركة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400"
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          
          <Card className="lg:col-span-2 p-5 rounded-3xl border-none shadow-sm bg-white">
            <h3 className="text-sm font-bold text-gray-400 mb-4">تطور الحجوزات</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#F97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 rounded-3xl border-none shadow-sm bg-white flex flex-col justify-between">
            <h3 className="text-sm font-bold text-gray-400 mb-4">أكثر الخطوط حجزاً</h3>
            <div className="space-y-4">
              {topRoutes.length > 0 ? (
                topRoutes.map((item, index) => (
                  <div key={index} className="flex flex-col gap-1 text-xs">
                    <div className="flex justify-between items-center text-gray-600 font-medium">
                      <span>{item.name}</span>
                      <span className="text-[#003B78] font-semibold">{item.bookedSeats} مقعد</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#60A5FA] h-full rounded-full transition-all duration-500" 
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 text-center py-4">لا توجد بيانات متاحة</p>
              )}
            </div>
          </Card>

        </div>

        <Card className="p-4 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-xl font-bold text-[#003B78] mb-5 text-right">جدول الحجوزات</h2>
          
          <div className="overflow-x-auto">
            <div className="min-w-[750px]">
              <div className="grid grid-cols-7 px-3 py-3 text-[#003B78] font-bold text-xs border-b border-gray-100">
                <div className="text-right">رقم الرحلة</div>
                <div className="text-center">اسم الراكب</div>
                <div className="text-center">عدد المقاعد</div>
                <div className="text-center">التاريخ</div>
                <div className="text-center">التوقيت</div>
                <div className="text-center">شركة النقل</div>
                <div className="text-center">حالة الحجز</div>
              </div>

              {filteredBookings.length > 0 ? (
                filteredBookings.map((b, i) => (
                  <div key={b.id || i} className="grid grid-cols-7 px-3 py-4 text-gray-600 text-xs border-b border-gray-50 items-center hover:bg-gray-50 transition-colors">
                    <div className="text-right font-medium">{b.tripNumber}</div>
                    <div className="text-center">{b.passengerName}</div>
                    <div className="text-center">{b.seatsCount}</div>
                    <div className="text-center">{b.departureDate}</div>
                    <div className="text-center">{b.departureTime}</div>
                    <div className="text-center">{b.companyName}</div>
                    <div className="text-center">
                      <Badge className={b.status === "CONFIRMED" ? "bg-green-100 text-green-700 hover:bg-green-100 border-none px-3" : "bg-red-100 text-red-700 hover:bg-red-100 border-none px-3"}>
                        {b.status === "CONFIRMED" ? "مؤكد" : "ملغي"}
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

      </div>
    </MainLayout>
  )
}