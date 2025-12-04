import * as React from 'react';
import { Button } from '@components/ui/button';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@components/ui/carousel';
import { ChevronLeft, ChevronRight, Car } from 'lucide-react';
import type { IPhoto } from 'vehicles-types';
import { cn } from '@lib/utils';

type Props = {
  photos: IPhoto[];
  className?: string;
  visibleThumbs?: number;
  aspect?: string;
};

export default function VehicleGallery({
  photos,
  className,
  visibleThumbs = 4,
  aspect = '16/9',
}: Props) {
  const [selected, setSelected] = React.useState(0);
  const [heroApi, setHeroApi] = React.useState<CarouselApi | null>(null);
  const [thumbsApi, setThumbsApi] = React.useState<CarouselApi | null>(null);

  React.useEffect(() => {
    if (!heroApi) return;
    const onSelect = () => setSelected(heroApi.selectedScrollSnap());
    heroApi.on('select', onSelect);
    onSelect();
    return () => {
      heroApi.off?.('select', onSelect);
    };
  }, [heroApi]);

  React.useEffect(() => {
    if (!thumbsApi) return;
    const pageStart = Math.floor(selected / visibleThumbs) * visibleThumbs;
    thumbsApi.scrollTo(pageStart, true);
  }, [selected, visibleThumbs, thumbsApi]);

  const list = photos?.length ? photos : [{ id: 'placeholder', url: '' } as IPhoto];

  return (
    <div className={cn('w-full', className)}>
      <div className="relative bg-muted" style={{ aspectRatio: aspect }}>
        <Carousel setApi={setHeroApi} opts={{ loop: list.length > 1 }}>
          <CarouselContent>
            {list.map((p) => (
              <CarouselItem key={`hero-${p.id}`}>
                {p.url ? (
                  <img src={p.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full grid place-items-center text-muted-foreground">
                    <Car className="h-6 w-6" />
                  </div>
                )}
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {list.length > 1 && (
          <>
            <Button
              size="icon"
              variant="secondary"
              className="absolute left-2 top-1/2 -translate-y-1/2"
              onClick={() => heroApi?.scrollPrev()}
              aria-label="Poprzednie zdjęcie"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={() => heroApi?.scrollNext()}
              aria-label="Następne zdjęcie"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </>
        )}
      </div>

      {photos?.length > 1 && (
        <div className="p-3">
          <Carousel
            setApi={setThumbsApi}
            opts={{ align: 'start', containScroll: 'trimSnaps', slidesToScroll: visibleThumbs }}
          >
            <CarouselContent className="-ml-1.5">
              {photos.map((p, i) => (
                <CarouselItem
                  key={`thumb-${p.id}`}
                  className={cn('pl-2', visibleThumbs === 4 ? 'basis-1/4' : 'basis-1/3')}
                >
                  <button
                    type="button"
                    onClick={() => heroApi?.scrollTo(i, true)}
                    className={cn(
                      'relative overflow-hidden rounded border w-full aspect-[4/3] transition',
                      i === selected ? 'ring-2 ring-primary' : 'hover:opacity-90'
                    )}
                    aria-label={`Pokaż zdjęcie ${i + 1}`}
                  >
                    <img src={p.thumbUrl ?? p.url} alt="" className="h-full w-full object-cover" />
                  </button>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      )}
    </div>
  );
}
