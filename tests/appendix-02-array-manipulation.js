/**
 * Coding Exercise 2:
 * Get hands on how to Manipulate an array of strings (add, remove, sort)
 */

// Create an array named studentNames with the names of your students.
const studentNames = ['ozzy', 'iomi', 'butler', 'ward'];
console.log(`Original array: ${studentNames}`);

// Add a new student name to the beginning of the array.
studentNames.unshift('dio');

// Remove the last student name from the array.
studentNames.pop();

// Alphabetize the student names within the array.
studentNames.sort();

console.log(`Manipulated array: ${studentNames}`);