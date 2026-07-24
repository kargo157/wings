/**
 * Fuel-cost estimation is computed by the API (wings-api) — the single source of
 * truth — and returned on poultry orders (distanceKm, fuelCostPerKm,
 * estimatedFuelCost, fuelRateSource) and poultry stats (totalDistanceKm,
 * totalEstimatedFuelCost, avgFuelCostPerKm). The frontend only displays them.
 *
 * This module keeps the shared accent so fuel figures read consistently with the
 * Fuel & Maintenance page's two-tone system.
 */
export const FUEL_AMBER = '#F59E0B';
