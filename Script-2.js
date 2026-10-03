// setting variables

let value1 = "0";
let value2 = "";
let operator = "";
let isSidebarOpen = false;

// getting HTML elements to js

const display = document.getElementById("displayScreen");
const AC = document.getElementById("clearAll");
const changeSign = document.getElementById("changeSign");
const percentageSign = document.getElementById("modular");
const result = document.getElementById("result");
const decimal = document.getElementById("dot");
const hamBurger = document.getElementById("hamburger-main");
const overlay = document.getElementById("overlay");
const mobileNav = document.getElementById("hamburgerNavigation");

// all functions

const setNumber = (num) => {
  if (operator === "") {
    value1 = String(value1) === "0" ? String(num) : value1 + String(num);
    display.innerText = `${value1}`;
  } else {
    value2 = String(value2) === "0" ? String(num) : value2 + String(num);
    display.innerText = `${value1}${operator}${value2}`;
  }
};

const setOperator = (op) => {
  operator = op;

  if (op === "*") operator = "x";
  if (op === "/") operator = "÷";

  
  displayScreen.innerText = value1 + operator;
};

const resultButton = () => {
  if (!operator || value2 === "") return;

  let answer;
  if (operator === "+") answer = Number(value1) + Number(value2);
  if (operator === "-") answer = Number(value1) - Number(value2);
  if (operator === "x") answer = Number(value1) * Number(value2);
  if (operator === "÷") answer = Number(value1) / Number(value2);

  display.innerText = answer;
  value1 = String(answer);
  value2 = "";
  operator = "";
};
const clearAll = () => {
  value1 = "0";
  value2 = "";
  operator = "";

  display.innerText = value1;
};

// event listener

AC.addEventListener("click", () => {
  clearAll();
});

document.addEventListener("keydown", (keyEvent) => {
  keyEvent.preventDefault();
  if (Number(keyEvent.key) * 0 === 0) {
    setNumber(keyEvent.key);
  }
  if (["+", "-", "*", "/"].includes(keyEvent.key)) {
    setOperator(keyEvent.key);
  }
  if (keyEvent.key === "Backspace") {
    if (value2.length > 0) {
      value2 = value2.slice(0, -1);
    } else if (operator !== "") {
      operator = "";
    } else if (value1.length > 1) {
      value1 = value1.slice(0, -1);
    } else {
      value1 = "0";
    }
    display.innerText = `${value1}${operator}${value2}`;
  }
  if (keyEvent.key === "Enter") {
    resultButton();
  }
  if (keyEvent.key === ".") {
  }
  if (keyEvent.key === "Escape") {
    clearAll();
  }

  console.log(keyEvent.key);
});

const toggleSideBar = () => {
  isSidebarOpen = !isSidebarOpen;

  if (isSidebarOpen) {
    mobileNav.classList.add("show");
    overlay.classList.add("show");
    hamBurger.querySelector(".hamburger").classList.add("active");
  } else {
    mobileNav.classList.remove("show");
    overlay.classList.remove("show");
    hamBurger.querySelector(".hamburger").classList.remove("active");
  }
};

hamBurger.addEventListener("click", toggleSideBar);

overlay.addEventListener("click", toggleSideBar);
