import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Stats from "./components/Stats.jsx";
import About from "./components/About.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import CTA from "./components/CTA.jsx";
import Footer from "./components/Footer.jsx";

// App puts all homepage sections together, in the same order as the old HTML
function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <Stats />
      <About />
      <HowItWorks />
      <CTA />
      <Footer />
    </>
  );
}

export default App;
