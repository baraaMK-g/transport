import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CircleUserRound, Bell } from "lucide-react";

function UserNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [active, setActive] = useState("home");
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const notificationRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const path = location.pathname.toLowerCase();
    const hash = location.hash.toLowerCase();

    if (path === "/tripstable") {
      setActive("TripsTable");
    } else if (path === "/usercontactus") {
      setActive("usercontactus");
    } else if (path === "/userprofile") {
      setActive("UserProfile");
    } else if (hash === "#services") {
      setActive("services");
    } else if (hash === "#trips") {
      setActive("trips");
    } else {
      setActive("home");
    }
  }, [location]);

  const fetchNotifications = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      const passengerId =
        storedUser.profileId ||
        storedUser.passengerProfile?.id ||
        storedUser.id;

      if (!passengerId) return;

      const response = await fetch(
        `http://localhost:3000/api/passenger/notifications?passengerId=${passengerId}`
      );
      const data = await response.json();
      if (data.success) {
        setNotifications(data.results || []);
      }
    } catch (error) {
      console.log("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const toggleNotifications = () => {
    if (!showNotifications) {
      fetchNotifications();
    }
    setShowNotifications(!showNotifications);
  };

  const linkClass = (section) =>
    `cursor-pointer transition-colors duration-300 ${
      active === section
        ? "text-orange-500 font-bold"
        : "text-[#003C71] hover:text-orange-500"
    }`;

  const handleNav = (section, path) => {
    setActive(section);
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToSection = (sectionId) => {
    setActive(sectionId);

    if (location.pathname !== "/passenger") {
      navigate(`/passenger#${sectionId}`);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      window.location.hash = `#${sectionId}`;
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full flex flex-wrap items-center justify-between px-4 sm:px-8 py-4 z-50 bg-[#E8F0FF] shadow-md gap-2">
      <h1
        onClick={() => handleNav("home", "/passenger")}
        className={`text-2xl font-bold cursor-pointer transition ${
          active === "home" ? "text-[#003C71]" : "text-blue-700 hover:text-orange-500"
        }`}
      >
        JOURNEY
      </h1>

      <div className="hidden md:flex items-center gap-8 font-medium">
        <div onClick={() => handleNav("home", "/passenger")} className={linkClass("home")}>
          الرئيسية
        </div>
        <div onClick={() => goToSection("trips")} className={linkClass("trips")}>
          الرحلات
        </div>
        <div onClick={() => goToSection("services")} className={linkClass("services")}>
          خدماتنا
        </div>
        <div onClick={() => handleNav("TripsTable", "/TripsTable")} className={linkClass("TripsTable")}>
          رحلاتي
        </div>
        <div onClick={() => handleNav("usercontactus", "/usercontactus")} className={linkClass("usercontactus")}>
          تواصل معنا
        </div>
      </div>

      <div className="flex items-center gap-5 relative">
        <div className="relative" ref={notificationRef}>
          <div className="cursor-pointer" onClick={toggleNotifications}>
            <Bell className="w-7 h-7 text-[#003C71] hover:text-orange-500 transition" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#E8F0FF]"></span>
            )}
          </div>

          {showNotifications && (
            <div className="absolute top-12 left-0 bg-white shadow-xl rounded-2xl w-80 max-w-[85vw] p-4 z-50 border border-gray-100">
              <h2 className="text-right text-[#003C71] font-bold mb-3 border-b pb-2">
                الإشعارات
              </h2>
              {notifications.length > 0 ? (
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {notifications.map((notification, index) => (
                    <div
                      key={notification.id || index}
                      className="border-b last:border-none py-2 text-right text-sm text-[#003C71] hover:bg-gray-50 p-2 rounded-lg transition"
                    >
                      {notification.message}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">
                  لا توجد إشعارات حالية
                </p>
              )}
            </div>
          )}
        </div>

        <CircleUserRound
          onClick={() => handleNav("UserProfile", "/UserProfile")}
          className={`w-7 h-7 cursor-pointer transition duration-300 ${
            active === "UserProfile" ? "text-orange-500" : "text-[#003C71] hover:text-orange-500"
          }`}
        />
      </div>

      <div className="flex md:hidden items-center gap-4 w-full justify-center font-medium text-sm">
        <div onClick={() => handleNav("home", "/passenger")} className={linkClass("home")}>الرئيسية</div>
        <div onClick={() => goToSection("trips")} className={linkClass("trips")}>الرحلات</div>
        <div onClick={() => goToSection("services")} className={linkClass("services")}>خدماتنا</div>
        <div onClick={() => handleNav("TripsTable", "/TripsTable")} className={linkClass("TripsTable")}>رحلاتي</div>
        <div onClick={() => handleNav("usercontactus", "/usercontactus")} className={linkClass("usercontactus")}>تواصل معنا</div>
      </div>
    </div>
  );
}

export default UserNavbar;