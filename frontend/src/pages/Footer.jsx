import { Phone, Mail, Instagram, Twitter, Facebook, Youtube } from "lucide-react";
function Footer() {
  return (
    <footer className="bg-[#003C71] text-white py-12 px-6 dir-rtl">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-right">
        

        <div>
          <h3 className="text-xl font-bold mb-4">معلومات</h3>
          <ul className="space-y-2 text-sm text-gray-200">
            <li><a href="#services" className="hover:underline">خدماتنا</a></li>
            <li><a href="#faq" className="hover:underline">الأسئلة الشائعة</a></li>
            <li><a href="#privacy" className="hover:underline">السياسات والخصوصية</a></li>
            <li><a href="/login" className="hover:underline">تسجيل الدخول</a></li>
          </ul>
        </div>


        <div>
          <h3 className="text-xl font-bold mb-4">حول</h3>
          <ul className="space-y-2 text-sm text-gray-200">
            <p>JOURNEY هو منصتك المتكاملة لحجز رحلات
              <br></br> النقل البري بسهولة وأمان.
            <br></br>    نربطك بأفضل شركات النقل
                <br></br>    ،لتضمن رحلة مريحة، مواعيد دقيقة
                  <br></br>   وتجربة سفر سلسة من البداية وحتى الوصول.</p>
          </ul>
        </div>

        <div className="flex flex-col items-center md:items-start">
          <h3 className="text-xl font-bold mb-4">تواصل معنا</h3>
          <div className="space-y-3 text-sm text-gray-200">
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <Phone className="w-4 h-4" />
              <span>+963-1111 1111</span>
            </div>
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <Mail className="w-4 h-4" />
              <span>journey@gmail.com</span>
            </div>
          </div>
        </div>

      </div>

      <div className="mt-12 pt-6 border-t border-blue-800/40 text-center">
        <div className="flex justify-center gap-4 mb-4 text-gray-300">
          <Youtube className="w-5 h-5 cursor-pointer hover:text-white transition" />
          <Facebook className="w-5 h-5 cursor-pointer hover:text-white transition" />
          <Twitter className="w-5 h-5 cursor-pointer hover:text-white transition" />
          <Instagram className="w-5 h-5 cursor-pointer hover:text-white transition" />
        </div>
        <p className="text-xs text-gray-300">
          جميع الحقوق محفوظة . اتصل بنا . سياسة الخصوصية . تفضيلات ملفات تعريف الإرتباط
        </p>
      </div>
    </footer>
  );
}

export default Footer;