/**
 * 1. Can a Javascript object hold a function as a property?
 * 
 * Yes. When a function is stored inside an object, it is called a method.
 */
const personRegularFn = {
    name: 'a regular function',
    greet: function () {
        return `Hello, I'm using ${this.name}`;
    }
}
console.log(personRegularFn.greet());

// Extra: example to illustrate the use of arrow function instead of a regular one
class Person {
    constructor() {
        this.name = 'an arrow function';
        this.greet = () => {
            return `Hello, I'm using ${this.name}`;
        };
    }
}
const personArrowFn = new Person();
console.log(personArrowFn.greet());
