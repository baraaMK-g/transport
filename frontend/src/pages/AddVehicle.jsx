import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { ChevronRight, ChevronDown } from "lucide-react";

export default function AddVehicle() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [form, setForm] = useState({ vehicleNumber: "", driverName: "", driverPhone: "", type: "VIP بولمان" });
  const [msg, setMsg] = useState("");

  const handleSubmit = async () => {
    if (!form.vehicleNumber || !form.driverName || !form.driverPhone) {
      setMsg("يرجى ملء جميع الحقول"); return;
    }
    const res = await fetch("/api/company/vehicles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, companyId: user.profileId, vehicleNumber: Number(form.vehicleNumber) }),
    });
    const data = await res.json();
    setMsg(data.message || data.error);
    if (data.success) setTimeout(() => navigate("/Vehicles"), 1000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6 text-sm dir-rtl text-right px-2 sm:px-4 md:px-0">
        <CompanyHeader />

        <div className="flex items-center gap-3">
          <ChevronRight 
            size={22} 
            className="text-[#003B78] cursor-pointer hover:opacity-80 transition" 
            onClick={() => navigate("/Vehicles")} 
          />
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">إضافة مركبة جديدة</h1>
        </div>

        <div className="max-w-xl mx-auto space-y-6 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
          
          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">رقم المركبة</label>
            <input 
              type="text" 
              value={form.vehicleNumber} 
              onChange={e => setForm({...form, vehicleNumber: e.target.value})} 
              className="w-full border-b border-gray-300 bg-transparent outline-none py-2 mt-1 text-right text-[#003B78] focus:border-[#003B78] text-sm transition" 
            />
          </div>

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">اسم السائق</label>
            <input 
              type="text" 
              value={form.driverName} 
              onChange={e => setForm({...form, driverName: e.target.value})} 
              className="w-full border-b border-gray-300 bg-transparent outline-none py-2 mt-1 text-right text-[#003B78] focus:border-[#003B78] text-sm transition" 
            />
          </div>

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">رقم السائق</label>
            <input 
              type="text" 
              value={form.driverPhone} 
              onChange={e => setForm({...form, driverPhone: e.target.value})} 
              className="w-full border-b border-gray-300 bg-transparent outline-none py-2 mt-1 text-right text-[#003B78] focus:border-[#003B78] text-sm transition" 
            />
          </div>

          <div className="text-right">
            <label className="font-semibold text-[#003B78] text-sm">نوع المركبة</label>
            <div className="relative mt-1">
              <ChevronDown size={18} className="absolute left-0 top-3 text-gray-400 pointer-events-none" />
              <select 
                value={form.type} 
                onChange={e => setForm({...form, type: e.target.value})} 
                className="w-full border-b border-gray-300 bg-transparent outline-none py-2 text-right appearance-none text-[#003B78] text-sm cursor-pointer"
              >
                <option>VIP بولمان</option>
                <option>باص عادي</option>
                <option>ميكروباص</option>
              </select>
            </div>
          </div>

          <div className="text-right text-base sm:text-lg font-medium text-[#35597B] pt-2">
            سعة المقاعد: <span className="font-bold">{form.type === "VIP بولمان" ? 45 : form.type === "باص عادي" ? 30 : 14}</span> مقعد
          </div>

          {msg && (
            <p className={`text-center text-sm font-medium ${msg.includes("نجاح") ? "text-green-600" : "text-red-500"}`}>
              {msg}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-center items-center gap-3 sm:gap-4 pt-6">
            <button 
              type="button"
              onClick={() => navigate("/Vehicles")} 
              className="w-full sm:w-1/3 h-12 border border-red-300 rounded-2xl text-red-500 hover:bg-red-50 transition text-sm font-medium"
            >
              إلغاء
            </button>
            <button 
              type="button"
              onClick={handleSubmit} 
              className="w-full sm:w-2/3 h-12 bg-[#003B78] text-white rounded-2xl hover:bg-[#002d5c] transition text-sm font-medium shadow-sm"
            >
              إضافة
            </button>
          </div>

        </div>
      </div>
    </AdminLayout>
  );
}