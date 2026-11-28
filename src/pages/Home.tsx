import React from 'react';
import { Hero } from '../sections/Hero';
import { BrandPhilosophy } from '../sections/BrandPhilosophy';
import { ProductEcosystem } from '../sections/ProductEcosystem';
import { CinematicStorytelling } from '../sections/CinematicStorytelling';
import { Innovation } from '../sections/Innovation';
import { Sustainability } from '../sections/Sustainability';
import { FinalCTA } from '../sections/FinalCTA';

export const Home: React.FC = () => {
  return (
    <div>
      <Hero />
      <BrandPhilosophy />
      <ProductEcosystem />
      <CinematicStorytelling />
      <Innovation />
      <Sustainability />
      <FinalCTA />
    </div>
  );
};

export default Home;
