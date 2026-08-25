import UserNavbar from "./UserNavbar";
import bgImage from "../assets/bus.jpg";

function Hero() {
return (
    <section id="home" className=" scroll-mt-24 bg-[#E8F0FF]">
    <div
    className="relative h-[500px] bg-cover bg-center"
    style={{
        backgroundImage: `url(${bgImage})`,
    }}
    >
    <div className="absolute inset-0 bg-[#4F4F4F] opacity-70"></div>
    <UserNavbar/>


    <div className="absolute right-10 top-1/2 -translate-y-1/2 text-right z-10">
        <h2 className="text-4xl font-bold text-[#E8F0FF] mb-8">
        مرحباً   !
        </h2>
        <p className="text-2xl text-[#E8F0FF] mb-2">
        تصفّح الرحلات الحالية       
        </p>
        <p className="text-2xl text-[#E8F0FF]">
        وابدأ رحلتك المريحة معنا
        </p>
    </div>
    
    </div>
    </section>
);
}
export default Hero 
