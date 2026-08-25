function HowToStart() {
  return (
    <section
      id="how-to-start"
      className="scroll-mt-24 px-4 sm:px-8 py-10 sm:py-16 text-right"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center mb-10">
          <h2 className="text-3xl font-extrabold text-[#003C71] tracking-tight">
            كيف تبدأ معنا
          </h2>
          <div className="h-1 w-20 bg-[#FF7C43] rounded-full mt-2"></div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#FF7C43] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
              <span className="text-white text-xl sm:text-2xl font-bold">1</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700">إنشاء حساب جديد</p>
          </div>

          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#FF7C43] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
              <span className="text-white text-xl sm:text-2xl font-bold">2</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700">ابحث عن رحلتك</p>
          </div>

          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#FF7C43] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
              <span className="text-white text-xl sm:text-2xl font-bold">3</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700">اختر المقعد واحجز</p>
          </div>

          <div className="text-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#FF7C43] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-md">
              <span className="text-white text-xl sm:text-2xl font-bold">4</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-700">استمتع بالرحلة</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowToStart;