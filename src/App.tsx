import { useCallback, useEffect, useState } from 'react';
import { SLIDES } from './data/slides';
import { TopBar } from './components/TopBar';
import { SlideIndexModal, SlideNavigator } from './components/SlideNavigator';
import { CatalogueSlides } from './components/CatalogueSlides';

export default function App() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [indexOpen, setIndexOpen] = useState(false);

  const scrollToSlide = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, index));
    const target = document.getElementById(SLIDES[clamped].id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSlide(clamped);
    }
  }, []);

  // Track which of the 18 slides is currently visible in the viewport
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('section[data-slide-index]')
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIndex = -1;
        let bestRatio = 0;

        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const idx = Number(entry.target.getAttribute('data-slide-index'));
            if (!Number.isNaN(idx)) {
              bestRatio = entry.intersectionRatio;
              bestIndex = idx;
            }
          }
        }

        if (bestIndex !== -1) {
          setActiveSlide(bestIndex);
        }
      },
      {
        rootMargin: '-15% 0px -30% 0px',
        threshold: [0.15, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Support keyboard PageUp/PageDown slide navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (indexOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'PageDown') {
        e.preventDefault();
        scrollToSlide(activeSlide + 1);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        scrollToSlide(activeSlide - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlide, indexOpen, scrollToSlide]);

  return (
    <div className="min-h-screen bg-[#FAF5EC] text-[#2A0A0B]">
      <TopBar
        onJumpToSlide={scrollToSlide}
        onOpenIndex={() => setIndexOpen(true)}
      />

      <SlideNavigator
        activeSlide={activeSlide}
        onJumpToSlide={scrollToSlide}
        onOpenIndex={() => setIndexOpen(true)}
      />

      <SlideIndexModal
        isOpen={indexOpen}
        activeSlide={activeSlide}
        onClose={() => setIndexOpen(false)}
        onSelectSlide={scrollToSlide}
      />

      <main>
        <CatalogueSlides onJumpToSlide={scrollToSlide} />
      </main>
    </div>
  );
}
