import Hero from "../components/Hero";
import TripsSection from "./TripsSection";
import Services from "./Services";
import HowToStart from "./HowToStart";
import AboutUs from "./AboutUs";
import Footer from "./Footer";
import SearchBox from "../components/SearchBox";

function Home() {
return (
    <div  className="min-h-screen bg-gray-100 flex items-center justify-center p-6 font-[cairo]">
    <div className="w-full max-w-6xl rounded-2xl overflow-hidden shadow-lg bg-white">
        
        <Hero/>
        <SearchBox/>
        <TripsSection/>
        <Services/>
        <HowToStart/>
        <AboutUs/>
        <Footer/>
    </div>
    </div>
);
}
export default Home
