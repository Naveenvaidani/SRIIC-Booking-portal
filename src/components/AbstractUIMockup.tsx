'use client';

import React, { useState } from 'react';
import {
  MousePointer,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Sliders,
  Layers,
  Component,
  Code,
  Square,
  Type,
  Maximize2,
  Check,
  Sparkles,
} from 'lucide-react';

export const AbstractUIMockup: React.FC = () => {
  const [activeColor, setActiveColor] = useState('#FFE17C');
  const [activeFont, setActiveFont] = useState<'ANTON' | 'SATOSHI'>('ANTON');
  const [activeAlign, setActiveAlign] = useState<'left' | 'center' | 'right'>('center');
  const [selectedLayer, setSelectedLayer] = useState('Hero Display Node');

  return (
    <div className="w-full max-w-6xl mx-auto border border-[#171e19]/10 shadow-2xl rounded-xl bg-white overflow-hidden transition-all duration-500 hover:shadow-[0_30px_90px_rgba(23,30,25,0.12)]">
      {/* Mockup Browser Window Header */}
      <div className="bg-[#171e19] px-4 py-3 flex items-center justify-between border-b border-[#171e19]">
        {/* Traffic Light Buttons */}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56]/90 border border-[#e0443e]"></div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]/90 border border-[#dea123]"></div>
          <div className="w-3 h-3 rounded-full bg-[#27c93f]/90 border border-[#1aab29]"></div>
        </div>

        {/* Centered Mockup Title */}
        <div className="font-satoshi text-xs font-mono font-medium text-[#b7c6c2] tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#ffe17c] animate-pulse"></span>
          <span>flux-canvas-v2.engine</span>
          <span className="text-white/40">/</span>
          <span className="text-white font-semibold">interactive-live-workspace</span>
        </div>

        {/* Right action indicator */}
        <div className="flex items-center gap-2 text-[#b7c6c2] text-[11px] font-mono">
          <span className="hidden sm:inline bg-[#272727] px-2 py-0.5 rounded text-white font-bold">
            120 FPS
          </span>
          <Maximize2 className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
        </div>
      </div>

      {/* Mockup Workspace Body: 3-Column Layout (Sidebar, Main Canvas, Properties Panel) */}
      <div className="grid grid-cols-12 min-h-[460px] sm:min-h-[520px] bg-[#f8f9fa]">
        {/* 1. Left Sidebar: Layers & Primitives */}
        <div className="hidden md:flex md:col-span-3 lg:col-span-2 border-r border-[#171e19]/10 bg-white p-3 flex-col justify-between">
          <div>
            <div className="text-[10px] font-anton text-[#171e19]/40 tracking-wider mb-2 uppercase">
              CANVAS LAYERS
            </div>
            <div className="space-y-1 font-satoshi text-xs">
              {[
                { name: 'Root Canvas Frame', icon: Square, active: false },
                { name: 'Hero Display Node', icon: Type, active: selectedLayer === 'Hero Display Node' },
                { name: 'Accent Highlight Bar', icon: Component, active: selectedLayer === 'Accent Highlight Bar' },
                { name: 'Multiplayer Cursor Mesh', icon: MousePointer, active: selectedLayer === 'Multiplayer Cursor Mesh' },
                { name: 'Vector Coordinate Shaders', icon: Code, active: selectedLayer === 'Vector Coordinate Shaders' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => setSelectedLayer(item.name)}
                    className={`w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 transition-colors ${
                      item.active
                        ? 'bg-[#171e19] text-white font-semibold'
                        : 'text-[#171e19]/70 hover:bg-[#f8f9fa] hover:text-[#171e19]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 text-[10px] font-anton text-[#171e19]/40 tracking-wider mb-2 uppercase">
              ACTIVE COLLABORATORS (3)
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-1.5 rounded bg-[#f8f9fa] text-xs font-satoshi">
                <div className="w-6 h-6 rounded-full bg-[#171e19] text-[#ffe17c] flex items-center justify-center font-bold text-[10px]">
                  SK
                </div>
                <div className="truncate flex-1">
                  <div className="font-bold text-[#171e19] text-[11px]">Sarah K.</div>
                  <div className="text-[10px] text-emerald-600">Active • Node 04</div>
                </div>
              </div>

              <div className="flex items-center gap-2 p-1.5 rounded bg-[#f8f9fa] text-xs font-satoshi">
                <div className="w-6 h-6 rounded-full bg-[#ffe17c] text-[#171e19] flex items-center justify-center font-bold text-[10px]">
                  LM
                </div>
                <div className="truncate flex-1">
                  <div className="font-bold text-[#171e19] text-[11px]">Liam M.</div>
                  <div className="text-[10px] text-amber-600">Exporting Assets</div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#171e19]/10 pt-3 text-[10px] font-mono text-[#171e19]/50">
            ENGINE V2.4 • LATENCY &lt;4MS
          </div>
        </div>

        {/* 2. Center: Main Canvas with Centered White Card & Floating Cursors */}
        <div className="col-span-12 md:col-span-6 lg:col-span-7 bg-[#f8f9fa] relative flex items-center justify-center p-4 sm:p-8 overflow-hidden bg-grid-pattern">
          {/* Subtle Canvas Ruler Marks */}
          <div className="absolute top-2 left-4 text-[9px] font-mono text-[#171e19]/30">
            X: 1420px • Y: 860px • 100%
          </div>

          {/* Centered White Card with Subtle Shadows */}
          <div className="w-full max-w-md bg-white border border-[#171e19]/10 rounded-lg p-6 sm:p-8 shadow-xl relative z-10 transition-transform duration-300 hover:scale-[1.01]">
            {/* Top Pill inside Card */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#171e19]/5 border border-[#171e19]/10 text-[10px] font-satoshi font-bold text-[#171e19] uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeColor }}></span>
              LIVE ARTIFACT PREVIEW
            </div>

            {/* Display Headline with Dynamic Font & Align */}
            <h4
              className={`text-2xl sm:text-3xl uppercase leading-[0.9] text-[#171e19] transition-all duration-300 ${
                activeFont === 'ANTON' ? 'font-anton' : 'font-satoshi font-extrabold tracking-tight'
              }`}
              style={{ textAlign: activeAlign }}
            >
              CRAFT AT THE SPEED OF{' '}
              <span className="relative inline-block px-1">
                <span
                  className="absolute inset-0 -rotate-2 z-0 rounded-xs transition-colors duration-300"
                  style={{ backgroundColor: activeColor }}
                ></span>
                <span className="relative z-10 text-[#171e19]">THOUGHT</span>
              </span>
            </h4>

            {/* Subtext */}
            <p className="mt-3 font-satoshi text-xs sm:text-sm text-[#171e19]/70 leading-relaxed">
              Eliminate render lag. This canvas updates reactively using hardware GPU WebAssembly threads.
            </p>

            {/* Mini Action Row inside Card */}
            <div className="mt-5 pt-4 border-t border-[#171e19]/10 flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#171e19]/60">
                <span>HEX:</span>
                <span className="font-bold text-[#171e19]">{activeColor}</span>
              </div>
              <button
                className="font-anton text-xs uppercase px-3 py-1.5 rounded transition-transform active:scale-95 text-[#171e19] font-bold"
                style={{ backgroundColor: activeColor }}
              >
                Inspect Node
              </button>
            </div>
          </div>

          {/* Floating Cursor 1: Sarah K. (Near Top-Right of Card) */}
          <div className="absolute top-12 right-6 sm:right-16 z-20 pointer-events-none animate-bounce duration-1000">
            <svg
              className="w-5 h-5 text-[#171e19] drop-shadow-md"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.63-4.63h7.24c.45 0 .67-.54.35-.85L5.5 3.21z" />
            </svg>
            <div className="mt-0.5 ml-3 bg-[#171e19] text-white text-[10px] font-satoshi font-bold px-2 py-0.5 rounded-sm shadow-md flex items-center gap-1 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffe17c]"></span>
              <span>⚡ Sarah K. • Editing Node</span>
            </div>
          </div>

          {/* Floating Cursor 2: Liam M. (Bottom-Left of Card) */}
          <div className="hidden sm:flex absolute bottom-12 left-10 z-20 pointer-events-none items-start">
            <svg
              className="w-5 h-5 text-[#ffe17c] drop-shadow-md stroke-[#171e19] stroke-1"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.63-4.63h7.24c.45 0 .67-.54.35-.85L5.5 3.21z" />
            </svg>
            <div className="mt-0.5 ml-3 bg-[#ffe17c] text-[#171e19] text-[10px] font-satoshi font-bold px-2 py-0.5 rounded-sm shadow-md whitespace-nowrap border border-[#171e19]/20">
              ⚡ Liam M. • 120 FPS Export
            </div>
          </div>
        </div>

        {/* 3. Right Sidebar: Properties Panel (Specific Controls Required) */}
        <div className="hidden lg:flex lg:col-span-3 border-l border-[#171e19]/10 bg-white p-4 flex-col justify-between">
          <div className="space-y-5">
            <div>
              <div className="text-[10px] font-anton text-[#171e19]/40 tracking-wider mb-2 uppercase">
                INSPECTOR PROPERTIES
              </div>
              <div className="font-satoshi text-xs font-bold text-[#171e19] truncate">
                Selected: {selectedLayer}
              </div>
            </div>

            {/* Typography Controls */}
            <div className="border-t border-[#171e19]/10 pt-3">
              <label className="block text-[11px] font-satoshi font-semibold text-[#171e19]/60 uppercase tracking-wide mb-1.5">
                Font Display
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveFont('ANTON')}
                  className={`py-1.5 px-2 rounded text-xs font-anton tracking-wide border transition-all ${
                    activeFont === 'ANTON'
                      ? 'bg-[#171e19] text-white border-[#171e19]'
                      : 'bg-white text-[#171e19] border-[#171e19]/20 hover:bg-[#f8f9fa]'
                  }`}
                >
                  ANTON DISPLAY
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFont('SATOSHI')}
                  className={`py-1.5 px-2 rounded text-xs font-satoshi font-bold border transition-all ${
                    activeFont === 'SATOSHI'
                      ? 'bg-[#171e19] text-white border-[#171e19]'
                      : 'bg-white text-[#171e19] border-[#171e19]/20 hover:bg-[#f8f9fa]'
                  }`}
                >
                  SATOSHI BOLD
                </button>
              </div>
            </div>

            {/* Mini Alignment Icons */}
            <div className="border-t border-[#171e19]/10 pt-3">
              <label className="block text-[11px] font-satoshi font-semibold text-[#171e19]/60 uppercase tracking-wide mb-1.5">
                Alignment Controls
              </label>
              <div className="flex border border-[#171e19]/20 rounded p-0.5 bg-[#f8f9fa]">
                <button
                  type="button"
                  onClick={() => setActiveAlign('left')}
                  className={`flex-1 py-1 flex items-center justify-center rounded transition-colors ${
                    activeAlign === 'left' ? 'bg-white text-[#171e19] shadow-xs' : 'text-[#171e19]/50 hover:text-[#171e19]'
                  }`}
                  title="Align Left"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAlign('center')}
                  className={`flex-1 py-1 flex items-center justify-center rounded transition-colors ${
                    activeAlign === 'center' ? 'bg-white text-[#171e19] shadow-xs' : 'text-[#171e19]/50 hover:text-[#171e19]'
                  }`}
                  title="Align Center"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveAlign('right')}
                  className={`flex-1 py-1 flex items-center justify-center rounded transition-colors ${
                    activeAlign === 'right' ? 'bg-white text-[#171e19] shadow-xs' : 'text-[#171e19]/50 hover:text-[#171e19]'
                  }`}
                  title="Align Right"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Hex Color Swatch Controls (#FFE17C Spec Requirement) */}
            <div className="border-t border-[#171e19]/10 pt-3">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-satoshi font-semibold text-[#171e19]/60 uppercase tracking-wide">
                  Color Token Swatch
                </label>
                <span className="font-mono text-[10px] text-[#171e19]/80 font-bold">100% SOLID</span>
              </div>

              {/* Primary #FFE17C Swatch Card */}
              <div className="p-2.5 border border-[#171e19]/20 rounded-md bg-[#f8f9fa] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded border border-[#171e19]/30 shadow-xs flex items-center justify-center"
                    style={{ backgroundColor: activeColor }}
                  >
                    {activeColor === '#FFE17C' && <Check className="w-4 h-4 text-[#171e19]" />}
                  </div>
                  <div>
                    <div className="font-mono text-xs font-bold text-[#171e19]">{activeColor}</div>
                    <div className="text-[10px] font-satoshi text-[#171e19]/60">Golden Accent</div>
                  </div>
                </div>

                <div className="flex gap-1">
                  {['#FFE17C', '#B7C6C2', '#171E19'].map((c) => (
                    <button
                      key={c}
                      onClick={() => setActiveColor(c)}
                      className="w-5 h-5 rounded-full border border-black/20 transition-transform hover:scale-110"
                      style={{ backgroundColor: c }}
                      title={`Select ${c}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#171e19]/10 pt-3">
            <button
              onClick={() => {
                setActiveColor('#FFE17C');
                setActiveFont('ANTON');
                setActiveAlign('center');
              }}
              className="w-full py-1.5 px-3 bg-[#171e19]/5 hover:bg-[#171e19]/10 text-[#171e19] font-satoshi text-xs font-semibold rounded transition-colors text-center"
            >
              Reset to #FFE17C Default
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
