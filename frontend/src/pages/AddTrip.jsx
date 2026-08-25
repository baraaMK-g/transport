import { useState, useEffect } from "react";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { Calendar, Clock3, ChevronDown, ArrowLeft, Bus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AddTrip() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [provinces, setProvinces] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({
    originId: "",
    destinationId: "",
    departureDate: "",
    departureTime: "",
    price: "",
    tripNumber: "",
    vehicleId: ""
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/Admin/settings")
      .then(r => r.json())
      .then(data => {
        if (data.success) setProvinces(data.data.provinces || []);
      });

    if (user.profileId) {
      fetch(`/api/company/vehicles?companyId=${user.profileId}`)
        .then(r => r.json())
        .then(data => {
          if (data.success) setVehicles(data.data || []);
        });
    }
  }, [user.profileId]);

  const handleSubmit = async () => {
    if (!form.originId || !form.destinationId || !form.departureDate || !form.departureTime || !form.price || !form.tripNumber) {
      setMsg("يرجى ملء جميع الحقول");
      return;
    }

    const res = await fetch("/api/company/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        companyId: user.profileId,
        vehicleId: form.vehicleId ? Number(form.vehicleId) : null,
        originId: Number(form.originId),
        destinationId: Number(form.destinationId)
      }),
    });

    const data = await res.json();
    setMsg(data.message || data.error);
    if (data.success) setTimeout(() => navigate("/TripsManagement"), 1000);
  };

  return (
    <AdminLayout>
      <div className="space-y-8 px-6 py-6">
        <CompanyHeader />
      
        <div className="flex items-center gap-3">
          <ArrowLeft size={26} onClick={() => navigate(-1)} className="text-[#003B78] cursor-pointer hover:opacity-70 transition" />
          <h1 className="text-2xl font-semibold text-[#003B78]">إضافة رحلة جديدة</h1>
        </div>

        <div className="max-w-2xl ml-auto space-y-8">
        
          <div className="text-right">
            <label className="text-base text-[#003B78] font-medium">رقم الرحلة</label>
            <input
              value={form.tripNumber}
              onChange={e => setForm({...form, tripNumber: e.target.value})}
              className="w-full border-b border-gray-200 bg-transparent outline-none text-lg text-[#35597B] text-right"
            />
          </div>

          <div className="grid grid-cols-3 gap-4 items-center">
            <div className="relative border-b border-gray-200 pb-1">
              <ChevronDown size={18} className="absolute left-0 top-2 text-[#6B86A3]" />
              <select
                value={form.destinationId}
                onChange={e => setForm({...form, destinationId: e.target.value})}
                className="w-full text-right bg-transparent outline-none text-lg text-[#35597B] appearance-none"
              >
                <option value="">إلى</option>
                {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            <div className="flex justify-center">
              <button className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center">
                <ArrowLeft size={18} />
              </button>
            </div>

            <div className="relative border-b border-gray-200 pb-1">
              <ChevronDown size={18} className="absolute left-0 top-2 text-[#6B86A3]" />
              <select
                value={form.originId}
                onChange={e => setForm({...form, originId: e.target.value})}
                className="w-full text-right bg-transparent outline-none text-lg text-[#35597B] appearance-none"
              >
                <option value="">من</option>
                {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>

          <div className="text-right">
            <label className="text-base text-[#003B78] font-medium">السعر (ل.س)</label>
            <input
              value={form.price}
              onChange={e => setForm({...form, price: e.target.value})}
              className="w-full border-b border-gray-200 bg-transparent outline-none text-lg text-[#35597B] text-right"
            />
          </div>

          <div className="text-right">
            <label className="text-base text-[#003B78] font-medium">المركبة</label>
            <div className="relative border-b border-gray-200 pb-1">
              <Bus size={18} className="absolute left-0 top-2 text-[#6B86A3]" />
              <select
                value={form.vehicleId}
                onChange={e => setForm({...form, vehicleId: e.target.value})}
                className="w-full text-right bg-transparent outline-none text-lg text-[#35597B] appearance-none"
              >
                <option value="" disabled hidden>اختر مركبة</option>
                {vehicles.length === 0 ? (
                  <option value="" disabled>لا توجد مركبات مضافة لهذه الشركة</option>
                ) : (
                  vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.type} - رقم: {v.vehicleNumber} ({v.driverName})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div className="border-b border-gray-200 pb-1 flex items-center justify-between">
              <input
                type="time"
                value={form.departureTime}
                onChange={e => setForm({...form, departureTime: e.target.value})}
                className="bg-transparent outline-none text-right text-lg text-[#35597B]"
              />
            </div>

            <div className="border-b border-gray-200 pb-1 flex items-center justify-between">
              <input
                type="date"
                value={form.departureDate}
                onChange={e => setForm({...form, departureDate: e.target.value})}
                className="bg-transparent outline-none text-right text-lg text-[#35597B]"
              />
            </div>
          </div>

          {msg && <p className={`text-center text-sm ${msg.includes("نجاح") ? "text-green-600" : "text-red-500"}`}>{msg}</p>}

          <div className="flex justify-center gap-4 pt-6">
            <button onClick={() => navigate(-1)} className="w-40 h-11 border border-[#8AA1B8] rounded-xl text-[#35597B] text-base">إلغاء</button>
            <button onClick={handleSubmit} className="w-56 h-11 bg-[#003B78] text-white rounded-xl text-base">إضافة</button>
          </div>

        </div>
      </div>
    </AdminLayout>
  );
}