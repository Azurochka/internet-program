const PROMO_CODE = 'STUDENT10'
const PROMO_PERCENT = 10

export function isValidPromo(code) {
  return code.trim().toUpperCase() === PROMO_CODE
}

// единственное место, где считается скидка: и в форме, и в placeOrder
export function getDiscount(total, code) {
  return isValidPromo(code) ? Math.round((total * PROMO_PERCENT) / 100) : 0
}
