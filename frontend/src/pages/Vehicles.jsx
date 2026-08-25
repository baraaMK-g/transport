import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { Search, Plus, Building2, Clock3, Bus, Wrench, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Vehicles() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (user.profileId) {
      fetch(`/api/company/vehicles?companyId=${user.profileId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success) setVehicles(data.data || []);
        });
    }
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/company/vehicles?id=${deleteTarget.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    alert(data.message || data.error);
    if (data.success) {
      setVehicles(vehicles.filter((v) => v.id !== deleteTarget.id));
      setShowDeleteModal(false);
      setDeleteTarget(null);
    }
  };

  // فلترة البحث الفوري
  const filteredVehicles = vehicles.filter((v) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (v.vehicleNumber || v.id)?.toString().toLowerCase().includes(q) ||
      v.driverPhone?.toLowerCase().includes(q) ||
      v.type?.toLowerCase().includes(q)
    );
  });

  // دوال تنسيق حالة المركبة والـ Badges
  const getStatusBadge = (status) => {
    switch (status) {
      case "READY":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none px-3 text-xs">جاهزة</Badge>;
      case "BUSY":
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-3 text-xs">مشغولة</Badge>;
      case "MAINTENANCE":
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none px-3 text-xs">صيانة</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none px-3 text-xs">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 text-sm dir-rtl text-right px-2 sm:px-4 md:px-0">
        <CompanyHeader />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#003B78] mb-1">إدارة المركبات</h1>
            <p className="text-sm text-[#6B86A3] mb-16">تعرف حالة المركبات الخاصة بالشركة</p>
          </div>
          <button
            onClick={() => navigate("/add-vehicle")}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#003B78] mt-16 text-white px-5 py-2.5 rounded-2xl hover:bg-[#002e5e] transition text-sm font-medium shadow-sm"
          >
            <Plus size={18} /> إضافة مركبة
          </button>
        </div>


        <Card className="h-11 flex items-center px-4 justify-between rounded-2xl border-none shadow-sm bg-white">
          <div className="flex items-center gap-2 flex-1">
            <Search size={17} className="text-gray-400 shrink-0" />
            <input
              type="text"
              placeholder="ابحث برقم المركبة، الهاتف، أو النوع..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-700 placeholder-gray-400"
            />
          </div>
        </Card>


        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "إجمالي المركبات", value: vehicles.length, icon: <Building2 size={20} className="text-[#86AFCF]" /> },
            { label: "المركبات المشغولة", value: vehicles.filter((v) => v.status === "BUSY").length, icon: <Bus size={20} className="text-[#86AFCF]" /> },
            { label: "المركبات الجاهزة", value: vehicles.filter((v) => v.status === "READY").length, icon: <Clock3 size={20} className="text-[#86AFCF]" /> },
            { label: "قيد الصيانة", value: vehicles.filter((v) => v.status === "MAINTENANCE").length, icon: <Wrench size={20} className="text-[#86AFCF]" /> },
          ].map((item, i) => (
            <Card key={i} className="p-4 sm:p-5 rounded-3xl border-none shadow-sm bg-white flex flex-col justify-between">
              <div className="flex justify-between items-center mb-2 sm:mb-3">
                {item.icon}
                <span className="text-[11px] sm:text-xs font-semibold text-[#86AFCF]">{item.label}</span>
              </div>
              <h3 className="text-center text-2xl sm:text-3xl font-bold text-[#003B78]">{item.value}</h3>
            </Card>
          ))}
        </div>


        <Card className="p-4 sm:p-5 rounded-3xl border-none shadow-sm bg-white overflow-hidden">
          <h2 className="text-lg sm:text-xl font-bold text-[#003B78] mb-4 sm:mb-5 text-right">جدول المركبات</h2>


          <div className="block md:hidden space-y-3">
            {filteredVehicles.length > 0 ? (
              filteredVehicles.map((vehicle, index) => (
                <div key={vehicle.id || index} className="p-4 rounded-2xl bg-gray-50 border border-gray-100 flex flex-col gap-3">
                  <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                    <span className="font-bold text-[#003B78]">رقم المركبة: {vehicle.vehicleNumber || vehicle.id}</span>
                    {getStatusBadge(vehicle.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div><span className="font-semibold text-gray-800">السعة:</span> {vehicle.capacity || "---"}</div>
                    <div><span className="font-semibold text-gray-800">النوع:</span> {vehicle.type || "---"}</div>
                    <div className="col-span-2"><span className="font-semibold text-gray-800">الهاتف:</span> {vehicle.driverPhone || "---"}</div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2 border-t border-gray-200">
                    <button
                      onClick={() => navigate("/edit-vehicle", { state: { vehicle } })}
                      className="p-1.5 bg-white border border-blue-100 rounded-lg text-[#35597B] flex items-center gap-1 text-xs"
                    >
                      <Pencil size={14} /> تعديل
                    </button>
                    <button
                      onClick={() => {
                        setDeleteTarget(vehicle);
                        setShowDeleteModal(true);
                      }}
                      className="p-1.5 bg-white border border-red-100 rounded-lg text-red-500 flex items-center gap-1 text-xs"
                    >
                      <Trash2 size={14} /> حذف
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400 text-xs">لا توجد نتائج مطابقة للبحث</div>
            )}
          </div>


          <div className="hidden md:block overflow-x-auto">
            <div className="min-w-[700px]">

              <div className="grid grid-cols-6 px-3 py-3 text-[#003B78] font-bold text-xs border-b border-gray-100">
                <div className="text-right">رقم المركبة</div>
                <div className="text-center">سعة المقاعد</div>
                <div className="text-center">رقم السائق</div>
                <div className="text-center">النوع</div>
                <div className="text-center">حالة المركبة</div>
                <div className="text-center">الإجراءات</div>
              </div>


              {filteredVehicles.length > 0 ? (
                filteredVehicles.map((vehicle, index) => (
                  <div
                    key={vehicle.id || index}
                    className="grid grid-cols-6 px-3 py-4 text-gray-600 text-xs border-b border-gray-50 items-center hover:bg-gray-50 transition-colors"
                  >
                    <div className="text-right font-medium text-gray-800">
                      {vehicle.vehicleNumber || vehicle.id}
                    </div>
                    <div className="text-center">{vehicle.capacity || "---"}</div>
                    <div className="text-center">{vehicle.driverPhone || "---"}</div>
                    <div className="text-center">{vehicle.type || "---"}</div>
                    <div className="text-center">{getStatusBadge(vehicle.status)}</div>
                    <div className="flex justify-center items-center gap-3">
                      <button
                        onClick={() => navigate("/edit-vehicle", { state: { vehicle } })}
                        className="p-1 hover:bg-blue-50 rounded-lg text-[#35597B] transition-colors"
                        title="تعديل"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setDeleteTarget(vehicle);
                          setShowDeleteModal(true);
                        }}
                        className="p-1 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 text-xs">لا توجد نتائج مطابقة للبحث</div>
              )}
            </div>
          </div>
        </Card>


        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl w-full max-w-[320px] p-6 text-center shadow-xl border-none animate-in fade-in zoom-in duration-200">
              <h2 className="text-base font-bold text-[#003B78] mb-6">هل تريد حذف المركبة؟</h2>
              <div className="flex justify-center gap-3">
                <button
                  onClick={confirmDelete}
                  className="w-24 h-9 rounded-full border border-red-300 text-red-500 hover:bg-red-50 transition text-xs font-semibold"
                >
                  نعم
                </button>
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteTarget(null);
                  }}
                  className="w-24 h-9 rounded-full border border-gray-300 text-[#35597B] hover:bg-gray-100 transition text-xs font-semibold"
                >
                  لا
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}