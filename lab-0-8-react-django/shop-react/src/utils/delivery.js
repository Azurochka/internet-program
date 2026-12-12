export const FREE_DELIVERY_FROM = 10000

export function leftToFreeDelivery(total) {
  return Math.max(0, FREE_DELIVERY_FROM - total)
}
