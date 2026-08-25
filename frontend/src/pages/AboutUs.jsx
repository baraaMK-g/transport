function AboutUs() {
  return (
    <section
      id="about"
      className="scroll-mt-24 px-4 sm:px-8 py-10 sm:py-16 bg-[#E8F0FF] text-right"
    >
      <div className="max-w-6xl mx-auto">
      <div className="flex flex-col items-center mb-10">
          <h2 className="text-3xl font-extrabold text-[#003C71] tracking-tight">
            من نحن
          </h2>
          <div className="h-1 w-20 bg-[#FF7C43] rounded-full mt-2"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="bg-white rounded-2xl shadow-md p-6 text-right">
            <div className="w-12 h-12 bg-[#003C71] rounded-full flex items-center justify-center mb-4">
              <span className="text-white text-2xl font-bold">1</span>
            </div>
            <h3 className="font-bold text-[#003C71] mb-2">هدفنا</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              تقديم خدمات نقل آمنة وموثوقة تربط المدن السورية ببعضها بكل
              سهولة ويسر.
            </p>
          </div>


          <div className="bg-white rounded-2xl shadow-md p-6 text-right">
            <div className="w-12 h-12 bg-[#FF7C43] rounded-full flex items-center justify-center mb-4">
              <span className="text-white text-2xl font-bold">2</span>
            </div>
            <h3 className="font-bold text-[#003C71] mb-2">رؤيتنا</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              أن نكون المنصة الأولى في مجال النقل الداخلي، ونساهم في تطوير
              قطاع النقل بشكل عصري.
            </p>
          </div>


          <div className="bg-white rounded-2xl shadow-md p-6 text-right">
            <div className="w-12 h-12 bg-[#003C71] rounded-full flex items-center justify-center mb-4">
              <span className="text-white text-2xl font-bold">3</span>
            </div>
            <h3 className="font-bold text-[#003C71] mb-2">قيمنا</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              الالتزام بالمواعيد، راحة المسافر، والشفافية في الأسعار
              والتعاملات.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutUs;