import { useEffect, useMemo, useState } from 'react';
import { CompareView } from './components/CompareView';
import { DetailView } from './components/DetailView';
import { HeroSection } from './components/HeroSection';
import { Navbar, type ActiveView } from './components/Navbar';
import { PrintSummarySheet } from './components/PrintSummarySheet';
import { PriorityCard } from './components/PriorityCard';
import { RecommendationResults } from './components/RecommendationResults';
import {
  DEFAULT_PRIMARY_PRIORITY,
  DEFAULT_SURVEY_ALTERNATIVES,
} from './data/surveySeed';
import { useParallaxScroll } from './hooks/useParallaxScroll';
import { AlternativeRepository } from './repositories/AlternativeRepository';
import { SawCalculatorService } from './services/SawCalculatorService';
import type { AlternativeRecord, CriterionKey } from './types/spk';

export default function App() {
  const sawService = useMemo(() => new SawCalculatorService(), []);
  const repository = useMemo(() => new AlternativeRepository(), []);

  const { getLayerStyle } = useParallaxScroll();

  const [alternatives, setAlternatives] = useState<AlternativeRecord[]>(
    DEFAULT_SURVEY_ALTERNATIVES,
  );
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [primaryPriority, setPrimaryPriority] = useState<CriterionKey>(
    DEFAULT_PRIMARY_PRIORITY,
  );
  const [calculatedPriority, setCalculatedPriority] =
    useState<CriterionKey | null>(null);

  const hasCalculated = calculatedPriority !== null;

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

  const activeCalculationPriority = calculatedPriority ?? primaryPriority;

  const rankings = useMemo(
    () => sawService.calculateRankings(alternatives, activeCalculationPriority),
    [sawService, alternatives, activeCalculationPriority],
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

  const handleSelectPriority = (criterion: CriterionKey) => {
    setPrimaryPriority(criterion);
    setCalculatedPriority(null);
  };

  const handleCalculate = () => {
    setCalculatedPriority(primaryPriority);
    window.requestAnimationFrame(() => {
      const target = document.getElementById('hasil-rekomendasi');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleReset = () => {
    setPrimaryPriority(DEFAULT_PRIMARY_PRIORITY);
    setCalculatedPriority(null);
  };

  const handleJumpToPriority = () => {
    const el = document.getElementById('prioritas-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleViewDetail = (alternativeId: string) => {
    setDetailAlternativeId(alternativeId);
    if (!calculatedPriority) {
      setCalculatedPriority(primaryPriority);
    }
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
    if (view === 'compare' && rankings.length >= 2) {
      if (!compareLeftId) setCompareLeftId(rankings[0].alternative.id);
      if (!compareRightId) setCompareRightId(rankings[1].alternative.id);
    }
    if (view === 'detail' && !detailAlternativeId && rankings[0]) {
      setDetailAlternativeId(rankings[0].alternative.id);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrintPdf = () => {
    if (!calculatedPriority) {
      setCalculatedPriority(primaryPriority);
    }
    window.requestAnimationFrame(() => {
      window.print();
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF7] text-[#0F172A]">
      <Navbar
        activeView={activeView}
        hasCalculated={hasCalculated}
        onNavigate={handleNavigate}
      />

      <main className="flex-1 pb-16">
        {activeView === 'dashboard' && (
          <div id="view-dashboard">
            <HeroSection
              bgLayerStyle={getLayerStyle(0.15, 75)}
              circuitLayerStyle={getLayerStyle(0.28, 85)}
              maskLayerStyle={getLayerStyle(0.42, 120)}
              onJumpToPriority={handleJumpToPriority}
            />

            <PriorityCard
              primaryPriority={primaryPriority}
              onSelectPriority={handleSelectPriority}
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

      {hasCalculated && (
        <PrintSummarySheet
          primaryPriority={activeCalculationPriority}
          rankings={rankings}
        />
      )}
    </div>
  );
}
