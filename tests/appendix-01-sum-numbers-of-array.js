/**
 * Coding Exercise 1:
 * This Coding exercise helps you to understand how to go over each element of Array index and have comparision checks
 */

// Create an array called expenses that contains at least 5 different expense amounts.
const expenses = [
    { 'amount': 10 },
    { 'amount': 20 },
    { 'amount': 100 },
    { 'amount': 200 },
    { 'amount': 1000 }
];

// Calculate the total expenses by summing all the elements of the array.
const total_amount = expenses.reduce(function(acc, expense) {
    acc = acc + expense.amount;
    return acc;
}, 0);
console.log(`Total Amount: ${total_amount}`);

// Find the highest and lowest individual expenses within the array.
const highestExpensive = expenses.reduce(function(max, expense) {
    return expense.amount > max ? expense.amount : max;
}, expenses[0].amount);
console.log(`highestExpensive: ${highestExpensive}`);

const lowestExpense = expenses.reduce(function(min, expense) {
    return expense.amount < min ? expense.amount : min;
}, expenses[0].amount);
console.log(`lowestExpense: ${lowestExpense}`);