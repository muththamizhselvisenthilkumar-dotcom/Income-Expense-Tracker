
const transactionForm = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const errorMessage = document.getElementById("errorMessage");

// Get today's date
const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.value = localDate;

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Format amount as Indian currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Save transactions in localStorage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Calculate income, expenses and balance
function updateSummary() {
    const income = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = income - expenses;

    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expenses);
    balanceElement.textContent = formatCurrency(balance);
}

// Display transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(transaction => {
        return selectedType === "all" ||
            transaction.type === selectedType;
    });

    if (filteredTransactions.length === 0) {
        const emptyMessage = document.createElement("li");

        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No transactions found.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    filteredTransactions.forEach(transaction => {
        const listItem = document.createElement("li");

        listItem.className = `transaction ${transaction.type}`;

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const category = document.createElement("p");
        category.textContent = `Category: ${transaction.category}`;

        const date = document.createElement("p");
        date.textContent = `Date: ${transaction.date}`;

        const amount = document.createElement("p");
        amount.className = "transaction-amount";

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent = sign + formatCurrency(transaction.amount);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        details.appendChild(title);
        details.appendChild(category);
        details.appendChild(date);

        listItem.appendChild(details);
        listItem.appendChild(amount);
        listItem.appendChild(deleteButton);

        transactionList.appendChild(listItem);
    });
}

// Add a new transaction
transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate inputs
    if (
        description === "" ||
        category === "" ||
        date === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        errorMessage.textContent =
            "Please enter valid details and a positive amount.";
        return;
    }

    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();
    updateSummary();
    displayTransactions();

    transactionForm.reset();
    dateInput.value = localDate;

    errorMessage.textContent = "";
});

// Delete a transaction
function deleteTransaction(id) {
    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
    updateSummary();
    displayTransactions();
}

// Filter transactions
filterType.addEventListener("change", displayTransactions);

// Initial display
updateSummary();
displayTransactions();
