"use client";

import { useEffect, useState } from "react";
import MainLayout from "../Layout/MainLayout";
import AdminHeader from "@/components/AdminHeader";
import { User, Phone, Mail, KeyRound } from "lucide-react";

export default function AdminProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
  });

  const [initialForm, setInitialForm] = useState(null);
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setErrorMsg("لم يتم العثور على بيانات الجلسة، يرجى إعادة تسجيل الدخول");
        setLoading(false);
        return;
      }

      const parsedUser = JSON.parse(storedUser);
      const userId = parsedUser?.id || parsedUser?.userId;

      if (!userId) {
        setErrorMsg("معرف المستخدم غير متوفر في الجلسة المحفوظة");
        setLoading(false);
        return;
      }

      fetch(`/api/Admin/profile?userId=${userId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.data) {
            const u = data.data;
            setProfile(u);
            const initialData = {
              fullName: u.fullName || "",
              phone: u.phone || "",
              email: u.email || "",
              password: "",
            };
            setForm(initialData);
            setInitialForm(initialData);
          } else {
            setErrorMsg(data.error || "فشل جلب بيانات الحساب من السيرفر");
          }
        })
        .catch((err) => {
          console.error("Fetch Error:", err);
          setErrorMsg("حدث خطأ أثناء الاتصال بالخادم");
        })
        .finally(() => setLoading(false));

    } catch (e) {
      console.error(e);
      setErrorMsg("حدث خطأ أثناء قراءة بيانات التسجيل");
      setLoading(false);
    }
  }, []);

  const handleSave = async () => {
    setMsg("");
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      
      const res = await fetch("/api/Admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: storedUser.id,
          ...form,
        }),
      });
      
      const data = await res.json();
      if (data.success) {
        setMsg(data.message || "تم الحفظ بنجاح");
        
        if (form.fullName) {
          const updatedUser = { ...storedUser, fullName: form.fullName };
          localStorage.setItem("user", JSON.stringify(updatedUser));
          
          window.dispatchEvent(new Event("userUpdated"));
        }

        const updatedData = {
          ...form,
          password: "",
        };
        setForm(updatedData);
        setInitialForm(updatedData);
        setShowPasswordInput(false);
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

  if (loading) {
    return (
      <MainLayout>
        <AdminHeader />
        <div className="flex justify-center items-center h-64">
          <p className="text-[#003B78] font-semibold text-lg">جاري التحميل...</p>
        </div>
      </MainLayout>
    );
  }

  if (errorMsg) {
    return (
      <MainLayout>
        <AdminHeader />
        <div className="flex flex-col justify-center items-center h-64 gap-4">
          <p className="text-red-600 font-semibold">{errorMsg}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-[#003B78] text-white text-xs rounded-lg cursor-pointer"
          >
            إعادة المحاولة
          </button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 px-6 py-6 dir-rtl text-right" dir="rtl">
        <AdminHeader />

        <p className="text-[#003B78] font-bold text-base text-right ">
          تاريخ الانضمام : {profile?.createdAt?.split("T")[0] || "غير محدد"}
        </p>

        <div className="max-w-xl mx-auto space-y-6 text-right">
          <h1 className="text-2xl font-bold text-[#003B78]">المعلومات الشخصية</h1>

          <div className="space-y-5 text-sm">
            <div className="flex items-center gap-3 pb-2">
              <User size={20} className="text-[#6B86A3] shrink-0" />
              <div className="flex-1 text-right">
                <p className="text-gray-400 text-xs mb-1">الاسم الكامل</p>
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
                className="text-xs text-[#35597B] border-b border-[#35597B] hover:text-[#003B78] transition cursor-pointer"
              >
                {showPasswordInput ? "إلغاء تغيير كلمة المرور" : "تعديل كلمة المرور"}
              </button>
            </div>
          </div>
        </div>

        {msg && <p className="text-center text-sm text-green-600 pt-2">{msg}</p>}

        <div className="flex justify-center gap-4 pt-8">
          <button
            type="button"
            onClick={handleCancel}
            className="w-36 h-10 border border-[#90A3B7] rounded-xl text-[#35597B] text-sm hover:bg-gray-50 transition cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="w-48 h-10 bg-[#003B78] text-white rounded-xl text-sm hover:bg-[#002f61] transition cursor-pointer"
          >
            حفظ
          </button>
        </div>
      </div>
    </MainLayout>
  );
}