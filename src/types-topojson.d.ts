// topojson packages ship without type declarations; the globe and the map script use them at
// build time only (src/components/FootprintMap.astro, scripts/make-us-map.mjs).
declare module 'topojson-client';
declare module 'topojson-simplify';
