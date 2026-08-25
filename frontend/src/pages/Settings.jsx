import { useState } from "react"
import MainLayout from "../Layout/MainLayout"
import { Phone, Mail, MapPin, Instagram, Facebook, Send, ChevronDown, Plus } from "lucide-react"
import AdminHeader from "@/components/AdminHeader"

export default function Settings() {
  // حالة التحكم بالأسئلة الشائعة 
const [openFaq, setOpenFaq] = useState(null)

const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
}

  // الأسئلة الشائعة
const faqs = [
    {
    q: "ماهي ساعات العمل المتاحة للحجز؟",
    a: "خدمة الحجز متاحة على مدار 24 ساعة طوال أيام الأسبوع عبر التطبيق والمنصة."
    },
    {
    q: "ماذا يحدث إذا تأخرت عن موعد الرحلة؟",
    a: "يرجى الحضور قبل موعد الانطلاق بـ 15 دقيقة، وفي حال التأخر قد يفقد الحجز صلاحيته وفق سياسة الشركة."
    },
    {
    q: "هل يمكنني إلغاء الحجز ؟",
    a: "نعم، يمكنك إلغاء الحجز قبل موعد انطلاق الرحلة بـ 3 ساعات على الأقل من خلال قسم الحجوزات."
    }
]

return (
<MainLayout>
    <AdminHeader />
    <div className="space-y-8 text-sm dir-rtl mt-8 text-right">
        

    <div>
        <h1 className="text-2xl font-bold text-[#003B78] mb-24">الإعدادات</h1>
    </div>

    <div className="space-y-2 ">
        <h2 className="text-base font-bold text-[#003B78] mb-4">حول JOURNEY</h2>
        <p className="text-gray-500 text-xs sm:text-sm leading-relaxed max-w-4xl ">
            نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات 
            نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن 
            الخدمات نبذة عن الخدمات نبذة عن الخدمات نبذة عن الخدمات
        </p>
    </div>

    <div className="space-y-1">
        <h2 className="text-base font-bold text-[#003B78] mb-4 mt-16">اللغة الافتراضية</h2>
        <p className="text-gray-500 text-xs sm:text-sm">العربية</p>
    </div>

    <div className="space-y-3">
        <h2 className="text-base font-bold text-[#003B78] mb-4 mt-16">معلومات التواصل</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-12 max-w-2xl text-xs sm:text-sm text-gray-600">
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Phone size={16} className="text-[#003B78] shrink-0" />
                <span>+963-1111 1111</span>
            </div>
            <div className="flex items-center gap-2">
                <Mail size={16} className="text-[#003B78] shrink-0" />
                <span>journey@gmail.com</span>
            </div>
            <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#003B78] shrink-0" />
                <span>دمشق، العباسيين</span>
            </div>
        </div>

        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Send size={16} className="text-[#003B78] shrink-0" />
                <span>journey/tele.com</span>
            </div>
            <div className="flex items-center gap-2">
                <Facebook size={16} className="text-[#003B78] shrink-0" />
                <span>journey/facebook.com</span>
            </div>
            <div className="flex items-center gap-2">
                <Instagram size={16} className="text-[#003B78] shrink-0" />
                <span>journey/instagram.com</span>
            </div>
            </div>
        </div>
    </div>

    <div className=" space-y-4 max-w-3xl">
        <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#003B78] mb-4 mt-16">الأسئلة الشائعة</h2>

        </div>

        <div className="space-y-1 divide-y divide-gray-100">
            {faqs.map((faq, index) => (
            <div key={index} className="pt-4">
                <div 
                onClick={() => toggleFaq(index)} 
                className="flex items-center justify-between py-2 cursor-pointer text-gray-700 hover:text-[#003B78] transition-colors text-xs sm:text-sm"
                >
                <ChevronDown 
                    size={18} 
                    className={`text-gray-400 transition-transform duration-200 ${openFaq === index ? "rotate-180" : ""}`} 
                />
                <span className="font-medium">{faq.q}</span>
                </div>
                {openFaq === index && (
                <p className="text-xs text-gray-500 py-2 pr-2 leading-relaxed bg-slate-50 rounded-lg my-1">
                    {faq.a}
                </p>
                )}
            </div>
            ))}
        </div>
        </div>

    </div>
    </MainLayout>
)
}