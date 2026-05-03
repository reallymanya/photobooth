// Film-stock filter presets backed by procedural HALD CLUTs.
// `grain` is a 0-1 intensity used both for the live preview overlay and the
// strip composition — bumped for retro / grainy filters.

import type { LutKey } from './luts'

export type FilterKey = LutKey

export const FILTERS: Record<
  FilterKey,
  { label: string; subtitle: string; grain: number }
> = {
  none:      { label: 'Original',  subtitle: 'No filter',           grain: 0.05 },
  portra:    { label: 'Portra',    subtitle: 'Warm skin, soft',     grain: 0.07 },
  fuji400h:  { label: 'Fuji 400H', subtitle: 'Airy & pink',         grain: 0.07 },
  gold:      { label: 'Gold',      subtitle: 'Sunny vibrance',      grain: 0.08 },
  cinestill: { label: 'Cinestill', subtitle: 'Tungsten halation',   grain: 0.12 },
  polaroid:  { label: 'Polaroid',  subtitle: 'Faded retro',         grain: 0.14 },
  cpm35:     { label: 'CPM 35',    subtitle: 'Vintage 35mm grit',   grain: 0.20 },
  trix:      { label: 'Tri-X',     subtitle: 'Gritty B&W',          grain: 0.22 },
  hp5:       { label: 'HP5 B&W',   subtitle: 'Punchy black & white',grain: 0.10 },
}

export const FILTER_ORDER: FilterKey[] = [
  'none',
  'portra',
  'fuji400h',
  'gold',
  'cinestill',
  'polaroid',
  'cpm35',
  'trix',
  'hp5',
]
