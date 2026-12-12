import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import Countries from "./components/Countries";
import WhyUs from "./components/WhyUs";
import Testimonials from "./components/Testimonials";
import SuccessStories from './components/SuccessStories';

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Services />
      <Countries />
      <WhyUs />
      <Testimonials />
      <SuccessStories />
    </main>
  );
}
