'use client';

import React, { useState } from 'react';
import { LabProvider, useLab } from '../context/LabContext';
import { LabVisitProvider } from '../context/LabVisitContext';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { BentoGrid } from '../components/BentoGrid';
import { ConferenceRoomSection } from '../components/ConferenceRoomSection';
import { HowItWorks } from '../components/HowItWorks';
import { FinalCTA } from '../components/FinalCTA';
import { Footer } from '../components/Footer';
import { WelcomeModal } from '../components/WelcomeModal';
import { TomorrowSchedule } from '../components/TomorrowSchedule';
import { InstructionPage } from '../components/InstructionPage';
import { InstructionGuideModal } from '../components/InstructionGuideModal';
import { AdminPortal } from '../components/AdminPortal';
import { ResearcherPortal } from '../components/ResearcherPortal';
import { LabEntryPortal } from '../components/LabEntryPortal';
import { PrintLedger } from '../components/PrintLedger';
import { BookingDrawer } from '../components/BookingDrawer';
import { BookingPassModal } from '../components/BookingPassModal';
import { AuthModal } from '../components/AuthModal';
import { Instrument, Booking } from '../types';
import { ArrowLeft, Sparkles, LayoutGrid } from 'lucide-react';

function TrackingPortalContent() {
  const {
    instruments,
    stats,
    tomorrowFormatted,
    selectedInstrument,
    setSelectedInstrument,
    isBookingModalOpen,
    setIsBookingModalOpen,
    activeBookingPass,
    setActiveBookingPass,
  } = useLab();

  // Active view: 'portal' (default full Flux tracking experience) or dedicated sub-views
  const [activeView, setActiveView] = useState<'portal' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print' | 'checkin'>('portal');
  const [heroSearchQuery, setHeroSearchQuery] = useState('');
  const [heroSearchSeq, setHeroSearchSeq] = useState(0);
  const [initialConditionFilter, setInitialConditionFilter] = useState<'ALL' | 'Working' | 'Not Working'>('ALL');
  const [conditionFilterSeq, setConditionFilterSeq] = useState(0);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(false);
  const { isAuthenticated, openAuthModal } = useAuth();

  // Hash-based routing synchronization (QA-08, QA-09)
  const navigateToView = (view: 'portal' | 'schedule' | 'manual' | 'admin' | 'researcher' | 'print' | 'checkin', hashOverride?: string) => {
    setActiveView(view);
    const hash = hashOverride || (view === 'portal' ? '' : `#${view}`);
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Sync state from hash on mount and on browser back/forward
  React.useEffect(() => {
    const handleHashSync = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#schedule') {
        setActiveView('schedule');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#manual' || hash === '#sop') {
        setActiveView('manual');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#admin') {
        setActiveView('admin');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#researcher' || hash === '#scholar') {
        setActiveView('researcher');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#print') {
        setActiveView('print');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#checkin' || hash === '#check-in') {
        setActiveView('checkin');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#inventory') {
        setActiveView('portal');
        setTimeout(() => {
          document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else if (hash === '#conference-room') {
        setActiveView('portal');
        setTimeout(() => {
          document.getElementById('conference-room')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setActiveView('portal');
      }
    };

    handleHashSync();
    window.addEventListener('hashchange', handleHashSync);
    return () => window.removeEventListener('hashchange', handleHashSync);
  }, []);

  // Open the Welcome / Portal Overview modal cleanly on initial landing visit (only on root overview, not sub-views)
  React.useEffect(() => {
    const hash = window.location.hash.toLowerCase();
    if (!hash || hash === '#') {
      setIsWelcomeModalOpen(true);
    }
  }, []);

  const handleWelcomeBookSlot = () => {
    handleScrollToEquipments();
  };

  const handleWelcomeCheckInOut = () => {
    navigateToView('checkin');
  };

  // Trigger booking drawer for a specific instrument
  const handleReserveClick = (instrument: Instrument) => {
    setSelectedInstrument(instrument);
    setIsBookingModalOpen(true);
  };

  // Redirect and smoothly scroll user to the equipments inventory directory
  const handleScrollToEquipments = (conditionFilter: 'ALL' | 'Working' | 'Not Working' = 'ALL') => {
    setInitialConditionFilter(conditionFilter);
    setConditionFilterSeq((s) => s + 1);
    if (activeView !== 'portal') {
      setActiveView('portal');
      window.history.pushState(null, '', '#inventory');
      setTimeout(() => {
        document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Redirect and smoothly scroll user to the conference room section
  const handleScrollToConferenceRoom = () => {
    if (activeView !== 'portal') {
      setActiveView('portal');
      window.history.pushState(null, '', '#conference-room');
      setTimeout(() => {
        document.getElementById('conference-room')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.history.pushState(null, '', '#conference-room');
      document.getElementById('conference-room')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle successful reservation
  const handleBookingSuccess = (booking: Booking) => {
    setIsBookingModalOpen(false);
    setActiveBookingPass(booking);
  };

  // Handle search from hero section
  const handleHeroSearch = (query: string) => {
    const q = query.toLowerCase().trim();
    const isConferenceSearch =
      q.includes('conference') || q.includes('boardroom') || q.includes('meeting') || q.includes('suite 104');

    if (isConferenceSearch) {
      handleScrollToConferenceRoom();
      return;
    }

    setHeroSearchQuery(query);
    setHeroSearchSeq((s) => s + 1);
    if (activeView !== 'portal') {
      setActiveView('portal');
      window.history.pushState(null, '', '#inventory');
    }
    // Smooth scroll to inventory bento section
    setTimeout(() => {
      document.getElementById('inventory')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Dedicated Print Register View
  if (activeView === 'print') {
    return <PrintLedger onBack={() => navigateToView('portal')} />;
  }

  return (
    <div className="min-h-dvh w-full max-w-full bg-[#f8fafc] text-[#0a1630] selection:bg-[#1b60b1] selection:text-white font-satoshi overflow-x-clip">
      {/* 1. Fixed Institutional Navbar with Dual SRIHER + SRIIF Logos */}
      <Navbar
        onNavigateTab={(tab) => {
          if (tab === 'inventory') {
            handleScrollToEquipments();
          } else if (tab === 'conference') {
            handleScrollToConferenceRoom();
          } else if (tab === 'schedule') {
            navigateToView('schedule');
          } else if (tab === 'manual') {
            navigateToView('manual', '#sop');
          } else if (tab === 'admin') {
            navigateToView('admin');
          } else if (tab === 'researcher') {
            navigateToView('researcher', '#scholar');
          } else if (tab === 'print') {
            navigateToView('print');
          } else if (tab === 'checkin') {
            navigateToView('checkin');
          }
        }}
        onOpenQuickReserve={() => handleScrollToEquipments()}
        onOpenManual={() => setIsGuideModalOpen(true)}
        onOpenWelcome={() => setIsWelcomeModalOpen(true)}
      />

      {/* If currently in a dedicated sub-view (Schedule, Manual, Admin, or Scholar), render sub-view header */}
      {activeView !== 'portal' && (
        <div className="pt-20 sm:pt-24 pb-4 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#d3dde8]">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => navigateToView('portal')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a1630] text-white hover:bg-[#1b60b1] text-xs font-anton uppercase tracking-wider transition-all shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to Portal Overview</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#009767] animate-pulse shrink-0"></span>
              <span className="font-mono-code text-[11px] sm:text-xs font-bold text-[#0a1630]/75 uppercase tracking-wider break-words">
                SRIIF LIVE SYSTEM • {
                  activeView === 'manual'
                    ? 'SOP & PROTOCOL'
                    : activeView === 'schedule'
                    ? 'SLOT TIMETABLE'
                    : activeView === 'admin'
                    ? 'SUPERINTENDENT CONTROLS'
                    : activeView === 'researcher'
                    ? 'SCHOLAR WORKSPACE'
                    : activeView === 'checkin'
                    ? 'LAB ENTRY / EXIT GATE'
                    : 'AUDIT LEDGER'
                }
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Body Display */}
      {activeView === 'portal' ? (
        <main>
          {/* Hero Section: 40px grid background, yellow dot badge, massive Anton headline with rotated yellow highlight, quick search form */}
          <HeroSection
            onSearchSubmit={handleHeroSearch}
            onQuickBookClick={() => handleScrollToEquipments()}
            onFilterByCondition={(cond) => handleScrollToEquipments(cond)}
            onGoToSchedule={() => navigateToView('schedule')}
            onOpenGuidelines={() => setIsGuideModalOpen(true)}
            onOpenWelcomeModal={() => setIsWelcomeModalOpen(true)}
          />

          {/* Bento Feature Grid: 30 Core Laboratory Instruments with photos, telemetry, slot bars, and reserve actions */}
          <BentoGrid
            onReserveClick={handleReserveClick}
            externalSearchQuery={heroSearchQuery}
            externalSearchSeq={heroSearchSeq}
            initialConditionFilter={initialConditionFilter}
            conditionFilterSeq={conditionFilterSeq}
          />

          {/* Executive Conference Room Booking Section */}
          <ConferenceRoomSection onReserveClick={handleReserveClick} />

          {/* How It Works: 1:2 ratio, sticky Anton title, 8xl numerals with hover opacity */}
          <HowItWorks />

          {/* Final High-Energy CTA in #ffe17c with Anton overlays */}
          <FinalCTA
            onQuickBookClick={() => handleScrollToEquipments()}
            onOpenGuidelines={() => setIsGuideModalOpen(true)}
          />
        </main>
      ) : activeView === 'schedule' ? (
        <main className="py-8">
          <TomorrowSchedule
            onGoToDirectory={() => handleScrollToEquipments()}
            onOpenBookingPass={(booking) => setActiveBookingPass(booking)}
          />
        </main>
      ) : activeView === 'manual' ? (
        <main className="py-8">
          <InstructionPage
            onGoToDirectory={() => handleScrollToEquipments()}
            onGoToSchedule={() => navigateToView('schedule')}
            onGoToDossier={() => navigateToView('portal')}
          />
        </main>
      ) : activeView === 'admin' ? (
        <main className="py-8">
          <AdminPortal />
        </main>
      ) : activeView === 'researcher' ? (
        <main className="py-8">
          <ResearcherPortal
            onGoToDirectory={() => handleScrollToEquipments()}
            onOpenBookingPass={(booking) => setActiveBookingPass(booking)}
            onOpenCheckInOut={() => navigateToView('checkin')}
          />
        </main>
      ) : activeView === 'checkin' ? (
        <main className="py-8">
          <LabEntryPortal />
        </main>
      ) : null}

      {/* 3. Brutalist Dark Footer with SRIIF Logo and Matching Blue Name */}
      <Footer
        onNavigateTab={(tab) => {
          if (tab === 'inventory') {
            handleScrollToEquipments();
          } else if (tab === 'conference') {
            handleScrollToConferenceRoom();
          } else if (tab === 'schedule') {
            navigateToView('schedule');
          } else if (tab === 'manual') {
            navigateToView('manual', '#sop');
          } else if (tab === 'admin') {
            navigateToView('admin');
          } else if (tab === 'researcher') {
            navigateToView('researcher', '#scholar');
          } else if (tab === 'print') {
            navigateToView('print');
          } else if (tab === 'checkin') {
            navigateToView('checkin');
          }
        }}
        onOpenManual={() => setIsGuideModalOpen(true)}
      />

      {/* 4. Slot Booking Drawer Component */}
      <BookingDrawer
        instrument={selectedInstrument}
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        onBookingSuccess={handleBookingSuccess}
      />

      {/* 5. Booking Pass Modal Slip */}
      <BookingPassModal
        booking={activeBookingPass}
        isOpen={!!activeBookingPass}
        onClose={() => setActiveBookingPass(null)}
        onViewSchedule={() => {
          setActiveBookingPass(null);
          setActiveView('schedule');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* 6. Quick Guidelines Modal */}
      <InstructionGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        onNavigateToFullManual={() => {
          setIsGuideModalOpen(false);
          setActiveView('manual');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* 8. Welcome / Portal Overview Modal matching reference */}
      <WelcomeModal
        isOpen={isWelcomeModalOpen}
        onClose={() => setIsWelcomeModalOpen(false)}
        onBookSlot={handleWelcomeBookSlot}
        onCheckInOut={handleWelcomeCheckInOut}
      />

      {/* 7. Institutional Role Authentication Modal (Gmail & Google OAuth) */}
      <AuthModal />
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <LabProvider>
        <LabVisitProvider>
          <TrackingPortalContent />
        </LabVisitProvider>
      </LabProvider>
    </AuthProvider>
  );
}
