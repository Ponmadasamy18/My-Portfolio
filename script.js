/* STUDENT EXPENSE TRACKER — SCRIPT */

// Elements
const expenseForm = document.getElementById("expenseForm");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");

const totalExpense = document.getElementById("totalExpense");
const monthlyExpense = document.getElementById("monthlyExpense");
const transactionCount = document.getElementById("transactionCount");

const expenseContainer = document.getElementById("expenseContainer");
const noExpense = document.getElementById("noExpense");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

const budgetInput = document.getElementById("budgetInput");
const saveBudgetBtn = document.getElementById("saveBudgetBtn");
const budgetAmount = document.getElementById("budgetAmount");
const budgetSpent = document.getElementById("budgetSpent");
const budgetRemaining = document.getElementById("budgetRemaining");
const budgetAlert = document.getElementById("budgetAlert");

const clearModal = document.getElementById("clearModal");
const cancelClearBtn = document.getElementById("cancelClearBtn");
const confirmClearBtn = document.getElementById("confirmClearBtn");

// Data
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let monthlyBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

const CATEGORY_ICONS = { Food: "🍔", Travel: "🚌", Education: "📚", Shopping: "🛍️", Other: "📦" };

// Date setup
const today = new Date();
const todayString = toDateString(today);
dateInput.max = todayString;
if (!dateInput.value) dateInput.value = todayString;

function toDateString(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function saveBudgetToStorage() {
  localStorage.setItem("monthlyBudget", monthlyBudget);
}

function refreshAll() {
  updateSummary();
  displayExpenses();
  updateBudget();
}

// Add expense
expenseForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;
  const description = descriptionInput.value.trim();

  if (amount <= 0) return alert("Please enter a valid amount.");
  if (!category) return alert("Please select a category.");
  if (date > todayString) {
    alert("Future dates are not allowed.");
    dateInput.value = todayString;
    return;
  }

  expenses.push({ id: Date.now(), amount, category, date, description });
  saveExpenses();

  expenseForm.reset();
  dateInput.value = todayString;

  refreshAll();
});

// Summary
function updateSummary() {
  const now = new Date();
  const todayDate = toDateString(now);
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  let todayTotal = 0;
  let monthTotal = 0;

  expenses.forEach(function (expense) {
    if (expense.date === todayDate) todayTotal += Number(expense.amount);

    const d = new Date(expense.date + "T00:00:00");
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      monthTotal += Number(expense.amount);
    }
  });

  totalExpense.textContent = `₹${todayTotal}`;
  monthlyExpense.textContent = `₹${monthTotal}`;
  transactionCount.textContent = expenses.length;
}

// Display expenses
function displayExpenses() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedCategory = filterCategory.value;

  expenseContainer.innerHTML = "";

  const filteredExpenses = expenses.filter(function (expense) {
    const matchesSearch =
      expense.description.toLowerCase().includes(searchTerm) ||
      expense.category.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === "All" || expense.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (filteredExpenses.length === 0) {
    noExpense.style.display = "block";
    expenseContainer.appendChild(noExpense);
    return;
  }

  noExpense.style.display = "none";

  filteredExpenses
    .sort((a, b) => b.id - a.id)
    .forEach(function (expense) {
      const icon = CATEGORY_ICONS[expense.category] || "📦";

      const expenseItem = document.createElement("div");
      expenseItem.className = "expense-item";
      expenseItem.innerHTML = `
        <div class="expense-icon">${icon}</div>
        <div class="expense-details">
          <h3>${escapeHTML(expense.description)}</h3>
          <p>${escapeHTML(expense.category)}</p>
          <span>${formatDate(expense.date)}</span>
        </div>
        <div class="expense-right">
          <strong>₹${Number(expense.amount)}</strong>
          <button class="delete-btn" onclick="deleteExpense(${expense.id})" title="Delete expense">🗑️</button>
        </div>
      `;

      expenseContainer.appendChild(expenseItem);
    });
}

// Delete expense
function deleteExpense(id) {
  const expense = expenses.find((item) => item.id === id);
  if (!expense) return;

  if (!confirm(`Delete ₹${expense.amount} expense?`)) return;

  expenses = expenses.filter((item) => item.id !== id);
  saveExpenses();
  refreshAll();
}

// Search & filter
searchInput.addEventListener("input", displayExpenses);
filterCategory.addEventListener("change", displayExpenses);

// Monthly budget
saveBudgetBtn.addEventListener("click", function () {
  const budget = Number(budgetInput.value);
  if (budget <= 0) return alert("Please enter a valid monthly budget.");

  monthlyBudget = budget;
  saveBudgetToStorage();
  budgetInput.value = "";
  updateBudget();

  alert("Monthly budget saved successfully! 💰");
});

function updateBudget() {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  let spent = 0;

  expenses.forEach(function (expense) {
    const [year, month] = expense.date.split("-").map(Number);
    if (year === currentYear && month - 1 === currentMonth) {
      spent += Number(expense.amount);
    }
  });

  const remaining = monthlyBudget - spent;

  budgetAmount.textContent = `₹${monthlyBudget}`;
  budgetSpent.textContent = `₹${spent}`;
  budgetRemaining.textContent = `₹${Math.max(remaining, 0)}`;

  if (monthlyBudget <= 0) {
    budgetAlert.style.display = "none";
    return;
  }

  const percentage = (spent / monthlyBudget) * 100;

  if (percentage >= 100) {
    budgetAlert.textContent = "🚨 You have exceeded your monthly budget!";
    budgetAlert.style.display = "block";
    budgetAlert.classList.add("show");
  } else if (percentage >= 80) {
    budgetAlert.textContent = "⚠️ You are close to your monthly budget!";
    budgetAlert.style.display = "block";
    budgetAlert.classList.add("show");
  } else {
    budgetAlert.style.display = "none";
    budgetAlert.classList.remove("show");
  }
}

// Clear all expenses
function clearAllExpenses() {
  if (expenses.length === 0) return alert("There are no expenses to clear.");
  clearModal.classList.add("show");
}

cancelClearBtn.addEventListener("click", () => clearModal.classList.remove("show"));

confirmClearBtn.addEventListener("click", function () {
  expenses = [];
  saveExpenses();
  clearModal.classList.remove("show");
  refreshAll();
});

clearModal.addEventListener("click", function (event) {
  if (event.target === clearModal) clearModal.classList.remove("show");
});

// Format date
function formatDate(dateString) {
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

// Security: escape HTML
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Initial load
refreshAll();
