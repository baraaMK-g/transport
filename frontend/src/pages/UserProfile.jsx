import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  CircleUserRound,
  Phone,
  Mail,
  LockKeyhole,
  MapPin,
  Eye,
  EyeOff,
  LogOut,
  Trash2,
  KeyRound,
  Save,
} from "lucide-react";
import UserNavbar from "@/components/UserNavbar";

function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    id: null,
    fullName: "",
    email: "",
    phone: "",
    city: "حمص",
    role: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  // حالات نافذة تغيير كلمة المرور
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      navigate("/login");
      return;
    }
    const parsed = JSON.parse(stored);
    setUser((prev) => ({ ...prev, ...parsed }));

    fetch(`/api/passenger/profile?userId=${parsed.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          setUser((prev) => ({ ...prev, ...data.data }));
        }
      })
      .catch(() => setUser(parsed))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  // دالة حفظ البيانات الشخصية (تعديل الكل)
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: "", text: "" });

    try {
      const res = await fetch("/api/passenger/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          city: user.city,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setProfileMsg({ type: "success", text: "تم حفظ التغييرات بنجاح" });
        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem(
          "user",
          JSON.stringify({ ...currentUser, ...user })
        );
      } else {
        setProfileMsg({
          type: "error",
          text: data.error || "حدث خطأ أثناء حفظ البيانات",
        });
      }
    } catch {
      setProfileMsg({ type: "error", text: "فشل الاتصال بالسيرفر" });
    } finally {
      setSaving(false);
    }
  };

  // دالة تحديث كلمة المرور
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (!newPassword || !confirmPassword) {
      setPasswordMsg({ type: "error", text: "يرجى إدخال كلمة المرور وتأكيدها" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: "error", text: "كلمتا المرور غير متطابقتين" });
      return;
    }

    setUpdateLoading(true);

    try {
      const res = await fetch("/api/passenger/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          password: newPassword,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setPasswordMsg({ type: "success", text: "تم تغيير كلمة المرور بنجاح" });
        setTimeout(() => {
          setShowPasswordModal(false);
          setNewPassword("");
          setConfirmPassword("");
          setPasswordMsg({ type: "", text: "" });
        }, 1500);
      } else {
        setPasswordMsg({
          type: "error",
          text: data.error || "حدث خطأ أثناء التحديث",
        });
      }
    } catch {
      setPasswordMsg({ type: "error", text: "فشل الاتصال بالسيرفر" });
    } finally {
      setUpdateLoading(false);
    }
  };

  // دالة حذف الحساب
  const handleDeleteAccount = async () => {
    if (window.confirm("هل أنت تأكد من رغبتك في حذف الحساب نهائياً؟")) {
      try {
        const res = await fetch("/api/passenger/profile", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id }),
        });
        const data = await res.json();
        if (data.success) {
          localStorage.removeItem("user");
          navigate("/");
        } else {
          alert(data.error);
        }
      } catch {
        alert("حدث خطأ أثناء حذف الحساب");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading)
    return (
      <div className="min-h-screen bg-[#EEF3FF] flex items-center justify-center text-[#003C71] font-bold text-lg">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#003C71] border-t-transparent rounded-full animate-spin"></div>
          <span>جاري التحميل...</span>
        </div>
      </div>
    );

  return (
    <>
      <UserNavbar />
      <div
        dir="rtl"
        className="min-h-screen bg-[#EEF3FF] flex flex-col items-center pt-24 sm:pt-32 px-4 sm:px-8 pb-12 font-[Cairo]"
      >
        <div className="w-full max-w-5xl mb-6 sm:mb-8 text-right">
          <h1 className="text-2xl font-semibold text-[#003B78] mb-1">
            مرحباً {user.fullName || "بك"} !
          </h1>
          <p className="text-sm text-[#6B86A3] mb-2">
            يمكنك تعديل معلوماتك الشخصية وحفظها مباشرةً
          </p>
        </div>

        {profileMsg.text && (
          <div
            className={`w-full max-w-5xl mb-4 p-3.5 rounded-2xl text-center text-sm font-bold ${
              profileMsg.type === "success"
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-red-100 text-red-700 border border-red-200"
            }`}
          >
            {profileMsg.text}
          </div>
        )}

        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-sm sm:shadow-md p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 flex flex-col gap-5 order-2 lg:order-1"
          >
            <div className="flex items-center gap-3 border-b border-gray-200 pb-2 focus-within:border-[#003C71] transition">
              <CircleUserRound className="text-[#003C71] w-5 h-5 shrink-0" />
              <div className="w-full">
                <label className="block text-xs text-gray-400 mb-0.5 font-semibold">
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={user.fullName || ""}
                  onChange={handleChange}
                  className="bg-transparent w-full outline-none text-base sm:text-lg font-medium text-[#003C71]"
                  placeholder="أدخل الاسم الكامل"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 border-b border-gray-200 pb-2 focus-within:border-[#003C71] transition">
              <Mail className="text-[#003C71] w-5 h-5 shrink-0" />
              <div className="w-full">
                <label className="block text-xs text-gray-400 mb-0.5 font-semibold">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  name="email"
                  value={user.email || ""}
                  onChange={handleChange}
                  className="bg-transparent w-full outline-none text-base sm:text-lg font-medium text-[#003C71]"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 border-b border-gray-200 pb-2 focus-within:border-[#003C71] transition">
              <Phone className="text-[#003C71] w-5 h-5 shrink-0" />
              <div className="w-full">
                <label className="block text-xs text-gray-400 mb-0.5 font-semibold">
                  رقم الهاتف
                </label>
                <input
                  type="text"
                  name="phone"
                  value={user.phone || ""}
                  onChange={handleChange}
                  className="bg-transparent w-full outline-none text-base sm:text-lg font-medium text-[#003C71]"
                  placeholder="09xxxxxxxx"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 border-b border-gray-200 pb-2 focus-within:border-[#003C71] transition">
              <MapPin className="text-[#003C71] w-5 h-5 shrink-0" />
              <div className="w-full">
                <label className="block text-xs text-gray-400 mb-0.5 font-semibold">
                  المدينة
                </label>
                <input
                  type="text"
                  name="city"
                  value={user.city || "حمص"}
                  onChange={handleChange}
                  className="bg-transparent w-full outline-none text-base sm:text-lg font-medium text-[#003C71]"
                  placeholder="أدخل مدينتك"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 border-b border-gray-200 pb-2">
              <LockKeyhole className="text-[#003C71] w-5 h-5 shrink-0" />
              <div className="w-full">
                <label className="block text-xs text-gray-400 mb-0.5 font-semibold">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  value="••••••••"
                  readOnly
                  className="bg-transparent w-full outline-none text-base sm:text-lg font-medium text-[#003C71]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPasswordModal(true)}
              className="flex items-center gap-2 text-right text-sm sm:text-base font-semibold text-[#003C71] hover:text-orange-500 transition cursor-pointer self-start mt-1"
            >
              <KeyRound size={16} />
              تعديل كلمة المرور
            </button>

            <div className="flex flex-col sm:flex-row items-center gap-3 mt-4">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:flex-1 bg-[#003C71] hover:bg-[#002B52] text-white py-3 rounded-2xl text-base sm:text-lg font-bold transition duration-200 shadow-sm active:scale-98 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full sm:w-auto px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl text-base font-bold transition active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <LogOut size={18} />
                خروج
              </button>

              <button
                type="button"
                onClick={handleDeleteAccount}
                className="w-full sm:w-auto px-4 py-3 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-2xl text-sm font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 border border-red-200 sm:border-none"
              >
                <Trash2 size={16} />
                حذف الحساب
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <div className="relative group">
              <img
                src="/src/assets/pro.jpg"
                alt="profile"
                className="rounded-3xl shadow-md w-56 h-56 sm:w-80 sm:h-80 lg:w-[360px] lg:h-[360px] object-cover border-4 border-[#EEF3FF]"
              />
            </div>
          </div>
        </div>
      </div>

      {showPasswordModal && (
        <div
          dir="rtl"
          className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl sm:text-2xl font-bold text-[#003C71] mb-6 text-center">
              تغيير كلمة المرور
            </h2>

            {passwordMsg.text && (
              <div
                className={`p-3 rounded-xl mb-4 text-center text-xs sm:text-sm font-semibold ${
                  passwordMsg.type === "success"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {passwordMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="flex flex-col gap-4">
              <div className="relative">
                <input
                  type={showPasswordText ? "text" : "password"}
                  placeholder="كلمة المرور الجديدة"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#003C71] text-right text-sm sm:text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordText(!showPasswordText)}
                  className="absolute left-3 top-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPasswordText ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <input
                type={showPasswordText ? "text" : "password"}
                placeholder="تأكيد كلمة المرور الجديدة"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:border-[#003C71] text-right text-sm sm:text-base"
              />

              <div className="flex gap-3 mt-4">
                <button
                  type="submit"
                  disabled={updateLoading}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-xl transition font-bold text-sm sm:text-base cursor-pointer disabled:opacity-50"
                >
                  {updateLoading ? "جاري الحفظ..." : "حفظ التغييرات"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordMsg({ type: "", text: "" });
                  }}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition font-semibold text-sm sm:text-base cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default UserProfile;