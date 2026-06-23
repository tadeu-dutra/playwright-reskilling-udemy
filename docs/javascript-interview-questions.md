1. Can a Javascript object hold a function as a property? Explain with an example.

Yes. When a function is store inside an object, it is called a method. Here an example of a function's javascript object, as well as how it can be called.

Example:

```
let user = {
    name: "John",
    greet: function() {
        return `Hello, ${this.name}`;
    }
}
```

user.greet("John");



2. What are anonymous functions in Javascript? Define their syntax and implementation.

Anonymous functions are functions that do not have a name. They are commonly assigned to variables, passed as arguments to other functions, or used as callbacks.

a) Assigned to variables


```
const greet = function() {
    console.log("Hello!");
};

greet();
```

using arrow function

```
const greet = () => {
    console.log("Hello!");
};
```

b) Passed as arguments to other functions

```
function execute(operation) {
    operation();
}

execute(function() {
    console.log("Executing anonymous function...");
});
```

using arrow function

```
execute(() => {
    console.log("Executing anonymous function...");
});
```

c) Used as callbacks

```
A callback is a function that is executed later, usually after an event or asynchronous operation.

setTimeout(function() {
    console.log("Executed after 2 seconds");
}, 2000);
```

using arrow function

```
setTimeout(() => {
    console.log("Executed after 2 seconds");
}, 2000);
```

3. Where are the `push`, `pop`, `slice`, `shift`, and `unshift` methods when accessing array elements?

```
const fruits = ['apple', 'banana', 'date']

// add element in the begining of an array
// the opposite of push (which adds element in the end of an array)
fruits.unshift('Fig');

// remove first element of an array
// the opposite of pop (which removes element from the end of an array)
fruits.shift();

// remove an element of a specific position (by index)
const removedFruit = fruits.splice(1);
const removedDate = fruits.splice(1, 1);

4. Is Javascript Assynchonous

