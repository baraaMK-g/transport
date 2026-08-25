import { useState } from "react";
import { User, Mail, Phone, Lock, Eye, EyeOff } from "lucide-react";
import logImg from "../assets/log.png";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState("");
  const [showForgot, setShowForgot] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [forgotForm, setForgotForm] = useState({
    email: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const redirectByRole = (user) => {
    if (user.role === "ADMIN") navigate("/admin");
    else if (user.role === "TRANSPORT_COMPANY") navigate("/company");
    else navigate("/passenger");
  };

  const handleLogin = async () => {
    setMessage("");
    if (!form.email || !form.password) {
      setMessage("يرجى إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }
    try {
      const res = await fetch("/api/visitor/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        redirectByRole(data.user);
      } else {
        setMessage(data.error || "فشل تسجيل الدخول");
      }
    } catch {
      setMessage("فشل الاتصال بالسيرفر");
    }
  };

  const handleRegister = async () => {
    setMessage("");
    try {
      const res = await fetch("/api/visitor/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setMessage("تم إنشاء الحساب بنجاح! جاري التوجيه...");
        setTimeout(() => redirectByRole(data.user), 500);
      } else {
        setMessage(data.error || "فشل إنشاء الحساب");
      }
    } catch {
      setMessage("فشل الاتصال بالسيرفر");
    }
  };

  const handleForgetPassword = async () => {
    setMessage("");
    try {
      const res = await fetch("/api/visitor/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(forgotForm),
      });
      const data = await res.json();
      setMessage(data.message || data.error);
      if (res.ok) {
        setForgotForm({ email: "", newPassword: "", confirmPassword: "" });
        setShowForgot(false);
      }
    } catch {
      setMessage("فشل الاتصال بالسيرفر");
    }
  };

  return (
    <div className="min-h-screen bg-[#E8F0FF] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <style>{`
        input::-ms-reveal,
        input::-ms-clear {
          display: none;
        }
      `}</style>

      <div
        dir="rtl"
        className="w-full max-w-5xl bg-white/70 backdrop-blur-md rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center"
      >
        <div className="w-full">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#003C71] mb-6 text-right">
            {isLogin ? "تسجيل الدخول" : "إنشاء حساب جديد"}
          </h1>

          <div className="bg-[#0F3D63]/10 p-1 rounded-2xl flex w-full mb-6">
            <button
              onClick={() => {
                setIsLogin(false);
                setMessage("");
                setShowForgot(false);
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                !isLogin
                  ? "bg-[#0F3D63] text-white shadow-md"
                  : "text-[#0F3D63] hover:bg-white/50"
              }`}
            >
              إنشاء حساب
            </button>
            <button
              onClick={() => {
                setIsLogin(true);
                setMessage("");
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                isLogin
                  ? "bg-[#0F3D63] text-white shadow-md"
                  : "text-[#0F3D63] hover:bg-white/50"
              }`}
            >
              تسجيل دخول
            </button>
          </div>

          <div className="space-y-4">
            {!showForgot ? (
              <>
                {isLogin ? (
                  <>
                    <Input
                      name="email"
                      icon={<Mail className="w-5 h-5" />}
                      placeholder="البريد الإلكتروني"
                      value={form.email}
                      onChange={handleChange}
                    />
                    <Input
                      name="password"
                      type="password"
                      icon={<Lock className="w-5 h-5" />}
                      placeholder="كلمة المرور"
                      value={form.password}
                      onChange={handleChange}
                    />
                  </>
                ) : (
                  <>
                    <Input
                      name="fullName"
                      icon={<User className="w-5 h-5" />}
                      placeholder="الاسم الثلاثي"
                      value={form.fullName}
                      onChange={handleChange}
                    />
                    <Input
                      name="email"
                      icon={<Mail className="w-5 h-5" />}
                      placeholder="البريد الإلكتروني"
                      value={form.email}
                      onChange={handleChange}
                    />
                    <Input
                      name="phone"
                      icon={<Phone className="w-5 h-5" />}
                      placeholder="رقم الهاتف"
                      value={form.phone}
                      onChange={handleChange}
                    />
                    <Input
                      name="password"
                      type="password"
                      icon={<Lock className="w-5 h-5" />}
                      placeholder="كلمة المرور"
                      value={form.password}
                      onChange={handleChange}
                    />
                    <Input
                      name="confirmPassword"
                      type="password"
                      icon={<Lock className="w-5 h-5" />}
                      placeholder="تأكيد كلمة المرور"
                      value={form.confirmPassword}
                      onChange={handleChange}
                    />
                  </>
                )}

                {isLogin && (
                  <div className="flex items-center justify-between text-xs sm:text-sm text-gray-600 px-1 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-[#003C71] focus:ring-[#003C71]"
                      />
                      تذكرني
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgot(true)}
                      className="text-[#003C71] font-semibold hover:underline"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3 bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-[#003C71] text-sm">
                    استعادة كلمة المرور
                  </h3>
                  <button
                    onClick={() => setShowForgot(false)}
                    className="text-xs text-gray-500 hover:text-gray-800"
                  >
                    إلغاء
                  </button>
                </div>
                <Input
                  name="email"
                  icon={<Mail className="w-5 h-5" />}
                  placeholder="البريد الإلكتروني"
                  value={forgotForm.email}
                  onChange={(e) =>
                    setForgotForm({ ...forgotForm, email: e.target.value })
                  }
                />
                <Input
                  name="newPassword"
                  type="password"
                  icon={<Lock className="w-5 h-5" />}
                  placeholder="كلمة المرور الجديدة"
                  value={forgotForm.newPassword}
                  onChange={(e) =>
                    setForgotForm({
                      ...forgotForm,
                      newPassword: e.target.value,
                    })
                  }
                />
                <Input
                  name="confirmPassword"
                  type="password"
                  icon={<Lock className="w-5 h-5" />}
                  placeholder="تأكيد كلمة المرور"
                  value={forgotForm.confirmPassword}
                  onChange={(e) =>
                    setForgotForm({
                      ...forgotForm,
                      confirmPassword: e.target.value,
                    })
                  }
                />
                <button
                  type="button"
                  onClick={handleForgetPassword}
                  className="w-full bg-[#003C71] hover:bg-[#002b52] text-white font-bold py-2.5 rounded-xl transition duration-200 text-sm shadow-md"
                >
                  تحديث كلمة المرور
                </button>
              </div>
            )}

            {message && (
              <div
                className={`p-3 rounded-xl text-xs sm:text-sm font-medium text-center ${
                  message.includes("نجاح") || message.includes("بنجاح")
                    ? "bg-green-100 text-green-700 border border-green-200"
                    : "bg-red-100 text-red-600 border border-red-200"
                }`}
              >
                {message}
              </div>
            )}

            {!showForgot && (
              <button
                type="button"
                onClick={isLogin ? handleLogin : handleRegister}
                className="w-full bg-[#0F3D63] hover:bg-[#14507f] active:scale-95 text-white font-bold py-3 rounded-xl mt-2 transition duration-200 shadow-lg text-base"
              >
                {isLogin ? "تسجيل الدخول" : "إنشاء الحساب"}
              </button>
            )}
          </div>
        </div>

        <div className="hidden md:block h-full">
          <div className="relative w-full h-[450px] lg:h-[500px] rounded-2xl overflow-hidden shadow-lg">
            <img
              src={logImg}
              alt="login"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#003C71]/40 to-transparent pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Input({ icon, name, placeholder, value, onChange, type = "text" }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = type === "password";

  return (
    <div className="flex items-center bg-white border border-slate-200 focus-within:border-[#003C71] focus-within:ring-2 focus-within:ring-[#003C71]/10 rounded-xl px-3.5 py-2.5 gap-2.5 transition-all shadow-xs">
      <input
        type={isPasswordField && showPassword ? "text" : type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full outline-none bg-transparent text-right text-sm text-gray-800 placeholder-gray-400"
      />
      {isPasswordField ? (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="text-gray-400 hover:text-gray-600 focus:outline-none shrink-0"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      ) : (
        <div className="text-gray-400 shrink-0">{icon}</div>
      )}
    </div>
  );
}