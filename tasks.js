/**
 * ============================================
 * Модуль tasks.js
 * Хранит массив задач для тьютора
 * ============================================
 */

const tasks = [
    {
        id: 1,
        title: "Вывод на экран",
        description: "Напишите код, который выводит на экран текст 'Hello, World!'",
        hint: "Используйте функцию console.log() для вывода текста",
        expectedCode: ["console.log('Hello, World!')", 'console.log("Hello, World!")'],
        difficulty: "beginner"
    },
    {
        id: 2,
        title: "Переменные и сложение",
        description: "Объявите две переменные a и b со значениями 5 и 3, затем выведите их сумму",
        hint: "Создайте переменные с помощью let или const, затем используйте оператор +",
        expectedCode: ["let a = 5; let b = 3; console.log(a + b);", "const a = 5, b = 3; console.log(a + b);"],
        difficulty: "beginner"
    },
    {
        id: 3,
        title: "Условный оператор",
        description: "Напишите код, который проверяет: если число x больше 10, вывести 'Больше', иначе вывести 'Меньше или равно'",
        hint: "Используйте if...else для проверки условия",
        expectedCode: ["if (x > 10) { console.log('Больше'); } else { console.log('Меньше или равно'); }"],
        difficulty: "intermediate"
    },
    {
        id: 4,
        title: "Цикл for",
        description: "Напишите цикл for, который выводит числа от 0 до 4",
        hint: "for (let i = 0; i < 5; i++) { ... }",
        expectedCode: ["for (let i = 0; i < 5; i++) { console.log(i); }"],
        difficulty: "intermediate"
    },
    {
        id: 5,
        title: "Функция",
        description: "Создайте функцию greet(name), которая принимает имя и возвращает приветствие 'Привет, {name}!'",
        hint: "Используйте return для возврата значения",
        expectedCode: ["function greet(name) { return 'Привет, ' + name + '!'; }"],
        difficulty: "intermediate"
    },
    {
        id: 6,
        title: "Массивы",
        description: "Создайте массив с числами [1, 2, 3] и выведите второй элемент (индекс 1)",
        hint: "Массивы индексируются с 0",
        expectedCode: ["let arr = [1, 2, 3]; console.log(arr[1]);"],
        difficulty: "beginner"
    },
    {
        id: 7,
        title: "Объекты",
        description: "Создайте объект person с полями name: 'Анна' и age: 25, выведите имя",
        hint: "Обращайтесь к свойствам через точку или скобки",
        expectedCode: ["let person = { name: 'Анна', age: 25 }; console.log(person.name);"],
        difficulty: "intermediate"
    }
];

function getTaskById(id) {
    return tasks.find(task => task.id === id) || null;
}

function getAllTasks() {
    return tasks;
}

function getTaskCount() {
    return tasks.length;
}

window.getTaskById = getTaskById;
window.getAllTasks = getAllTasks;
window.getTaskCount = getTaskCount;

if (typeof tasks !== 'undefined') {
    console.log('tasks.js загружен, задач: ' + tasks.length);
} else {
    console.error('ОШИБКА: tasks не загружены!');
}