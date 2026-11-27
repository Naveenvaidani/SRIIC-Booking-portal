'use client';

import React from 'react';
import { ArrowRight, CheckCircle2, Lock, Clock, ShieldCheck } from 'lucide-react';
import { useLab } from '../context/LabContext';

export const HowItWorks: React.FC = () => {
  const { tomorrowFormatted } = useLab();

  const steps = [
    {
      num: '01',
      title: 'AUDIT APPARATUS TELEMETRY',
      desc: 'Browse the 30-instrument fleet across analytical, molecular biology, and cold chain bays. Verify your apparatus is flagged as OPERATIONAL with active health telemetry.',
      icon: <CheckCircle2 className="w-4 h-4 text-[#1E7E53]" />,
      tag: 'FLEET AUDIT',
    },
    {
      num: '02',
      title: 'ACTIVE 24-HR WINDOW (RULE §4.2)',
      desc: `Open the reservation drawer locked to the verified 24-hour cycle (${tomorrowFormatted.split(',')[0]}). Speculative multi-day advance bookings are locked by system logic to guarantee benchtop availability.`,
      icon: <Lock className="w-4 h-4 text-[#155A95]" />,
      tag: 'SYSTEM LOCK',
    },
    {
      num: '03',
      title: 'CLAIM 2-HOUR ATOMIC SLOT',
      desc: 'Select from 4 standardized daily blocks: 09:00–11:00, 11:00–13:00, 14:00–16:00, or 16:00–18:00 with instant real-time conflict lockout.',
      icon: <Clock className="w-4 h-4 text-[#171e19]" />,
      tag: 'INSTANT LOCK',
    },
    {
      num: '04',
      title: 'DISPATCH ALLOCATION PASS',
      desc: 'Submit scholar identity and certify mandatory SOP safety compliance. Receive an authenticated Form 404 allocation slip with barcode for floor entry.',
      icon: <ShieldCheck className="w-4 h-4 text-[#BA2026]" />,
      tag: 'VERIFIED PASS',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#ffffff] border-b border-[#171e19]/10">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#171e19]/5 border border-[#171e19]/10 text-xs font-satoshi font-bold text-[#171e19] uppercase tracking-wider mb-3">
            <span className="w-2 h-2 rounded-full bg-[#ffe17c]"></span>
            RESERVATION PROTOCOL
          </div>

          <h2 className="font-anton text-4xl sm:text-5xl text-[#171e19] uppercase leading-[0.95] tracking-normal">
            HOW IT WORKS<span className="text-[#ffe17c]">.</span>
          </h2>

          <p className="mt-3 font-satoshi text-sm sm:text-base text-[#171e19]/70 max-w-lg mx-auto leading-relaxed">
            Four streamlined steps eliminate logbook disputes and ensure equitable daily access across all 30 research instruments.
          </p>
        </div>

        {/* 2x2 Grid of Small Boxes (Comfortable, Clearly Visible, and Reduced Width) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {steps.map((step) => (
            <div
              key={step.num}
              className="group p-6 rounded-2xl bg-[#f8f9fa] border-2 border-[#171e19]/15 hover:border-[#171e19] hover:bg-white hover:shadow-lg transition-all duration-200 flex flex-col justify-between relative overflow-hidden"
            >
              {/* Top Bar inside Box: Step Badge + Tag + Icon */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-xs font-bold bg-[#171e19] text-[#ffe17c] px-2.5 py-1 rounded-md">
                      STEP {step.num}
                    </span>
                    <span className="font-mono-code text-[11px] font-semibold text-[#171e19]/60 uppercase">
                      {step.tag}
                    </span>
                  </div>

                  <div className="w-8 h-8 rounded-lg bg-white border border-[#171e19]/15 flex items-center justify-center shadow-xs">
                    {step.icon}
                  </div>
                </div>

                <h3 className="font-anton text-xl sm:text-2xl text-[#171e19] uppercase tracking-normal leading-tight">
                  {step.title}
                </h3>

                <p className="mt-2.5 font-satoshi text-sm text-[#171e19]/75 leading-relaxed">
                  {step.desc}
                </p>
              </div>

              {/* Bottom Footer inside Box */}
              <div className="mt-5 pt-3.5 border-t border-[#171e19]/10 flex items-center justify-between text-xs font-mono-code text-[#171e19]/60">
                <span>FACILITY RULE §4.2</span>
                <span className="font-bold text-[#171e19] group-hover:text-[#155A95] flex items-center gap-1 transition-colors">
                  <span>Protocol Active</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Rule Strip */}
        <div className="mt-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-mono-code text-[#171e19]/70 bg-[#f8f9fa] border border-[#171e19]/15 px-4 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-[#1E7E53]"></span>
            RULE §4.2 PROTOCOL • AUTOMATED 24-HOUR ALLOCATION CYCLE ENFORCED
          </span>
        </div>
      </div>
    </section>
  );
};
