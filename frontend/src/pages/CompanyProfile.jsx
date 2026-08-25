"use client"; 

import { useEffect, useState } from "react";
import AdminLayout from "../Layout/CompanyLayout";
import CompanyHeader from "@/components/CompanyHeader";
import { User, Phone, Mail, KeyRound, FileText } from "lucide-react"; 

export default function CompanyProfile() {
  const [profile, setProfile] = useState(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}"); 

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    commercialRecord: "",
    password: "",
    operatingStatus: true,
  }); 

  const [initialForm, setInitialForm] = useState(null);
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [msg, setMsg] = useState(""); 

  useEffect(() => {
    if (!user.id) return;
    fetch(`/api/company/profile?userId=${user.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          const u = data.data;
          setProfile(u);
          const initialData = {
            fullName: u.fullName || "",
            phone: u.phone || "",
            email: u.email || "",
            commercialRecord: u.companyProfile?.commercialRecord || "",
            password: "",
            operatingStatus: u.companyProfile?.operatingStatus ?? true,
          };
          setForm(initialData);
          setInitialForm(initialData);
        }
      });
  }, [user.id]); 

  const handleSave = async () => {
    setMsg("");
    try {
      const res = await fetch("/api/company/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          ...form,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMsg(data.message || "تم الحفظ بنجاح");
        
        // تحديث البيانات الأولية بعد الحفظ
        const updatedData = {
          ...form,
          password: "", // إعادة تفريغ حقل كلمة المرور بعد الحفظ
        };
        setForm(updatedData);
        setInitialForm(updatedData);
        setShowPasswordInput(false);

        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        const updatedUser = { ...currentUser, fullName: form.fullName };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        window.dispatchEvent(new Event("userUpdated"));

      } else {
        setMsg(data.error || "حدث خطأ أثناء الحفظ");
      }
    } catch {
      setMsg("فشل الاتصال بالخادم");
    }
  }; 

  const handleCancel = () => {
    if (initialForm) {
      setForm(initialForm);
    }
    setShowPasswordInput(false);
    setMsg("");
  }; 

  if (!profile)
    return (
      <AdminLayout>
        <CompanyHeader />
        <p className="text-center text-[#003B78] pt-20">جاري التحميل...</p>
      </AdminLayout>
    ); 

  return (
    <AdminLayout>
    <CompanyHeader /> 
      <div className="space-y-6 px-6 py-6 dir-rtl" dir="rtl">
        

        <p className="text-[#003B78] font-medium text-base text-right">
          تاريخ الانضمام : {profile.createdAt?.split("T")[0] || "غير محدد"}
        </p> 

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start text-right">
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#003B78]">معلومات الشركة</h1> 

            <div className="space-y-5 text-sm">
              <div className="flex items-center gap-3 pb-2">
                <User size={20} className="text-[#6B86A3] shrink-0" />
                <div className="flex-1 text-right">
                  <p className="text-gray-400 text-xs mb-1">اسم الشركة</p>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="text-[#35597B] font-medium bg-transparent outline-none w-full border-b border-dashed border-gray-300 focus:border-[#003B78] transition"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pb-2">
                <Phone size={20} className="text-[#6B86A3] shrink-0" />
                <div className="flex-1 text-right">
                  <p className="text-gray-400 text-xs mb-1">رقم الهاتف</p>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="text-[#35597B] font-medium bg-transparent outline-none w-full border-b border-dashed border-gray-300 focus:border-[#003B78] transition"
                  />
                </div>
              </div> 

              <div className="flex items-center gap-3 pb-2">
                <Mail size={20} className="text-[#6B86A3] shrink-0" />
                <div className="flex-1 text-right">
                  <p className="text-gray-400 text-xs mb-1">البريد الإلكتروني</p>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="text-[#35597B] font-medium bg-transparent outline-none w-full border-b border-dashed border-gray-300 focus:border-[#003B78] transition"
                  />
                </div>
              </div> 

              <div className="flex items-center gap-3 pb-2">
                <FileText size={20} className="text-[#6B86A3] shrink-0" />
                <div className="flex-1 text-right">
                  <p className="text-gray-400 text-xs mb-1">السجل التجاري</p>
                  <input
                    type="text"
                    value={form.commercialRecord}
                    onChange={(e) => setForm({ ...form, commercialRecord: e.target.value })}
                    className="text-[#35597B] font-medium bg-transparent outline-none w-full border-b border-dashed border-gray-300 focus:border-[#003B78] transition"
                  />
                </div>
              </div> 

              <div className="flex items-center gap-3  pb-2">
                <KeyRound size={20} className="text-[#6B86A3] shrink-0" />
                <div className="flex-1 text-right">
                  <p className="text-gray-400 text-xs mb-1">كلمة المرور</p>
                  {showPasswordInput ? (
                    <input
                      type="password"
                      placeholder="أدخل كلمة المرور الجديدة"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="text-[#35597B] font-medium bg-transparent outline-none w-full border-b border-[#003B78]"
                    />
                  ) : (
                    <p className="text-[#35597B]">••••••••</p>
                  )}
                </div>
              </div> 

              <div className="text-right pt-1">
                <button
                  type="button"
                  onClick={() => setShowPasswordInput(!showPasswordInput)}
                  className="text-xs text-[#35597B] border-b border-[#35597B] hover:text-[#003B78] transition"
                >
                  {showPasswordInput ? "إلغاء تغيير كلمة المرور" : "تعديل كلمة المرور"}
                </button>
              </div>
            </div>
          </div> 

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#003B78]">حالة الشركة التشغيلية</h2>
            <div className="space-y-3 text-[#35597B] text-sm pr-1">
              <label className="flex items-center gap-2 cursor-pointer w-fit">
                <input
                  type="radio"
                  name="operatingStatus"
                  checked={form.operatingStatus === true}
                  onChange={() => setForm({ ...form, operatingStatus: true })}
                />
                <span>نشطة</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer w-fit">
                <input
                  type="radio"
                  name="operatingStatus"
                  checked={form.operatingStatus === false}
                  onChange={() => setForm({ ...form, operatingStatus: false })}
                />
                <span>متوقفة</span>
              </label>
            </div>
          </div>
        </div> 

        {msg && <p className="text-center text-sm text-green-600 pt-2">{msg}</p>} 

        <div className="flex justify-center gap-4 pt-8">
          <button
            type="button"
            onClick={handleCancel}
            className="w-36 h-10 border border-[#90A3B7] rounded-xl text-[#35597B] text-sm hover:bg-gray-50 transition"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="w-48 h-10 bg-[#003B78] text-white rounded-xl text-sm hover:bg-[#002f61] transition"
          >
            حفظ
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}