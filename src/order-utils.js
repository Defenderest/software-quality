export function calculateOrderTotal(price, quantity) {
    return price * quantity;
}

export function calculateOrderWithDelivery(total, shippingCost) {
    return total + shippingCost;
}
