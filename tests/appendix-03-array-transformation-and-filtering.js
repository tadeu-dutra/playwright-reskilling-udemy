/**
 * Coding Exercise 3:
 * Apply transformations and calculations to array elements, and filter elements based on a condition
 */

// You have an array called productPrices with various product prices.
const productPrices = [10, 20, 100, 200, 1000];
console.log(`productPrices: ${productPrices}`);

// Apply a 10% discount to all prices using the map method and store the results in a new array called discountedPrices.
const discountedPrices = productPrices.map(p => p - p*(10/100));
console.log(`discountedPrices: ${discountedPrices}`);

// Use the filter method to create a new array called affordableProducts containing only products priced below $50
const affordableProducts = discountedPrices.filter(p => p < 50);
console.log(`affordableProducts: ${affordableProducts}`)

// Calculate the total cost of all items in the affordableProducts array using the reduce method.
const totalCost = affordableProducts.reduce(function(acc, productPrice) {
    acc = acc + productPrice;
    return acc;
}, 0);

console.log(`totalCost: ${totalCost}`);

// Refactored code using chaining
const total = productPrices
    .map(p => p - p*(10/100))
    .filter(p => p < 50)
    .reduce(function(acc, p) { acc = acc + p; return acc}, 0);
console.log(`total: ${total}`);
