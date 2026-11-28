import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const FinalCTA: React.FC = () => {
  return (
    <section className="bg-white text-[#111214] py-20 sm:py-24 border-t border-black/8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Explore the Lineup</p>
        <h2 className="mx-auto mt-3 max-w-2xl font-display text-[clamp(2rem,4vw,3.15rem)] font-semibold leading-[1.1] text-[#111214]">
          Configure your instrument in interactive 3D.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-[#5A5E66]">
          Compare specifications side by side, inspect internal architecture, and choose the finish built for your studio.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button to="/products" variant="accent" size="lg">
            <span>Browse All Hardware</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button to="/compare" variant="secondary" size="lg">
            Compare Specifications
          </Button>
        </div>
      </div>
    </section>
  );
};
