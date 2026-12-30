import Hero from './home/Hero';
import Services from './home/Services';
import Business from './home/Business';
import Process from './home/Process';
import Studio from './home/Studio';
import Contact from './home/Contact';
import '../styles/Home.css';

function CompanyHome() {
  return (
    <main className="home">
      <Hero />
      <Services />
      <Business />
      <Process />
      <Studio />
      <Contact />
    </main>
  );
}

export default CompanyHome;
