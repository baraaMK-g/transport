"use client";
import { useEffect, useState } from "react";
import CompanySidebar from "../components/CompanySidebar";
import CompanyHeader from "../components/CompanyHeader";
import { Calendar, Bus } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, CartesianGrid, XAxis, YAxis, BarChart, Bar, Tooltip } from "recharts";

export default function Company() {
  const [stats, setStats] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (!user.profileId) return;
    fetch(`/api/company/analytics?companyId=${user.profileId}`)
      .then(r => r.json())
      .then(data => { if (data.success) setStats(data.data); });
  }, []);

  const bookingData = stats?.peakTimes?.map((p) => ({ time: p.time, value: p.bookingsCount })) || [];
  const trendData = stats?.bookingEvolution?.map((b) => ({ value: b.count })) || [];

  return (
    <div className="min-h-screen bg-[#EEF3FA]">
      <CompanySidebar />
      <main className="mr-0 lg:mr-64 md:p-6 space-y-6 transition-all duration-300">
        <CompanyHeader/>
        
        <div className="text-right">
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">التقارير والإحصائيات</h1>
          <p className="text-sm text-[#6B86A3] mb-16">نظرة عامة على أداء الشركة</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "عدد الرحلات", value: stats?.tripsCount || 0 },
            { title: "عدد الركاب", value: stats?.passengersCount || 0 },
            { title: "نسبة الإشغال", value: `%${stats?.occupancyRate || 0}` },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex justify-between items-center text-[#86AFCF] text-xs font-medium">
                <Bus size={18} /><span>{item.title}</span>
              </div>
              <h3 className="text-center text-3xl font-semibold text-[#003B78] mt-4">{item.value}</h3>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 h-[320px] shadow-sm flex flex-col justify-between">
            <h3 className="text-right text-sm font-semibold text-[#003B78] mb-2">أوقات ذروة الحجز</h3>
            <ResponsiveContainer width="100%" height="85%">
              <BarChart data={bookingData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#003B78" stopOpacity={1} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: "#6B86A3", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6B86A3", fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: "rgba(0, 59, 120, 0.05)" }}
                  contentStyle={{ backgroundColor: "#003B78", borderRadius: "12px", color: "#fff", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)" }}
                  itemStyle={{ color: "#fff" }}
                  labelStyle={{ color: "#93C5FD", fontWeight: "bold" }}
                />
                <Bar dataKey="value" name="الحجوزات" fill="url(#barGradient)" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm min-h-[320px] flex flex-col justify-between">
  <h3 className="text-right text-sm font-semibold text-[#86AFCF] mb-4">
    الخطوط الأكثر طلباً
  </h3>

  <div className="flex-1 flex items-end justify-between gap-3 pt-6 pb-2 px-2">
    {(stats?.topRoutes?.length
      ? stats.topRoutes
      : [
          { name: "دمشق - حلب", bookingsCount: 95 },
          { name: "حمص - دمشق", bookingsCount: 85 },
          { name: "حماة - دمشق", bookingsCount: 70 },
          { name: "طرطوس - حمص", bookingsCount: 50 },
          { name: "اللاذقية - حلب", bookingsCount: 30 },
        ]
    ).map((r, i) => {
      const val = r.bookingsCount || r.tripCount || 0;
      return (
        <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group">
          <span className="text-[11px] font-semibold text-[#6B86A3] mb-1.5 opacity-80 group-hover:opacity-100 transition">
            {val}
          </span>

          <div className="w-full max-w-[28px] h-[160px] bg-[#EDF2FB] rounded-t-xl overflow-hidden flex items-end p-0.5">
            <div
              className="w-full bg-gradient-to-t from-[#003B78] to-[#3B82F6] rounded-t-lg transition-all duration-700 ease-out"
              style={{ height: `${Math.min(100, val)}%` }}
            />
          </div>

          <span className="text-[10px] font-medium text-[#003B78] mt-2 text-center w-full truncate" title={r.name}>
            {r.name}
          </span>
        </div>
      );
    })}
  </div>
</div>
        </div>

        <div className="bg-white rounded-2xl p-5 h-[380px] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <div className="text-right">
              <span className="text-xs text-[#6B86A3]">إجمالي الحجوزات</span>
              <h3 className="text-2xl font-bold text-[#003B78]">{stats?.passengersCount || 0}</h3>
            </div>
            <span className="text-sm font-semibold text-[#003B78]">تطور الحجوزات</span>
          </div>
          <ResponsiveContainer width="100%" height="82%">
            <AreaChart data={trendData.length > 0 ? trendData : [{ value: 0 }]} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#003B78" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#003B78" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis axisLine={false} tickLine={false} tick={{ fill: "#6B86A3", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#6B86A3", fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#003B78", borderRadius: "12px", color: "#fff", border: "none", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)" }}
                itemStyle={{ color: "#fff" }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                name="الركاب"
                stroke="#003B78" 
                strokeWidth={3}
                fill="url(#trendGradient)" 
                activeDot={{ r: 6, fill: "#3B82F6", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </main>
    </div>
  );
}