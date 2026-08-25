import { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import { Calendar, Building2, Users, Activity, Ban, ChevronDown } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, ResponsiveContainer, CartesianGrid, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import AdminHeader from "@/components/AdminHeader";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState("monthly"); 

  useEffect(() => {
    fetch(`/api/Admin/analytics?filter=${filter}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setStats(data.data);
      });
  }, [filter]);

  const tripData = stats?.tripEvolution || [];

  return (
    <MainLayout>
      <AdminHeader />
      <div className="space-y-6 text-sm dir-rtl mt-8 text-right">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-16">
          <div>
            <h2 className="text-2xl font-semibold text-[#003B78] mb-1">التقارير والاحصائيات</h2>
            <p className="text-sm text-[#003B78]">مرحباً بعودتك!</p>
          </div>

          <div className="relative inline-block w-40">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full bg-white  text-[#003B78] text-xs font-semibold rounded-xl px-3 py-2 appearance-none cursor-pointer outline-none shadow-sm transition-all hover:border-[#86AFCF]"
            >
              <option value="daily" >يومياً</option>
              <option value="monthly">شهرياً</option>
              <option value="yearly">سنوياً</option>
            </select>
            <ChevronDown className="w-4 h-4 text-[#003B78] absolute rounded-xl left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={<span className="text-[#86AFCF]">عدد الشركات النشطة</span>}
            value={stats?.activeCompanies || 50}
            icon={<Building2 className="w-5 h-5 text-[#86AFCF]" />}
          />
          <StatCard
            title={<span className="text-[#86AFCF]">عدد الركاب المسجلين</span>}            
            value={stats?.registeredPassengers || 50}
            icon={<Users className="w-5 h-5 text-[#86AFCF]" />}
          />
          <StatCard
            title={<span className="text-[#86AFCF]">عدد الرحلات المفعلة</span>}
            value={`${stats?.activeTripsPercent || 50}%`}
            icon={<Activity className="w-5 h-5 text-[#86AFCF]" />}
          />
          <StatCard
            title={<span className="text-[#86AFCF]">عدد الرحلات الملغاة</span>}
            value={`${stats?.cancelledTripsPercent || 50}%`}
            icon={<Ban className="w-5 h-5 text-[#86AFCF]" />}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SeatsCard data={stats?.seatsPie} />
          <BarsCard
            title={<span className="text-[#86AFCF]">أكثر الشركات نشاطاً</span>}
            items={
              stats?.topCompanies?.length
                ? stats.topCompanies
                : [
                    { name: "السبيل", tripsCount: 40 },
                    { name: "الجبير", tripsCount: 75 },
                    { name: "العمران", tripsCount: 30 },
                    { name: "الريان", tripsCount: 90 },
                  ]
            }
            labelKey="name"
            valueKey="tripsCount"
          />
          <BarsCard
            title={<span className="text-[#86AFCF]">أكثر المحافظات نشاطاً</span>}
            items={
              stats?.topProvinces?.length
                ? stats.topProvinces
                : [
                    { name: "حمص", tripCount: 85 },
                    { name: "دمشق", tripCount: 50 },
                    { name: "حلب", tripCount: 95 },
                    { name: "طرطوس", tripCount: 30 },
                    { name: "حماة", tripCount: 70 },
                  ]
            }
            labelKey="name"
            valueKey="tripCount"
          />
        </div>

        <Card className="p-5 rounded-2xl border-none shadow-sm bg-white">
          <CardHeader className="flex flex-row items-start justify-between p-0 mb-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-[#0A3967]">{stats?.activeTrips || 257}</span>
                <Badge className="bg-emerald-50 text-emerald-500 hover:bg-emerald-50 border-none text-xs font-normal rounded-md px-2 py-0.5">
                  15.0% +
                </Badge>
              </div>
              <p className="text-gray-400 text-xs">عدد الرحلات المفعلة</p>
            </div>
            <h3 className="text-gray-300 text-sm font-medium">تطور الرحلات</h3>
          </CardHeader>
          <CardContent className="p-0">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={tripData.length > 0 ? tripData : dummyTripData}>
                <defs>
                  <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F87171" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#F87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                <Area type="monotone" dataKey="count" stroke="#F87171" strokeWidth={2} fill="url(#colorArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <Card className="p-4 rounded-2xl border-none shadow-sm bg-white flex flex-col justify-between h-28">
      <div className="flex items-center justify-between text-gray-400 text-xs">
        <span className="font-normal">{title}</span>
        {icon}
      </div>
      <div className="text-[#0A3967] text-2xl font-bold text-center">{value}</div>
    </Card>
  );
}

function SeatsCard({ data }) {
  const pieData = [
    { name: "المقاعد المشغولة", value: data?.occupied || 12.5, color: "#86EFAC" },
    { name: "المقاعد المتوفرة", value: data?.available || 52.84, color: "#93C5FD" },
    { name: "المقاعد غير المتوفرة", value: data?.unavailable || 32.44, color: "#1E293B" },
  ];

  return (
    <Card className="p-4 rounded-2xl border-none shadow-sm bg-white flex flex-col justify-between h-80">
      <h3 className="text-[#86AFCF] text-xs text-center font-medium mb-1">مؤشرات المقاعد</h3>
      <CardContent className="p-0 flex flex-col items-center justify-between h-full">
        <div className="w-full h-44 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={65}
                paddingAngle={0}
                dataKey="value"
                startAngle={90}
                endAngle={-270}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-full space-y-1.5 text-xs text-gray-400 pt-2">
          {pieData.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.name}</span>
              </div>
              <span className="text-gray-600 font-medium">{item.value}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function BarsCard({ title, items, labelKey, valueKey }) {
  const maxVal = Math.max(...items.map((i) => i[valueKey] || 0), 1);

  return (
    <Card className="p-4 rounded-2xl border-none shadow-sm bg-white flex flex-col justify-between h-80">
      <h3 className="text-gray-300 text-xs text-center font-medium mb-2">{title}</h3>
      <CardContent className="p-0 flex items-end justify-around h-60 pt-4">
        {items.map((item, index) => {
          const heightPercent = Math.min(((item[valueKey] || 0) / maxVal) * 100, 100);
          return (
            <div key={index} className="flex flex-col items-center gap-2 h-full justify-end">
              <div className="w-7 h-44 bg-blue-50/60 rounded-full relative overflow-hidden flex items-end">
                <div
                  className="w-full bg-[#82B4FF] rounded-full transition-all duration-500"
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              <span className="text-gray-400 text-[11px] font-normal">{item[labelKey]}</span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

const dummyTripData = [
  { day: "1", count: 120 },
  { day: "5", count: 180 },
  { day: "10", count: 150 },
  { day: "15", count: 220 },
  { day: "20", count: 190 },
  { day: "25", count: 257 },
];