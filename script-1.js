let value1 = "0";
let value2 = "";
let operator = "";

 

const hamBurger = document.getElementById("hamburger-main");

const overlay = document.getElementById("overlay");

const mobileNav = document.getElementById("hamburgerNavigation");

const displayScreen = document.getElementById("displayScreen");

const resultButton = document.getElementById("result");

const clearButton = document.getElementById("clearAll");

const changeSign = document.getElementById("changeSign");

const setNumber = (num) => {
  if (operator === "") {
    value1 = String(value1) === "0" ? String(num) : value1 + String(num);
    displayScreen.innerText = value1;
  } else {
    value2 = value2.toString() === "0" ? String(num) : value2 + num.toString();
    displayScreen.innerText = value1 + operator + value2;
  }
};

document.addEventListener("keydown", (keyNum) => {
  if (Number(keyNum.key) * 0 === 0) {
    setNumber(keyNum.key);
  }
  if (keyNum.key === "+") {
    setOperator(keyNum.key);
  }
  if (keyNum.key === "-") {
    setOperator(keyNum.key);
  }
  if (keyNum.key === "*") {
    setOperator(keyNum.key);
  }
  if (keyNum.key === "/") {
    setOperator(keyNum.key);
  }
  if (keyNum.key === "Enter") {
    result();
  }
  if (keyNum.key === "Escape") {
    clearAll();
  }

  if (keyNum.key === "Backspace") {
    keyNum.preventDefault();
    if (value2.length > 0) {
      value2 = value2.slice(0, -1);
    } else if (operator.length > 0) {
      operator = "";
    } else if (value1.length > 0) {
      value1 = value1.slice(0, value1.length - 1);
    } else if (result.length > 0) {
      result = result.slice(0, -1);
    } else {
      value1 = "0";
    }
    displayScreen.innerText = value1 + operator + value2;
  }

  console.log(keyNum.key);
});

const setOperator = (op) => {
  if (op === "+") {
    operator = "+";
    displayScreen.innerText = value1 + operator;
  }
  if (op === "-") {
    operator = "-";
    displayScreen.innerText = value1 + operator;
  }
  if (op === "*") {
    operator = "x";
    displayScreen.innerText = value1 + operator;
  }
  if (op === "/") {
    operator = "÷";
    displayScreen.innerText = value1 + operator;
  }
};

const result = () => {
  if (operator === "+") {
    displayScreen.innerText = Number(value1) + Number(value2);
    value1 = Number(value1) + Number(value2);
    value2 = 0;
  }
  if (operator === "-") {
    displayScreen.innerText = Number(value1) - Number(value2);
    value1 = Number(value1) - Number(value2);
    value2 = 0;
  }
  if (operator === "*") {
    displayScreen.innerText = Number(value1) * Number(value2);
    value1 = Number(value1) * Number(value2);
    value2 = 0;
  }
  if (operator === "÷") {
    displayScreen.innerText = Number(value1) / Number(value2);
    value1 = Number(value1) / Number(value2);
    value2 = 0;
  }
};

resultButton.addEventListener("click", () => {
  result();
});
const clearAll = () => {
  value1 = "0";
  value2 = "";
  operator = "";
  displayScreen.innerText = "0";
};
clearButton.addEventListener("click", () => {
  event.preventDefault();
  clearAll();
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
