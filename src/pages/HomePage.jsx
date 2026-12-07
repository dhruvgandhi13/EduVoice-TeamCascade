import Hero from "../components/Hero.jsx";
import Stats from "../components/Stats.jsx";
import About from "../components/About.jsx";
import CampusGallery from "../components/CampusGallery.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import CTA from "../components/CTA.jsx";
import Footer from "../components/Footer.jsx";

function HomePage() {
  return (
    <main>
      <Hero />
      <Stats />
      <About />
      <CampusGallery />
      <HowItWorks />
      <CTA />
      <Footer />
    </main>
  );
}

export default HomePage;
