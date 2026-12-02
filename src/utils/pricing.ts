import type { Dish, LocalBeverage, Restaurant } from '../types';

export function getDishPrice(dish: Dish): number {
  if (typeof dish.price === 'number' && dish.price > 0) return dish.price;
  switch (dish.category) {
    case 'Antipasto / Lievitato':
      return 10;
    case 'Latticini':
      return 15;
    case 'Primo':
      return 16;
    case 'Piatto Unico':
      return 18;
    case 'Secondo':
      return 22;
    case 'Dolce':
      return 8;
    default:
      return 15;
  }
}

export function getBeveragePrice(beverage: LocalBeverage): number {
  if (typeof beverage.price === 'number' && beverage.price > 0) return beverage.price;
  switch (beverage.type) {
    case 'Vino DOC/DOCG':
      return 26;
    case 'Birra Artigianale':
      return 7;
    case 'Liquore / Amaro':
      return 6;
    case 'Analcolico Locale':
      return 4.5;
    default:
      return 18;
  }
}

export function getBeverageServingUnit(beverage: LocalBeverage): string {
  if (beverage.servingUnit) return beverage.servingUnit;
  switch (beverage.type) {
    case 'Vino DOC/DOCG':
      return 'Bottiglia 75cl';
    case 'Birra Artigianale':
      return 'Bottiglia 33cl';
    case 'Liquore / Amaro':
      return 'Bicchierino / Calice';
    case 'Analcolico Locale':
      return 'Bottiglia 25cl';
    default:
      return 'Bottiglia';
  }
}

export function getCopertoPrice(restaurant: Restaurant): number {
  if (typeof restaurant.copertoPrice === 'number') return restaurant.copertoPrice;
  if (restaurant.priceRange === '€€€') return 3.5;
  if (restaurant.priceRange === '€€') return 2.5;
  return 2.0;
}

export function getWaterBottlePrice(restaurant: Restaurant): number {
  if (typeof restaurant.waterBottlePrice === 'number') return restaurant.waterBottlePrice;
  return restaurant.priceRange === '€€€' ? 3.0 : 2.5;
}
