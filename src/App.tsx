import { useEffect, useMemo, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPanel } from './components/AdminPanel';
import { CompareView } from './components/CompareView';
import { DetailView } from './components/DetailView';
import { HeroSection } from './components/HeroSection';
import { Navbar, type ActiveView } from './components/Navbar';
import { PrintSummarySheet } from './components/PrintSummarySheet';
import { PriorityCard } from './components/PriorityCard';
import { RecommendationResults } from './components/RecommendationResults';
import {
  DEFAULT_PRIORITY_ORDER,
  DEFAULT_SURVEY_ALTERNATIVES,
} from './data/surveySeed';
import { useParallaxScroll } from './hooks/useParallaxScroll';
import { AlternativeRepository } from './repositories/AlternativeRepository';
import { SawCalculatorService } from './services/SawCalculatorService';
import type {
  AlternativeRecord,
  CreateAlternativeInput,
  CriterionKey,
} from './types/spk';

export default function App() {
  const sawService = useMemo(() => new SawCalculatorService(), []);
  const repository = useMemo(() => new AlternativeRepository(), []);

  const { getLayerStyle } = useParallaxScroll();

  const [alternatives, setAlternatives] = useState<AlternativeRecord[]>(
    DEFAULT_SURVEY_ALTERNATIVES,
  );
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [priorityOrder, setPriorityOrder] = useState<CriterionKey[]>(
    DEFAULT_PRIORITY_ORDER,
  );
  const [hasCalculated, setHasCalculated] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [detailAlternativeId, setDetailAlternativeId] = useState<string>(
    DEFAULT_SURVEY_ALTERNATIVES[0].id,
  );
  const [compareLeftId, setCompareLeftId] = useState<string>(
    DEFAULT_SURVEY_ALTERNATIVES[0].id,
  );
  const [compareRightId, setCompareRightId] = useState<string>(
    DEFAULT_SURVEY_ALTERNATIVES[1].id,
  );

  // Sesi Admin hanya disimpan di memori React (bukan localStorage/sessionStorage)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const items = await repository.getAll();
        if (active && items.length > 0) {
          setAlternatives(items);
        }
      } finally {
        if (active) setIsLoadingData(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [repository]);

  const rankings = useMemo(
    () => sawService.calculateRankings(alternatives, priorityOrder),
    [sawService, alternatives, priorityOrder],
  );

  const selectedDetail = useMemo(
    () =>
      rankings.find((r) => r.alternative.id === detailAlternativeId) ??
      rankings[0],
    [rankings, detailAlternativeId],
  );

  const comparisonResult = useMemo(
    () => sawService.comparePair(rankings, compareLeftId, compareRightId),
    [sawService, rankings, compareLeftId, compareRightId],
  );

  const handleSwapPriority = (
    slotIndex: number,
    newCriterion: CriterionKey,
  ) => {
    setPriorityOrder((prev) =>
      sawService.swapPriorityAt(prev, slotIndex, newCriterion),
    );
  };

  const handleMovePriority = (slotIndex: number, direction: 'up' | 'down') => {
    setPriorityOrder((prev) =>
      sawService.movePriority(prev, slotIndex, direction),
    );
  };

  const handleCalculate = () => {
    setHasCalculated(true);
    window.requestAnimationFrame(() => {
      const target = document.getElementById('hasil-rekomendasi');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleReset = () => {
    setPriorityOrder(DEFAULT_PRIORITY_ORDER);
  };

  const handleJumpToPriority = () => {
    const el = document.getElementById('prioritas-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleViewDetail = (alternativeId: string) => {
    setDetailAlternativeId(alternativeId);
    setHasCalculated(true);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareTopTwo = () => {
    if (rankings.length >= 2) {
      setCompareLeftId(rankings[0].alternative.id);
      setCompareRightId(rankings[1].alternative.id);
    }
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareWithBest = (alternativeId: string) => {
    const topId = rankings[0]?.alternative.id ?? alternativeId;
    if (alternativeId === topId && rankings[1]) {
      setCompareLeftId(topId);
      setCompareRightId(rankings[1].alternative.id);
    } else {
      setCompareLeftId(topId);
      setCompareRightId(alternativeId);
    }
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: ActiveView) => {
    if (view === 'compare' && !compareLeftId && rankings.length >= 2) {
      setCompareLeftId(rankings[0].alternative.id);
      setCompareRightId(rankings[1].alternative.id);
    }
    if (view === 'detail' && !detailAlternativeId && rankings[0]) {
      setDetailAlternativeId(rankings[0].alternative.id);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrintPdf = () => {
    setHasCalculated(true);
    window.requestAnimationFrame(() => {
      window.print();
    });
  };

  const handleAddAlternative = async (input: CreateAlternativeInput) => {
    if (!adminToken) {
      throw new Error('Sesi Admin telah berakhir. Silakan login kembali.');
    }
    const created = await repository.create(input, adminToken);
    setAlternatives((prev) => [...prev, created]);
  };

  const handleDeleteAlternative = async (id: string) => {
    if (!adminToken) {
      throw new Error('Sesi Admin telah berakhir. Silakan login kembali.');
    }
    await repository.remove(id, adminToken);
    setAlternatives((prev) => prev.filter((item) => item.id !== id));
    if (detailAlternativeId === id && rankings[0]) {
      setDetailAlternativeId(rankings[0].alternative.id);
    }
    if (compareLeftId === id && rankings[0]) {
      setCompareLeftId(rankings[0].alternative.id);
    }
    if (compareRightId === id && rankings[1]) {
      setCompareRightId(rankings[1].alternative.id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF7] text-[#0F172A]">
      <Navbar
        activeView={activeView}
        hasCalculated={hasCalculated}
        isAdmin={Boolean(adminToken)}
        adminUsername={adminUsername}
        onNavigate={handleNavigate}
        onOpenAdminLogin={() => setIsLoginModalOpen(true)}
        onLogoutAdmin={() => {
          setAdminToken(null);
          setAdminUsername(null);
        }}
      />

      <main className="flex-1 pb-16">
        {activeView === 'dashboard' && (
          <div id="view-dashboard">
            <HeroSection
              bgLayerStyle={getLayerStyle(0.15, 75)}
              circuitLayerStyle={getLayerStyle(0.28, 85)}
              maskLayerStyle={getLayerStyle(0.42, 120)}
              totalAlternatives={alternatives.length}
              onJumpToPriority={handleJumpToPriority}
            />

            <PriorityCard
              priorityOrder={priorityOrder}
              onSwapPriority={handleSwapPriority}
              onMovePriority={handleMovePriority}
              onCalculate={handleCalculate}
              onReset={handleReset}
              isLoadingData={isLoadingData}
            />

            {hasCalculated && (
              <RecommendationResults
                rankings={rankings}
                onViewDetail={handleViewDetail}
                onCompareTopTwo={handleCompareTopTwo}
                onCompareWithBest={handleCompareWithBest}
                onPrintPdf={handlePrintPdf}
              />
            )}

            {adminToken && (
              <AdminPanel
                alternatives={alternatives}
                onAddAlternative={handleAddAlternative}
                onDeleteAlternative={handleDeleteAlternative}
              />
            )}
          </div>
        )}

        {activeView === 'detail' && selectedDetail && (
          <DetailView
            selected={selectedDetail}
            allRankings={rankings}
            onBack={() => handleNavigate('dashboard')}
            onSelectAlternative={(id) => setDetailAlternativeId(id)}
            onCompare={handleCompareWithBest}
            onPrintPdf={handlePrintPdf}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            allRankings={rankings}
            leftId={compareLeftId}
            rightId={compareRightId}
            comparison={comparisonResult}
            onChangeLeft={setCompareLeftId}
            onChangeRight={setCompareRightId}
            onBack={() => handleNavigate('dashboard')}
            onViewDetail={handleViewDetail}
          />
        )}
      </main>

      <footer className="no-print border-t-2 border-[#0F172A] bg-[#FFF1E8] py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-700">
          <p className="font-semibold text-[#0F172A]">
            Unmasking AI · Sistem Pendukung Keputusan Tools AI Gratis Mahasiswa
          </p>
        </div>
      </footer>

      <PrintSummarySheet priorityOrder={priorityOrder} rankings={rankings} />

      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={(token, username) => {
          setAdminToken(token);
          setAdminUsername(username);
          setIsLoginModalOpen(false);
          setActiveView('dashboard');
        }}
      />
    </div>
  );
}
