import { useEffect } from 'react';
import { ShapeWaves } from '@/components/fx/ShapeWaves/ShapeWaves.jsx';
import { BentoBoard } from '@/components/layout/Bento/BentoBoard.jsx';
import { startDeviceTilt } from '@/lib/deviceTilt.js';
import { Footer } from '@/components/layout/Footer/Footer.jsx';
import { Header } from '@/components/layout/Header/Header.jsx';
import { SkipLink } from '@/components/layout/SkipLink/SkipLink.jsx';
import { BackToTop } from '@/components/ui/BackToTop/BackToTop.jsx';
import { About } from '@/sections/About/About.jsx';
import { Contact } from '@/sections/Contact/Contact.jsx';
import { Education } from '@/sections/Education/Education.jsx';
import { Hero } from '@/sections/Hero/Hero.jsx';
import { Projects } from '@/sections/Projects/Projects.jsx';
import { Skills } from '@/sections/Skills/Skills.jsx';

/**
 * Página única en bento de cómic (ADR-0005). El orden de las secciones es el
 * orden de lectura y el visual: Hero · Sobre+Habilidades · Projetos · Formação+Contato.
 */
export default function App() {
  // Parallax por inclinación: solo móvil (la propia función descarta el resto)
  useEffect(() => startDeviceTilt(), []);

  return (
    <>
      <SkipLink target="#conteudo" />
      {/* Fondo animado (decorativo, detrás de todo). Opacidad baja para no saturar la vista */}
      <ShapeWaves
        text="</gishikoDev_>"
        fontFamily='Geist, "Geist Sans", system-ui, sans-serif'
        fontWeight={500}
        textSize={0.7}
        textWidth={0.92}
        minCellSize={5}
        shapes="mixed"
        cellSize={10}
        dotSize={0.75}
        color="#929292"
        hoverColor="#ffffff"
        backgroundColor="transparent"
        speed={1}
        scale={1}
        contrast={1}
        brightness={0.4}
        flow={0}
        direction={0}
        fade={0.25}
        interactive
        splashRadius={40}
        splashStrength={0.4}
        glow={0.35}
        intro
        introDuration={1.6}
        opacity={0.18}
      />
      <Header />
      <BentoBoard id="conteudo" tabIndex={-1}>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </BentoBoard>
      <Footer />
      <BackToTop focusTarget="#conteudo" />
    </>
  );
}
