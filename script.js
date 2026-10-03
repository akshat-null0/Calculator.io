
(function () {
  "use strict";

 
  if (window.__CALCULATOR_INITIALIZED__) {
    return;
  }
  window.__CALCULATOR_INITIALIZED__ = true;

  
  let currentInput = "0";
  let previousInput = null;
  let operator = null;
  let waitingForSecondOperand = false;
  let expressionHistory = "";
  let lastOperator = null;
  let lastSecondOperand = null;
  let justEvaluated = false;

  
  let lastAction = { type: null, value: null, time: 0 };
  function isDuplicateAction(type, value) {
    const now = performance.now();
    if (
      lastAction.type === type &&
      lastAction.value === value &&
      now - lastAction.time < 80
    ) {
      return true;
    }
    lastAction = { type, value, time: now };
    return false;
  }


  let displayScreen, displayMain, displayHistory;
  let clearBtn, signBtn, percentBtn, dotBtn, resultBtn;
  let opButtons = [];
  let numButtons = [];
  let hamBurger, overlay, mobileNav, drawerClose, hamburgerSvg;
  let themeToggle, themeIcon;
  let isSidebarOpen = false;


  function formatNumber(num) {
    if (num === null || num === undefined) return "";
    if (typeof num === "string") {
      if (num === "Error" || num === "Cannot divide by 0") return num;
      if (num.endsWith(".")) return num;
      if (num.includes(".") && num.endsWith("0")) return num;
      num = parseFloat(num);
    }
    if (isNaN(num)) return "Error";
    if (!isFinite(num)) return "Error";

    const absNum = Math.abs(num);
    if ((absNum >= 1e12 || (absNum > 0 && absNum < 1e-6)) && absNum !== 0) {
      return num.toExponential(6).replace("+", "");
    }

    const clean = parseFloat(num.toPrecision(12));
    const parts = clean.toString().split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }

  // Symbol Mapping for Expression Line
  function getOpSymbol(op) {
    switch (op) {
      case "+":
        return "+";
      case "-":
        return "−";
      case "*":
      case "x":
        return "×";
      case "/":
      case "÷":
        return "÷";
      default:
        return op;
    }
  }

  // Update Display Screens
  function updateDisplay() {
    let mainText = currentInput;

    if (currentInput !== "Cannot divide by 0" && currentInput !== "Error") {
      if (currentInput.endsWith(".")) {
        const intPart = currentInput.slice(0, -1);
        mainText = formatNumber(intPart) + ".";
      } else if (currentInput.includes(".")) {
        const [intPart, decPart] = currentInput.split(".");
        mainText = formatNumber(intPart) + "." + decPart;
      } else {
        mainText = formatNumber(currentInput);
      }
    }

    if (displayMain) {
      displayMain.textContent = mainText || "0";
    }
    if (displayHistory) {
      displayHistory.textContent = expressionHistory;
    }
    if (displayScreen && !displayMain) {
      displayScreen.textContent = mainText || "0";
    }

    // Dynamic Font Scaling for Long Numbers
    const targetElement = displayMain || displayScreen;
    if (targetElement) {
      const len = (mainText || "0").length;
      if (len > 13) {
        targetElement.style.fontSize = "1.35rem";
      } else if (len > 10) {
        targetElement.style.fontSize = "1.7rem";
      } else {
        targetElement.style.fontSize = "";
      }
    }

    // Operator Button Active State
    opButtons.forEach((btn) => {
      const btnOp =
        btn.getAttribute("data-op") ||
        (btn.id === "divide"
          ? "/"
          : btn.id === "multiply"
            ? "*"
            : btn.id === "minus"
              ? "-"
              : btn.id === "plus"
                ? "+"
                : null);

      if (operator && btnOp === operator && waitingForSecondOperand) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update Clear Button label
    if (clearBtn) {
      if (currentInput !== "0" && !waitingForSecondOperand && !justEvaluated) {
        clearBtn.textContent = "C";
      } else {
        clearBtn.textContent = "AC";
      }
    }
  }

  // Core Math Calculation
  function calculate(n1, op, n2) {
    if (isNaN(n1) || isNaN(n2)) return "Error";
    let res;
    switch (op) {
      case "+":
        res = n1 + n2;
        break;
      case "-":
        res = n1 - n2;
        break;
      case "*":
      case "x":
        res = n1 * n2;
        break;
      case "/":
      case "÷":
        if (n2 === 0) return "Cannot divide by 0";
        res = n1 / n2;
        break;
      default:
        return n2;
    }

    if (!isFinite(res) || isNaN(res)) return "Error";
    return parseFloat(res.toPrecision(12));
  }

  // Set Number
  function setNumber(num) {
    if (isDuplicateAction("num", num)) return;

    const numStr = String(num);

    if (currentInput === "Cannot divide by 0" || currentInput === "Error") {
      currentInput = numStr;
      previousInput = null;
      operator = null;
      waitingForSecondOperand = false;
      expressionHistory = "";
      updateDisplay();
      return;
    }

    if (justEvaluated && operator === null) {
      currentInput = numStr;
      justEvaluated = false;
      expressionHistory = "";
      updateDisplay();
      return;
    }

    if (waitingForSecondOperand) {
      currentInput = numStr;
      waitingForSecondOperand = false;
    } else {
      if (currentInput === "0") {
        currentInput = numStr;
      } else {
        const digitCount = currentInput.replace(/[^0-9]/g, "").length;
        if (digitCount < 15) {
          currentInput += numStr;
        }
      }
    }
    updateDisplay();
  }

  // Set Operator (+, -, *, /)
  function setOperator(op) {
    if (isDuplicateAction("op", op)) return;

    if (currentInput === "Cannot divide by 0" || currentInput === "Error") {
      clearAll();
      return;
    }

    const inputVal = parseFloat(currentInput);

    if (operator && waitingForSecondOperand) {
      operator = op;
      expressionHistory = `${formatNumber(previousInput)} ${getOpSymbol(operator)}`;
      updateDisplay();
      return;
    }

    if (previousInput === null) {
      previousInput = inputVal;
    } else if (operator) {
      const res = calculate(previousInput, operator, inputVal);
      if (typeof res === "string") {
        currentInput = res;
        previousInput = null;
        operator = null;
        waitingForSecondOperand = false;
        expressionHistory = "";
        updateDisplay();
        return;
      }
      currentInput = String(res);
      previousInput = res;
    }

    operator = op;
    waitingForSecondOperand = true;
    justEvaluated = false;
    expressionHistory = `${formatNumber(previousInput)} ${getOpSymbol(operator)}`;
    updateDisplay();
  }

  // Equals (=)
  function resultButton() {
    if (isDuplicateAction("result", null)) return;

    if (currentInput === "Cannot divide by 0" || currentInput === "Error") {
      clearAll();
      return;
    }

    const currentVal = parseFloat(currentInput);

    if (operator === null) {
      if (lastOperator !== null && lastSecondOperand !== null) {
        const res = calculate(currentVal, lastOperator, lastSecondOperand);
        if (typeof res === "string") {
          currentInput = res;
          previousInput = null;
          operator = null;
          waitingForSecondOperand = false;
          expressionHistory = "";
        } else {
          expressionHistory = `${formatNumber(currentVal)} ${getOpSymbol(lastOperator)} ${formatNumber(lastSecondOperand)} =`;
          currentInput = String(res);
          justEvaluated = true;
        }
        updateDisplay();
      }
      return;
    }

    const secondOperand = waitingForSecondOperand ? previousInput : currentVal;
    const res = calculate(previousInput, operator, secondOperand);

    if (typeof res === "string") {
      currentInput = res;
      previousInput = null;
      operator = null;
      waitingForSecondOperand = false;
      expressionHistory = "";
    } else {
      expressionHistory = `${formatNumber(previousInput)} ${getOpSymbol(operator)} ${formatNumber(secondOperand)} =`;
      lastOperator = operator;
      lastSecondOperand = secondOperand;
      currentInput = String(res);
      previousInput = null;
      operator = null;
      waitingForSecondOperand = false;
      justEvaluated = true;
    }

    updateDisplay();
  }

  // Clear All / Clear Entry
  function clearAll() {
    if (isDuplicateAction("clear", null)) return;

    if (clearBtn && clearBtn.textContent === "C" && !justEvaluated && currentInput !== "0") {
      currentInput = "0";
      updateDisplay();
      return;
    }

    currentInput = "0";
    previousInput = null;
    operator = null;
    waitingForSecondOperand = false;
    expressionHistory = "";
    lastOperator = null;
    lastSecondOperand = null;
    justEvaluated = false;
    updateDisplay();
  }

  // Input Decimal (.)
  function inputDecimal() {
    if (isDuplicateAction("dot", null)) return;

    if (
      currentInput === "Cannot divide by 0" ||
      currentInput === "Error" ||
      (justEvaluated && operator === null)
    ) {
      currentInput = "0.";
      justEvaluated = false;
      expressionHistory = "";
      waitingForSecondOperand = false;
      updateDisplay();
      return;
    }

    if (waitingForSecondOperand) {
      currentInput = "0.";
      waitingForSecondOperand = false;
      updateDisplay();
      return;
    }

    if (!currentInput.includes(".")) {
      currentInput += ".";
    }
    updateDisplay();
  }

  // Toggle Sign (±)
  function toggleSign() {
    if (isDuplicateAction("sign", null)) return;

    if (currentInput === "Cannot divide by 0" || currentInput === "Error") return;
    if (currentInput === "0") return;

    if (currentInput.startsWith("-")) {
      currentInput = currentInput.slice(1);
    } else {
      currentInput = "-" + currentInput;
    }
    updateDisplay();
  }

  // Percentage (%)
  function percentage() {
    if (isDuplicateAction("percent", null)) return;

    if (currentInput === "Cannot divide by 0" || currentInput === "Error") return;
    const val = parseFloat(currentInput);
    if (isNaN(val)) return;

    let res;
    if (
      previousInput !== null &&
      operator !== null &&
      (operator === "+" || operator === "-")
    ) {
      res = previousInput * (val / 100);
    } else {
      res = val / 100;
    }

    currentInput = String(parseFloat(res.toPrecision(12)));
    updateDisplay();
  }

  // Backspace (Delete last digit/operator)
  function backspace() {
    if (isDuplicateAction("backspace", null)) return;

    if (
      currentInput === "Cannot divide by 0" ||
      currentInput === "Error" ||
      justEvaluated
    ) {
      currentInput = "0";
      justEvaluated = false;
      updateDisplay();
      return;
    }

    if (waitingForSecondOperand) {
      operator = null;
      waitingForSecondOperand = false;
      currentInput = String(previousInput);
      previousInput = null;
      expressionHistory = "";
      updateDisplay();
      return;
    }

    if (currentInput.length > 1) {
      if (currentInput.length === 2 && currentInput.startsWith("-")) {
        currentInput = "0";
      } else {
        currentInput = currentInput.slice(0, -1);
      }
    } else {
      currentInput = "0";
    }
    updateDisplay();
  }

  // Button Press Visual Animation Helper
  function animateButtonPress(selector) {
    const btn = document.querySelector(selector);
    if (btn) {
      btn.classList.add("pressed");
      setTimeout(() => btn.classList.remove("pressed"), 120);
    }
  }

  // Sidebar / Mobile Navigation Controls
  function toggleSideBar() {
    isSidebarOpen = !isSidebarOpen;
    const hamburgerBtn = document.getElementById("hamburgerBtn");

    if (isSidebarOpen) {
      if (mobileNav) mobileNav.classList.add("show");
      if (overlay) overlay.classList.add("show");
      if (hamburgerSvg) hamburgerSvg.classList.add("active");
      if (hamburgerBtn) hamburgerBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    } else {
      if (mobileNav) mobileNav.classList.remove("show");
      if (overlay) overlay.classList.remove("show");
      if (hamburgerSvg) hamburgerSvg.classList.remove("active");
      if (hamburgerBtn) hamburgerBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
  }

  // Initialize DOM Binding
  function init() {
    displayScreen = document.getElementById("displayScreen");
    displayMain = document.getElementById("displayMain");
    displayHistory = document.getElementById("displayHistory");

    clearBtn = document.getElementById("clearAll");
    signBtn = document.getElementById("changeSign");
    percentBtn = document.getElementById("modular");
    dotBtn = document.getElementById("dot");
    resultBtn = document.getElementById("result");

    opButtons = Array.from(document.querySelectorAll(".btn-op, [data-op]"));
    numButtons = Array.from(document.querySelectorAll(".btn-num, [data-num]"));

    hamBurger = document.getElementById("hamburger-main");
    overlay = document.getElementById("overlay");
    mobileNav = document.getElementById("hamburgerNavigation");
    drawerClose = document.getElementById("sidebarClose");
    hamburgerSvg = document.querySelector(".hamburger");

    themeToggle = document.getElementById("themeToggle");
    themeIcon = document.getElementById("themeIcon");

    // Clean up any inline onclick attributes from calculator buttons to guarantee no double firing
    document.querySelectorAll(".calculator button").forEach((btn) => {
      btn.removeAttribute("onclick");
    });

    // Click Listeners
    if (clearBtn) clearBtn.addEventListener("click", clearAll);
    if (signBtn) signBtn.addEventListener("click", toggleSign);
    if (percentBtn) percentBtn.addEventListener("click", percentage);
    if (dotBtn) dotBtn.addEventListener("click", inputDecimal);
    if (resultBtn) resultBtn.addEventListener("click", resultButton);

    numButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const num = btn.getAttribute("data-num") || btn.textContent.trim();
        if (num !== null && !isNaN(Number(num))) {
          setNumber(Number(num));
        }
      });
    });

    opButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const op = btn.getAttribute("data-op");
        if (op) setOperator(op);
      });
    });

    // Keyboard Event Listener
    document.addEventListener("keydown", (e) => {
      // Do not hijack typing in search inputs or editable areas
      const activeTag = document.activeElement ? document.activeElement.tagName : "";
      if (
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        (document.activeElement && document.activeElement.isContentEditable)
      ) {
        return;
      }

      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        setNumber(Number(e.key));
        animateButtonPress(`[data-num="${e.key}"]`);
      } else if (e.key === ".") {
        e.preventDefault();
        inputDecimal();
        animateButtonPress("#dot");
      } else if (e.key === "+" || e.key === "-") {
        e.preventDefault();
        setOperator(e.key);
        animateButtonPress(`[data-op="${e.key}"]`);
      } else if (e.key === "*") {
        e.preventDefault();
        setOperator("*");
        animateButtonPress(`[data-op="*"]`);
      } else if (e.key === "/") {
        e.preventDefault();
        setOperator("/");
        animateButtonPress(`[data-op="/"]`);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        resultButton();
        animateButtonPress("#result");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (isSidebarOpen) {
          toggleSideBar();
        } else {
          clearAll();
          animateButtonPress("#clearAll");
        }
      } else if (e.key === "%") {
        e.preventDefault();
        percentage();
        animateButtonPress("#modular");
      }
    });

    // Sidebar Event Listeners
    if (hamBurger) hamBurger.addEventListener("click", toggleSideBar);
    if (overlay) overlay.addEventListener("click", toggleSideBar);
    if (drawerClose) drawerClose.addEventListener("click", toggleSideBar);

    document.querySelectorAll(".hamburgerNavigation a").forEach((link) => {
      link.addEventListener("click", () => {
        if (isSidebarOpen) toggleSideBar();
      });
    });

    // Theme Switcher & Storage
    if (themeToggle) {
      const savedTheme = localStorage.getItem("calculator_theme");
      if (savedTheme === "light") {
        document.body.classList.add("light-theme");
      }

      const handleThemeToggle = () => {
        document.body.classList.toggle("light-theme");
        const isLight = document.body.classList.contains("light-theme");
        localStorage.setItem("calculator_theme", isLight ? "light" : "dark");
      };

      themeToggle.addEventListener("click", handleThemeToggle);
      themeToggle.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleThemeToggle();
        }
      });
    }

    // Search button focus
    const searchBtn = document.getElementById("searchBtn");
    const searchInput = document.getElementById("calcSearchInput");
    if (searchBtn && searchInput) {
      const handleSearchClick = () => {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
      };
      searchBtn.addEventListener("click", handleSearchClick);
      searchBtn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSearchClick();
        }
      });
    }

    // Quick tag chips to populate search
    document.querySelectorAll(".tag-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (searchInput) {
          searchInput.value = chip.textContent.trim();
          searchInput.focus();
        }
      });
    });

    // Initial render
    updateDisplay();
  }

  // Expose global methods for backward compatibility
  window.setNumber = setNumber;
  window.setOperator = setOperator;
  window.resultButton = resultButton;
  window.result = resultButton;
  window.clearAll = clearAll;
  window.inputDecimal = inputDecimal;
  window.toggleSign = toggleSign;
  window.percentage = percentage;
  window.backspace = backspace;
  window.toggleSideBar = toggleSideBar;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();