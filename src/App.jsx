import LiquidBackground from './components/LiquidBackground/LiquidBackground.jsx';
import Nav from './components/Nav/Nav.jsx';
import Hero from './components/Hero/Hero.jsx';
import Marquee from './components/Marquee/Marquee.jsx';
import Projects from './components/Projects/Projects.jsx';
import CvContact from './components/CvContact/CvContact.jsx';
import Footer from './components/Footer/Footer.jsx';
import About from './components/About/About.jsx';
import FolderReveal from './components/FolderReveal/FolderReveal.jsx';
import IntroTransition from './components/IntroTransition/IntroTransition.jsx';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#experiencia">
        pular para o conteúdo
      </a>
      <LiquidBackground />
      <Nav />
      <main>
        <IntroTransition>
          <Hero />
          <Marquee />
        </IntroTransition>
        <div className="after-intro">
          <FolderReveal>
            <About />
          </FolderReveal>
        </div>
        <Projects />
        <CvContact />
      </main>
      <Footer />
    </>
  );
}
