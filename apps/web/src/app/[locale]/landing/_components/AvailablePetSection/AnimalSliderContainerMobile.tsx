'use client';

import React, { Children, useEffect, useState } from 'react';
import { cn } from '@gitanimals/ui-tailwind';
import useEmblaCarousel from 'embla-carousel-react';

import { usePerspectiveTween } from '@/components/Slider/usePerspectiveTween';

import { sliderContainer } from '../MainSection/MainSlider.styles';
import { SliderArrowButton } from '../SliderArrowButton';

function AnimalSliderContainerMobile({ children }: { children: React.ReactNode }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: 'center' });
  usePerspectiveTween(emblaApi, { rotate: 0.5, scale: 0.2 });

  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);

  const isFirstPanel = currentPanelIndex === 0;
  const isLastPanel = Children.count(children) - 1 === currentPanelIndex;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setCurrentPanelIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on('select', onSelect).on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect).off('reInit', onSelect);
    };
  }, [emblaApi]);

  const moveToNextPanel = () => emblaApi?.scrollNext();
  const moveToPrevPanel = () => emblaApi?.scrollPrev();

  return (
    <div>
      <div className={cn(sliderContainer, 'slider-container')}>
        <SliderArrowButton
          className="mobile:bottom-0 mobile:left-[8px]"
          onClick={moveToPrevPanel}
          direction="prev"
          disabled={isFirstPanel}
        />
        <SliderArrowButton
          className="mobile:bottom-0 mobile:right-[8px]"
          onClick={moveToNextPanel}
          direction="next"
          disabled={isLastPanel}
        />
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {Children.map(children, (child, index) => (
              <div key={index} className="min-w-0 flex-[0_0_auto]">
                {child}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnimalSliderContainerMobile;
