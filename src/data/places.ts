import type { HotelPlace } from '../types/guide';
import { ATTRACTIONS_PLACES } from './placesAttractions';
import { ESSENTIALS_PLACES } from './placesEssentials';
import { FOOD_PLACES } from './placesFood';
import { MUST_VISIT_PLACES } from './placesMustVisit';

/**
 * Centralized location array for Ferrary Hotel Taipei Guide (86 total spots).
 * All places are exported through PLACES_DATA below, organized in 4 easy-to-edit modules:
 * - src/data/placesFood.ts        (34 Food & Dining spots)
 * - src/data/placesAttractions.ts (20 Attractions & Malls)
 * - src/data/placesEssentials.ts  (20 Local Essentials)
 * - src/data/placesMustVisit.ts   (12 Taipei Must-Visit spots)
 *
 * Opening-period presets live in:
 * - src/data/placeHours.ts        (General periods; verify live hours via Google Maps)
 */
export const PLACES_DATA: HotelPlace[] = [
  ...FOOD_PLACES,
  ...ATTRACTIONS_PLACES,
  ...ESSENTIALS_PLACES,
  ...MUST_VISIT_PLACES,
];
