import { useState } from "react";
import Navbar from "../components/UserNavbar";
import Footer from "./Footer";
import { MapPin, Phone, Mail } from "lucide-react";

export default function ContactUs() {
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const storedUser = localStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : {};

      const res = await fetch("/api/visitor/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id || null,
          content: content,
        }),
      });

      const data = await res.json();
      setMessage(data.message || data.error);
    } catch (err) {
      setMessage("حدث خطأ أثناء الإرسال");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-100">
      <Navbar />

      <main className="flex-grow flex items-center justify-center pt-24 pb-12 px-4" dir="rtl">
        <div className="max-w-4xl w-full bg-slate-100 rounded-3xl p-8 border border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            

            <div className="flex flex-col items-center text-center space-y-6">
              <h1 className="text-3xl font-bold text-blue-900">تواصل معنا</h1>

              <div className="space-y-4 text-blue-900 text-base font-medium">
                <div className="flex items-center justify-center gap-3">
                  <span>your location</span>
                  <MapPin className="w-5 h-5 text-blue-900" />
                </div>

                <div className="flex items-center justify-center gap-3">
                  <span>+963 111-111-111</span>
                  <Phone className="w-5 h-5 text-blue-900" />
                </div>

                <div className="flex items-center justify-center gap-3">
                  <span>journey@gmail.com</span>
                  <Mail className="w-5 h-5 text-blue-900" />
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 w-full max-w-xs pt-4">
                <div className="h-px bg-blue-900/40 flex-1"></div>
                <div className="flex gap-3 text-blue-900 font-bold">
                  <span className="cursor-pointer">✈</span>
                  <span className="cursor-pointer">f</span>
                  <span className="cursor-pointer">in</span>
                </div>
                <div className="h-px bg-blue-900/40 flex-1"></div>
              </div>
            </div>


            <div>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <textarea
                  placeholder="اكتب رسالتك أو استفسارك هنا..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                  className="w-full p-4 rounded-xl border-2 border-blue-900 bg-transparent text-right outline-none resize-none"
                  required
                />

                <button
                  type="submit"
                  className="w-full bg-blue-900 hover:bg-blue-950 text-white font-bold py-3 rounded-xl transition duration-300"
                >
                  إرسال
                </button>

                {message && (
                  <p className="mt-2 text-center text-sm font-semibold text-blue-900">
                    {message}
                  </p>
                )}
              </form>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}