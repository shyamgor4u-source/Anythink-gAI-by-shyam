import { lazy, Suspense, useEffect } from 'react';
import './corporate/corporate.css';
import { initInteractions } from './corporate/interactions.js';
import Header from './corporate/Header';
import Hero from './corporate/Hero';
import BrandMarquee from './corporate/BrandMarquee';
import About from './corporate/About';
import Companies from './corporate/Companies';
import Capabilities from './corporate/Capabilities';
import Founder from './corporate/Founder';
import Insights from './corporate/Insights';
import Partnerships from './corporate/Partnerships';
import Contact from './corporate/Contact';
import Footer from './corporate/Footer';

const Scene = lazy(() => import('./corporate/Scene'));

export default function App() {
  useEffect(() => initInteractions(), []);
  return (
    <>
      <Header />
      <main>
        <Hero />
        <BrandMarquee />
        <About />
        <Companies />
        <Capabilities />
        <Founder />
        <Insights />
        <Partnerships />
        <Contact />
      </main>
      <Footer />
      <Suspense fallback={null}><Scene /></Suspense>
    </>
  );
}
