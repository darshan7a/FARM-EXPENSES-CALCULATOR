
// LOAD SAVED DATA

let expenses = [];
let incomes = [];

try {
    expenses = JSON.parse(localStorage.getItem("farmExpenses")) || [];
    incomes = JSON.parse(localStorage.getItem("farmIncomes")) || [];

    if (!Array.isArray(expenses)) expenses = [];
    if (!Array.isArray(incomes)) incomes = [];

} catch (error) {
    expenses = [];
    incomes = [];
}


// SAVE DATA

function saveData() {
    localStorage.setItem("farmExpenses", JSON.stringify(expenses));
    localStorage.setItem("farmIncomes", JSON.stringify(incomes));
}


// FORMAT AMOUNT

function formatAmount(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}


// SAFE TEXT DISPLAY

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}


// ADD EXPENSE

function addExpense(event) {
    event.preventDefault();

    const crop = document.getElementById("crop").value.trim();
    const category = document.getElementById("category").value;
    const amount = Number(document.getElementById("amount").value);

    if (!crop || !category || !Number.isFinite(amount) || amount <= 0) {
        document.getElementById("message").textContent =
            "Please enter valid expense details.";
        return;
    }

    expenses.push({
        crop: crop,
        category: category,
        amount: amount
    });

    saveData();

    document.getElementById("expenseForm").reset();
    document.getElementById("message").textContent =
        "Expense added successfully!";

    displayData();
}


// ADD INCOME

function addIncome(event) {
    event.preventDefault();

    const crop = document.getElementById("incomeCrop").value.trim();
    const amount = Number(document.getElementById("incomeAmount").value);

    if (!crop || !Number.isFinite(amount) || amount <= 0) {
        document.getElementById("incomeMessage").textContent =
            "Please enter valid income details.";
        return;
    }

    incomes.push({
        crop: crop,
        amount: amount
    });

    saveData();

    document.getElementById("incomeForm").reset();
    document.getElementById("incomeMessage").textContent =
        "Income added successfully!";

    displayData();
}


// DISPLAY EXPENSES

function displayExpenses() {
    const expenseList = document.getElementById("expenseList");

    expenseList.innerHTML = "";

    expenses.forEach(function(item, index) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(item.crop)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${formatAmount(item.amount)}</td>
            <td>
                <button class="delete-button"
                    data-type="expense"
                    data-index="${index}">
                    Delete
                </button>
            </td>
        `;

        expenseList.appendChild(row);
    });

    const totalExpenses = expenses.reduce(function(sum, item) {
        return sum + Number(item.amount);
    }, 0);

    document.getElementById("total").textContent =
        formatAmount(totalExpenses);
}


// DISPLAY INCOME

function displayIncome() {
    const incomeList = document.getElementById("incomeList");

    incomeList.innerHTML = "";

    incomes.forEach(function(item, index) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(item.crop)}</td>
            <td>${formatAmount(item.amount)}</td>
            <td>
                <button class="delete-button"
                    data-type="income"
                    data-index="${index}">
                    Delete
                </button>
            </td>
        `;

        incomeList.appendChild(row);
    });

    const totalIncome = incomes.reduce(function(sum, item) {
        return sum + Number(item.amount);
    }, 0);

    document.getElementById("totalIncome").textContent =
        formatAmount(totalIncome);
}


// DELETE EXPENSE OR INCOME

function deleteRecord(type, index) {
    if (type === "expense") {
        expenses.splice(index, 1);
    } else if (type === "income") {
        incomes.splice(index, 1);
    }

    saveData();
    displayData();
}


// CALCULATE PROFIT AND LOSS

function calculateProfitLoss() {
    const totalExpenses = expenses.reduce(function(sum, item) {
        return sum + Number(item.amount);
    }, 0);

    const totalIncome = incomes.reduce(function(sum, item) {
        return sum + Number(item.amount);
    }, 0);

    const profit = totalIncome - totalExpenses;

    document.getElementById("dashboardExpenses").textContent =
        formatAmount(totalExpenses);

    document.getElementById("dashboardIncome").textContent =
        formatAmount(totalIncome);

    document.getElementById("dashboardProfit").textContent =
        formatAmount(profit);

    document.getElementById("expenseCount").textContent =
        expenses.length;

    document.getElementById("incomeCount").textContent =
        incomes.length;

    document.getElementById("summaryExpenses").textContent =
        formatAmount(totalExpenses);

    document.getElementById("summaryIncome").textContent =
        formatAmount(totalIncome);

    const profitElement = document.getElementById("profitLoss");

    profitElement.textContent = formatAmount(profit);

    if (profit > 0) {
        profitElement.style.color = "green";
    } else if (profit < 0) {
        profitElement.style.color = "red";
    } else {
        profitElement.style.color = "#333";
    }
}


// CROP-WISE REPORT

function displayCropReports() {
    const reportList = document.getElementById("cropReportList");

    reportList.innerHTML = "";

    let cropNames = [];

    [...expenses, ...incomes].forEach(function(item) {
        const cropName = String(item.crop).trim();

        const alreadyExists = cropNames.some(function(name) {
            return name.toLowerCase() === cropName.toLowerCase();
        });

        if (!alreadyExists) {
            cropNames.push(cropName);
        }
    });

    cropNames.forEach(function(name) {

        const cropExpense = expenses
            .filter(function(item) {
                return item.crop.trim().toLowerCase() === name.toLowerCase();
            })
            .reduce(function(sum, item) {
                return sum + Number(item.amount);
            }, 0);

        const cropIncome = incomes
            .filter(function(item) {
                return item.crop.trim().toLowerCase() === name.toLowerCase();
            })
            .reduce(function(sum, item) {
                return sum + Number(item.amount);
            }, 0);

        const profit = cropIncome - cropExpense;

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(name)}</td>
            <td>${formatAmount(cropExpense)}</td>
            <td>${formatAmount(cropIncome)}</td>
            <td style="color: ${profit >= 0 ? "green" : "red"}">
                ${formatAmount(profit)}
            </td>
        `;

        reportList.appendChild(row);
    });
}


// DOWNLOAD EXCEL-COMPATIBLE CSV REPORT

function downloadExcel() {

    if (expenses.length === 0 && incomes.length === 0) {
        alert("Please add some expenses or income before downloading.");
        return;
    }

    const totalExpenses = expenses.reduce(function(sum, item) {
        return sum + Number(item.amount);
    }, 0);

    const totalIncome = incomes.reduce(function(sum, item) {
        return sum + Number(item.amount);
    }, 0);

    const profit = totalIncome - totalExpenses;

    function csvCell(value) {
        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return '"' + text.replace(/"/g, '""') + '"';
    }

    let csv = "FARM EXPENSE CALCULATOR REPORT\n\n";

    csv += "FINANCIAL SUMMARY\n";
    csv += "Total Expenses,Total Income,Profit/Loss\n";
    csv += `${totalExpenses},${totalIncome},${profit}\n\n`;

    csv += "EXPENSE DETAILS\n";
    csv += "Crop Name,Category,Amount\n";

    expenses.forEach(function(item) {
        csv += [
            csvCell(item.crop),
            csvCell(item.category),
            Number(item.amount)
        ].join(",") + "\n";
    });

    csv += "\nINCOME DETAILS\n";
    csv += "Crop Name,Income\n";

    incomes.forEach(function(item) {
        csv += [
            csvCell(item.crop),
            Number(item.amount)
        ].join(",") + "\n";
    });

    csv += "\nCROP-WISE REPORT\n";
    csv += "Crop Name,Expenses,Income,Profit/Loss\n";

    let cropNames = [];

    [...expenses, ...incomes].forEach(function(item) {
        const name = String(item.crop).trim();

        if (!cropNames.some(function(existingName) {
            return existingName.toLowerCase() === name.toLowerCase();
        })) {
            cropNames.push(name);
        }
    });

    cropNames.forEach(function(name) {

        const cropExpense = expenses
            .filter(function(item) {
                return item.crop.trim().toLowerCase() === name.toLowerCase();
            })
            .reduce(function(sum, item) {
                return sum + Number(item.amount);
            }, 0);

        const cropIncome = incomes
            .filter(function(item) {
                return item.crop.trim().toLowerCase() === name.toLowerCase();
            })
            .reduce(function(sum, item) {
                return sum + Number(item.amount);
            }, 0);

        csv += [
            csvCell(name),
            cropExpense,
            cropIncome,
            cropIncome - cropExpense
        ].join(",") + "\n";
    });

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Farm_Expense_Report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


// DOWNLOAD PDF REPORT

function downloadPDF() {

    if (expenses.length === 0 && incomes.length === 0) {
        alert("Please add some farm records first.");
        return;
    }

    if (!window.jspdf) {
        alert("PDF library could not load. Please check your internet connection.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const totalExpenses = expenses.reduce(
        (sum, item) => sum + Number(item.amount), 0
    );

    const totalIncome = incomes.reduce(
        (sum, item) => sum + Number(item.amount), 0
    );

    const profit = totalIncome - totalExpenses;

    let y = 20;

    // TITLE

    doc.setFontSize(18);
    doc.text("FARM EXPENSE CALCULATOR", 15, y);

    y += 12;

    doc.setFontSize(11);
    doc.text("Farm Financial Report", 15, y);

    y += 15;

    // FINANCIAL SUMMARY

    doc.setFontSize(14);
    doc.text("Financial Summary", 15, y);

    y += 10;

    doc.setFontSize(11);
    doc.text("Total Expenses: Rs. " + totalExpenses, 15, y);
    y += 8;

    doc.text("Total Income: Rs. " + totalIncome, 15, y);
    y += 8;

    doc.text("Profit / Loss: Rs. " + profit, 15, y);

    y += 15;

    // EXPENSE DETAILS

    doc.setFontSize(14);
    doc.text("Expense Details", 15, y);

    y += 10;

    doc.setFontSize(10);

    doc.text("Crop", 15, y);
    doc.text("Category", 75, y);
    doc.text("Amount", 155, y);

    y += 7;

    expenses.forEach(function(item) {

        if (y > 275) {
            doc.addPage();
            y = 20;
        }

        doc.text(String(item.crop).slice(0, 25), 15, y);
        doc.text(String(item.category).slice(0, 25), 75, y);
        doc.text("Rs. " + item.amount, 155, y);

        y += 8;
    });

    y += 10;

    // INCOME DETAILS

    if (y > 265) {
        doc.addPage();
        y = 20;
    }

    doc.setFontSize(14);
    doc.text("Income Details", 15, y);

    y += 10;

    doc.setFontSize(10);

    doc.text("Crop", 15, y);
    doc.text("Income", 100, y);

    y += 7;

    incomes.forEach(function(item) {

        if (y > 275) {
            doc.addPage();
            y = 20;
        }

        doc.text(String(item.crop).slice(0, 35), 15, y);
        doc.text("Rs. " + item.amount, 100, y);

        y += 8;
    });

    // CROP-WISE REPORT

    y += 10;

    if (y > 260) {
        doc.addPage();
        y = 20;
    }

    doc.setFontSize(14);
    doc.text("Crop-Wise Report", 15, y);

    y += 10;

    doc.setFontSize(10);

    doc.text("Crop", 15, y);
    doc.text("Expenses", 75, y);
    doc.text("Income", 120, y);
    doc.text("Profit/Loss", 160, y);

    y += 7;

    let cropNames = [];

    [...expenses, ...incomes].forEach(function(item) {
        const name = String(item.crop).trim();

        if (!cropNames.some(function(existingName) {
            return existingName.toLowerCase() === name.toLowerCase();
        })) {
            cropNames.push(name);
        }
    });

    cropNames.forEach(function(name) {

        const cropExpense = expenses
            .filter(item => item.crop.trim().toLowerCase() === name.toLowerCase())
            .reduce((sum, item) => sum + Number(item.amount), 0);

        const cropIncome = incomes
            .filter(item => item.crop.trim().toLowerCase() === name.toLowerCase())
            .reduce((sum, item) => sum + Number(item.amount), 0);

        const cropProfit = cropIncome - cropExpense;

        if (y > 275) {
            doc.addPage();
            y = 20;
        }

        doc.text(String(name).slice(0, 25), 15, y);
        doc.text(String(cropExpense), 75, y);
        doc.text(String(cropIncome), 120, y);
        doc.text(String(cropProfit), 160, y);

        y += 8;
    });

    // SAVE PDF

    doc.save("Farm_Expense_Report.pdf");
}


// DISPLAY ALL DATA

function displayData() {
    displayExpenses();
    displayIncome();
    calculateProfitLoss();
    displayCropReports();
}


// CONNECT FORMS

document.getElementById("expenseForm").addEventListener(
    "submit",
    addExpense
);

document.getElementById("incomeForm").addEventListener(
    "submit",
    addIncome
);


// CONNECT DOWNLOAD BUTTONS

document.getElementById("downloadButton").addEventListener(
    "click",
    downloadExcel
);

document.getElementById("pdfButton").addEventListener(
    "click",
    downloadPDF
);


// CONNECT DELETE BUTTONS

document.addEventListener("click", function(event) {

    const button = event.target.closest(".delete-button");

    if (!button) return;

    const type = button.dataset.type;
    const index = Number(button.dataset.index);

    if (Number.isInteger(index) && index >= 0) {
        deleteRecord(type, index);
    }
});


// START APPLICATION

displayData();
