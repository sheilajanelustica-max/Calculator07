var expression = "";      // what the user typed, e.g. "55+38×2"
var justEvaluated = false; // true right after pressing "="
var OPERATORS = ["+", "−", "×", "÷"];

var exprEl = document.getElementById("expr");
var resultEl = document.getElementById("result");

// Turn the typed text into math JavaScript understands and compute it
function evaluate(text) {
  var cleaned = text.replace(/[+−×÷.]+$/, "");   // drop trailing operator
  if (cleaned === "") return null;
  var js = cleaned.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/%/g, "/100");
  if (!/^[0-9+\-*/().\s]*$/.test(js)) return null; // safety check
  try {
    var value = Function('"use strict"; return (' + js + ')')();
    if (!isFinite(value)) return "Can't divide by 0";
    return String(parseFloat(value.toPrecision(12)));
  } catch (e) { return null; }
}

function render() {
  exprEl.innerHTML = expression.replace(/[+−×÷]/g, function (m) { return '<span class="op">' + m + '</span>'; });
  var hasOperator = /[+−×÷%]/.test(expression.replace(/\(−/g, "("));
  var r = hasOperator ? evaluate(expression) : null;
  resultEl.textContent = r === null ? "" : r;
}

function append(ch) {
  var isOp = OPERATORS.indexOf(ch) !== -1;
  if (justEvaluated) {
    if (!isOp && ch !== "%") expression = "";  // new number starts fresh
    justEvaluated = false;
  }
  var last = expression.slice(-1);
  if (isOp) {
    if (expression === "" && ch !== "−") return;
    if (OPERATORS.indexOf(last) !== -1) expression = expression.slice(0, -1); // replace operator
  }
  if (ch === "%" && (expression === "" || OPERATORS.indexOf(last) !== -1 || last === "%")) return;
  if (ch === ".") {
    var currentNumber = expression.split(/[+−×÷()%]/).pop();
    if (currentNumber.indexOf(".") !== -1) return;
    if (currentNumber === "") ch = "0.";
  }
  expression += ch;
  render();
}

function clearAll() { expression = ""; justEvaluated = false; render(); }

function backspace() {
  if (justEvaluated) { clearAll(); return; }
  expression = expression.slice(0, -1);
  render();
}

function toggleSign() {
  var m = expression.match(/\(−(\d*\.?\d+)\)$/);
  if (m) { expression = expression.slice(0, -m[0].length) + m[1]; }
  else {
    var n = expression.match(/(\d*\.?\d+)$/);
    if (n) expression = expression.slice(0, -n[0].length) + "(−" + n[0] + ")";
  }
  render();
}

function equals() {
  var r = evaluate(expression);
  if (r === null) return;
  if (r === "Can't divide by 0") { resultEl.textContent = r; return; }
  expression = r.replace("-", "−");
  justEvaluated = true;
  render();
  resultEl.textContent = "";
}

// Button clicks
document.querySelector(".keys").addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.v) append(b.dataset.v);
  else if (b.dataset.act === "clear") clearAll();
  else if (b.dataset.act === "back") backspace();
  else if (b.dataset.act === "sign") toggleSign();
  else if (b.dataset.act === "equals") equals();
});

// Keyboard support
document.addEventListener("keydown", function (e) {
  var k = e.key;
  if (/^[0-9.%]$/.test(k)) append(k);
  else if (k === "+") append("+");
  else if (k === "-") append("−");
  else if (k === "*" || k === "x") append("×");
  else if (k === "/") { e.preventDefault(); append("÷"); }
  else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); }
  else if (k === "Backspace") backspace();
  else if (k === "Escape" || k === "Delete") clearAll();
});

render();
