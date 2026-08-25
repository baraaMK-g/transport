import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, [location]);

  const [active, setActive] = useState("home");

  useEffect(() => {
    if (location.pathname === "/contactus") setActive("contactus");
    else if (location.pathname === "/login") setActive("login");
    else if (location.hash === "#services") setActive("services");
    else if (location.hash === "#trips") setActive("trips");
    else setActive("home");
  }, [location]);

  const linkClass = (section) =>
    `cursor-pointer transition-colors duration-300 ${active === section ? "text-orange-500 font-bold" : "text-[#003C71] hover:text-orange-500"}`;

  const handleNav = (section, path) => { setActive(section); navigate(path); };

  const goToSection = (sectionId) => {
    setActive(sectionId);
    if (location.pathname !== "/") { navigate(`/#${sectionId}`); return; }
    window.location.hash = sectionId;
    const section = document.getElementById(sectionId);
    if (section) section.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const hash = location.hash;
    if (hash) {
      const section = document.getElementById(hash.replace("#", ""));
      if (section) setTimeout(() => section.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, [location]);

  const handleDashboard = () => {
    if (!user) { navigate("/login"); return; }
    if (user.role === "ADMIN") navigate("/admin");
    else if (user.role === "TRANSPORT_COMPANY") navigate("/company");
    else navigate("/passenger");
  };

  return (
    <div className="fixed top-0 left-0 w-full flex items-center justify-between px-4 sm:px-8 py-4 z-50 bg-[#E8F0FF] shadow-md flex-wrap gap-2">
      <h1 onClick={() => handleNav("home", "/")}
        className={`text-2xl font-bold cursor-pointer transition ${active === "home" ? "text-[#003C71]" : "text-blue-700 hover:text-orange-500"}`}>
        JOURNEY
      </h1>
      <div className="hidden md:flex items-center gap-8 font-medium">
        <div onClick={() => handleNav("home", "/")} className={linkClass("home")}>الرئيسية</div>
        <div onClick={() => goToSection("trips")} className={linkClass("trips")}>الرحلات</div>
        <div onClick={() => goToSection("services")} className={linkClass("services")}>خدماتنا</div>
        <div onClick={() => handleNav("contactus", "/contactus")} className={linkClass("contactus")}>تواصل معنا</div>
      </div>
      <div className="flex items-center gap-4">
        {user ? (
          <Button onClick={handleDashboard} className="rounded-full px-6 bg-[#FF7C43] hover:bg-[#FF8D5C] text-white">
            {user.fullName}
          </Button>
        ) : (
          <Button onClick={() => handleNav("login", "/login")}
            className={`rounded-full px-6 transition ${active === "login" ? "bg-orange-500 hover:bg-orange-600 text-white" : "bg-[#FF7C43] hover:bg-[#FF8D5C] text-[#EBF2FF]"}`}>
            تسجيل دخول
          </Button>
        )}
      </div>
      <div className="flex md:hidden items-center gap-4 w-full justify-center font-medium text-sm">
        <div onClick={() => handleNav("home", "/")} className={linkClass("home")}>الرئيسية</div>
        <div onClick={() => goToSection("trips")} className={linkClass("trips")}>الرحلات</div>
        <div onClick={() => goToSection("services")} className={linkClass("services")}>خدماتنا</div>
        <div onClick={() => handleNav("contactus", "/contactus")} className={linkClass("contactus")}>تواصل معنا</div>
      </div>
    </div>
  );
}

export default Navbar;
