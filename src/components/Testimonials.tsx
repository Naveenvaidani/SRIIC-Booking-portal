'use client';

import React from 'react';
import { Star, Quote } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const reviews = [
    {
      stars: 5,
      quote:
        'Flux completely annihilated our agency’s render bottlenecks. We migrated 22 designers in one afternoon and our sprint throughput literally doubled within two weeks.',
      author: 'ELENA ROSTOVA',
      role: 'VP OF PRODUCT DESIGN',
      company: 'NEXUS STUDIOS',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
      isCenter: false,
    },
    {
      stars: 5,
      quote:
        'The WebGPU canvas feels like witchcraft. Panning across thousands of complex vector frames at 120 FPS with zero lag is something I didn’t think was possible in software. It ruined every other legacy tool for me.',
      author: 'MARCUS CHEN',
      role: 'FOUNDING DESIGNER',
      company: 'SYNAPSE AI',
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
      isCenter: true,
    },
    {
      stars: 5,
      quote:
        'Direct code synthesis is the real superpower. Our engineers don’t even inspect mockups anymore—they simply pull production-grade React 19 components straight from Flux. No handoff tears.',
      author: 'SARAH JENNINGS',
      role: 'HEAD OF DESIGN SYSTEMS',
      company: 'HYPERION CLOUD',
      avatarUrl:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',
      isCenter: false,
    },
  ];

  return (
    <section id="testimonials" className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-[#f8f9fa] border-b border-[#171e19]/10">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#171e19]/5 border border-[#171e19]/10 text-xs font-satoshi font-bold uppercase tracking-widest text-[#171e19] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#ffe17c]"></span>
            PEER VALIDATION
          </div>

          <h2 className="font-anton text-5xl sm:text-6xl md:text-7xl text-[#171e19] uppercase leading-[0.9] tracking-normal">
            TRUSTED BY{' '}
            <span className="relative inline-block px-2">
              <span className="absolute inset-0 bg-[#ffe17c] -rotate-2 z-0 rounded-xs"></span>
              <span className="relative z-10">INDUSTRY ELITES</span>
            </span>
          </h2>

          <p className="mt-6 font-satoshi text-lg sm:text-xl text-[#171e19]/70 leading-relaxed">
            Leading design directors and creative technologists who abandoned bloated legacy subscriptions.
          </p>
        </div>

        {/* Grid of 3 Alternating High-Contrast Cards with Center 4px Vertical Offset */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-4">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-8 sm:p-10 flex flex-col justify-between transition-card hover:-translate-y-2 hover:shadow-2xl relative ${
                rev.isCenter
                  ? 'bg-[#171e19] text-white lg:-translate-y-4 shadow-xl border-2 border-[#ffe17c]/40'
                  : 'bg-white text-[#171e19] border border-[#171e19]/10 shadow-sm'
              }`}
            >
              <div>
                {/* 5 Star Icons in #ffe17c (Oversized) */}
                <div className="flex items-center gap-1.5 mb-6">
                  {[...Array(rev.stars)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 fill-[#ffe17c] text-[#ffe17c] drop-shadow-xs"
                    />
                  ))}
                </div>

                {/* Satoshi-medium body text (lg) */}
                <p
                  className={`font-satoshi font-medium text-lg sm:text-xl leading-relaxed italic ${
                    rev.isCenter ? 'text-white' : 'text-[#171e19]'
                  }`}
                >
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              {/* Avatar Footer: 12x12 (48px) with grayscale filter and 'Anton' uppercase name */}
              <div
                className={`mt-8 pt-6 border-t flex items-center gap-4 ${
                  rev.isCenter ? 'border-white/10' : 'border-[#171e19]/10'
                }`}
              >
                {/* 48px Grayscale Avatar (w-12 h-12 = 48px) */}
                <img
                  src={rev.avatarUrl}
                  alt={rev.author}
                  className="w-12 h-12 rounded-full object-cover filter grayscale border-2 border-[#ffe17c] shrink-0"
                  loading="lazy"
                />

                <div>
                  {/* Anton Uppercase Name */}
                  <div
                    className={`font-anton text-lg uppercase tracking-wide leading-none ${
                      rev.isCenter ? 'text-[#ffe17c]' : 'text-[#171e19]'
                    }`}
                  >
                    {rev.author}
                  </div>
                  <div
                    className={`font-satoshi text-xs font-semibold uppercase tracking-wider mt-1 ${
                      rev.isCenter ? 'text-[#b7c6c2]' : 'text-[#171e19]/60'
                    }`}
                  >
                    {rev.role} • {rev.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
