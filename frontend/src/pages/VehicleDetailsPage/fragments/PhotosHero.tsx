import { useEffect, useState, useCallback } from 'react';
import { Button } from '@components/ui/button';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@components/ui/carousel';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@lib/utils';

type Photo = { id: string; url: string; thumbUrl?: string };

const VISIBLE = 4;

export default function PhotosHero({
  photos,
  titleAlt,
  className,
}: {
  photos: Photo[];
  titleAlt?: string;
  className?: string;
}) {
  const [selected, setSelected] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const [heroApi, setHeroApi] = useState<CarouselApi | null>(null);
  const [thumbsApi, setThumbsApi] = useState<CarouselApi | null>(null);

  useEffect(() => {
    if (!heroApi) return;
    const onSelect = () => setSelected(heroApi.selectedScrollSnap());
    heroApi.on('select', onSelect);
    onSelect();
    return () => {
      heroApi.off?.('select', onSelect);
    };
  }, [heroApi]);

  useEffect(() => {
    if (!thumbsApi) return;
    const pageStart = Math.floor(selected / VISIBLE) * VISIBLE;
    thumbsApi.scrollTo(pageStart, true);
  }, [selected, thumbsApi]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowLeft') heroApi?.scrollPrev();
      if (e.key === 'ArrowRight') heroApi?.scrollNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, heroApi]);

  const goTo = useCallback(
    (i: number) => {
      setSelected(i);
      heroApi?.scrollTo(i, true);
    },
    [heroApi]
  );

  const prev = useCallback(() => heroApi?.scrollPrev(), [heroApi]);
  const next = useCallback(() => heroApi?.scrollNext(), [heroApi]);

  if (!photos?.length) return null;

  return (
    <div className={cn('space-y-0 mb-3', className)}>
      <div className="relative">
        <Carousel
          setApi={setHeroApi}
          opts={{ align: 'start', loop: photos.length > 1 }}
          className="group"
        >
          <CarouselContent>
            {photos.map((p) => (
              <CarouselItem key={`hero-${p.id}`}>
                <button
                  type="button"
                  className="w-full overflow-hidden rounded bg-muted cursor-zoom-in aspect-video"
                  onClick={() => setLightbox(true)}
                  aria-label="Powiększ zdjęcie"
                >
                  <img
                    src={p.url}
                    alt={titleAlt || 'Zdjęcie pojazdu'}
                    className="h-full w-full object-cover"
                    decoding="async"
                    draggable={false}
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>

          {photos.length > 1 && (
            <>
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto"
                onClick={prev}
                aria-label="Poprzednie zdjęcie"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto"
                onClick={next}
                aria-label="Następne zdjęcie"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </>
          )}
        </Carousel>
      </div>

      {photos.length > 1 && (
        <Carousel
          setApi={setThumbsApi}
          opts={{
            align: 'start',
            containScroll: 'trimSnaps',
            slidesToScroll: VISIBLE,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-1.5 pt-1">
            {photos.map((p, i) => (
              <CarouselItem key={`thumb-${p.id}`} className="basis-1/4 pl-2">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className={cn(
                    'relative overflow-hidden rounded border transition-opacity w-full ring-2 ring-transparent',
                    'aspect-[4/3]',
                    i === selected ? 'ring-2 ring-primary' : 'hover:opacity-90'
                  )}
                  aria-label={`Pokaż zdjęcie ${i + 1}`}
                >
                  <img
                    src={p.thumbUrl ?? p.url}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            onClick={() => setLightbox(false)}
          >
            <motion.img
              key={photos[selected].id}
              src={photos[selected].url}
              alt={titleAlt || 'Podgląd zdjęcia'}
              className="max-h-[90vh] max-w-[90vw] rounded-md shadow-xl"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={(e) => e.stopPropagation()}
              draggable={false}
            />
            {photos.length > 1 && (
              <>
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                  aria-label="Poprzednie zdjęcie"
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                  aria-label="Następne zdjęcie"
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}
            <Button
              type="button"
              size="icon"
              variant="secondary"
              className="absolute top-4 right-4"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox(false);
              }}
              aria-label="Zamknij"
            >
              <X className="h-5 w-5" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
