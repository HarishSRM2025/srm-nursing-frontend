import About from "../Components/Home/About";
import { Accreditations } from "../Components/Home/Accreditations";
import { Contact } from "../Components/Home/Contact";
import Hero from "../Components/Home/Hero";
import LatestEvents from "../Components/Home/LatestEvents";
import Programs from "../Components/Home/Programs";
import { Testimonials } from "../Components/Home/Testimonials";
import VisionMission from "../Components/Home/VisionMission";
import { WhyUs } from "../Components/Home/WhyUs";
import '../Styles/home.css'
const Home = () => {
    return (
        <>
        <Hero/>
        <About/>
        <VisionMission/>
        <LatestEvents/>
        <Accreditations/>
        <Programs/>
        <WhyUs/>
        {/* <Testimonials/> */}
        <Contact/>
        </>
    );
};


export default Home;
