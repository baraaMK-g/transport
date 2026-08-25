import { Bus, Shield, Clock, Headphones } from "lucide-react";

function Services() {
  return (
    <section
      id="services"
      className="scroll-mt-24 px-4 sm:px-8 py-10 sm:py-16 bg-[#E8F0FF] text-right"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center  mb-10">
          <h2 className="text-3xl font-extrabold text-[#003C71] tracking-tight">
            خدماتنا 
          </h2>
          <div className="h-1 w-20 bg-[#FF7C43] rounded-full mt-2"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
            <div className="w-12 h-12 bg-[#003C71] rounded-xl flex items-center justify-center mx-auto mb-3">
              <Bus className="text-white" size={24} />
            </div>
            <h3 className="text-sm font-bold text-[#003C71] mb-1">
              حجز الرحلات
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              احجز رحلتك بسهولة عبر الإنترنت من أي مدينة إلى أخرى
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
            <div className="w-12 h-12 bg-[#003C71] rounded-xl flex items-center justify-center mx-auto mb-3">
              <Shield className="text-white" size={24} />
            </div>
            <h3 className="text-sm font-bold text-[#003C71] mb-1">
              أمان وضمان
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              جميع الرحلات مؤمنة بالكامل لضمان سلامتك
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
            <div className="w-12 h-12 bg-[#003C71] rounded-xl flex items-center justify-center mx-auto mb-3">
              <Clock className="text-white" size={24} />
            </div>
            <h3 className="text-sm font-bold text-[#003C71] mb-1">
              مواعيد دقيقة
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              التزام تام بمواعيد الانطلاق والوصول المحددة
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm text-center">
            <div className="w-12 h-12 bg-[#003C71] rounded-xl flex items-center justify-center mx-auto mb-3">
              <Headphones className="text-white" size={24} />
            </div>
            <h3 className="text-sm font-bold text-[#003C71] mb-1">
              دعم فني
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              فريق دعم متاح على مدار الساعة لمساعدتك
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Services;