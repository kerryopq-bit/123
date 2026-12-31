import { memo } from 'react';
import type { UIStrings } from '../data/translations';
import type { HotelPlace, LocaleCode } from '../types/guide';
import { PlaceCard } from './PlaceCard';

interface PlacesGridProps {
  places: HotelPlace[];
  locale: LocaleCode;
  t: UIStrings;
}

/**
 * Memoized grid wrapping all 82 neighborhood place cards so chat updates,
 * incoming ticket alerts, toast banners, and modal state changes never
 * trigger costly card re-renders.
 */
export const PlacesGrid = memo(function PlacesGrid({
  places,
  locale,
  t,
}: PlacesGridProps) {
  return (
    <div
      data-testid="places-grid"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
    >
      {places.map((place, index) => (
        <PlaceCard
          key={place.id}
          place={place}
          locale={locale}
          t={t}
          index={index}
        />
      ))}
    </div>
  );
});
