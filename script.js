// Sample initial data - starting with empty transactions
let transactions = [];

let accounts = [
    { name: 'Cash', type: 'ASSET', balance: 0.00 },
    { name: 'Accounts Receivable', type: 'ASSET', balance: 0.00 },
    { name: 'Inventory', type: 'ASSET', balance: 0.00 },
    { name: 'Prepaid Expenses', type: 'ASSET', balance: 0.00 },
    { name: 'Equipment', type: 'ASSET', balance: 0.00 },
    { name: 'Accounts Payable', type: 'LIABILITY', balance: 0.00 },
    { name: 'Notes Payable', type: 'LIABILITY', balance: 0.00 },
    { name: "Owner's Capital", type: 'EQUITY', balance: 0.00 },
    { name: 'Sales Revenue', type: 'INCOME', balance: 0.00 },
    { name: 'Service Revenue', type: 'INCOME', balance: 0.00 },
    { name: 'Cost of Goods Sold', type: 'EXPENSE', balance: 0.00 },
    { name: 'Rent Expense', type: 'EXPENSE', balance: 0.00 },
    { name: 'Salaries Expense', type: 'EXPENSE', balance: 0.00 },
    { name: 'Utilities Expense', type: 'EXPENSE', balance: 0.00 }
];

// DOM elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const transactionForm = document.getElementById('transaction-form');
const transactionsTable = document.getElementById('transactions-table').querySelector('tbody');
const accountsTable = document.getElementById('accounts-table').querySelector('tbody');
const journalTable = document.getElementById('journal-table').querySelector('tbody');
const ledgerTable = document.getElementById('ledger-table').querySelector('tbody');
const assetsTable = document.getElementById('assets-table').querySelector('tbody');
const liabilitiesEquityTable = document.getElementById('liabilities-equity-table').querySelector('tbody');
const totalAssets = document.getElementById('total-assets');
const totalLiabilitiesEquity = document.getElementById('total-liabilities-equity');
const searchInput = document.getElementById('search-transactions');
const ledgerFilter = document.getElementById('ledger-account-filter');
const noTransactions = document.getElementById('no-transactions');
const noJournal = document.getElementById('no-journal');
const noLedger = document.getElementById('no-ledger');
const noBalance = document.getElementById('no-balance');

// Modal elements
const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-transaction-form');
const closeModal = document.querySelector('.close');
const cancelEdit = document.getElementById('cancel-edit');

// Format currency with peso sign and commas
function formatCurrency(amount) {
    return '₱' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

// Tab switching functionality
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        
        // Remove active class from all buttons and contents
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked button and corresponding content
        btn.classList.add('active');
        document.getElementById(tabId).classList.add('active');
        
        // Update data if needed
        if (tabId === 'balance-sheet') {
            updateBalanceSheet();
        }
    });
});

// Form submission for new transaction
transactionForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const date = document.getElementById('date').value;
    const description = document.getElementById('description').value;
    const debitAccount = document.getElementById('debit-account').value;
    const creditAccount = document.getElementById('credit-account').value;
    const amount = parseFloat(document.getElementById('amount').value);
    
    // Validate that debit and credit accounts are different
    if (debitAccount === creditAccount) {
        alert('Debit and Credit accounts must be different.');
        return;
    }
    
    // Create new transaction
    const newTransaction = {
        id: transactions.length > 0 ? Math.max(...transactions.map(t => t.id)) + 1 : 1,
        date,
        description,
        debitAccount,
        creditAccount,
        amount
    };
    
    // Add to transactions array
    transactions.push(newTransaction);
    
    // Update account balances
    updateAccountBalance(debitAccount, amount, 'debit');
    updateAccountBalance(creditAccount, amount, 'credit');
    
    // Reset form
    transactionForm.reset();
    
    // Update all views
    updateAllViews();
    
    // Show success message
    alert('Transaction added successfully!');
});

// Update account balance based on transaction
function updateAccountBalance(accountName, amount, type) {
    const account = accounts.find(acc => acc.name === accountName);
    if (account) {
        if (type === 'debit') {
            // For assets and expenses, debit increases the balance
            // For liabilities, equity, and income, debit decreases the balance
            if (account.type === 'ASSET' || account.type === 'EXPENSE') {
                account.balance += amount;
            } else {
                account.balance -= amount;
            }
        } else if (type === 'credit') {
            // For assets and expenses, credit decreases the balance
            // For liabilities, equity, and income, credit increases the balance
            if (account.type === 'ASSET' || account.type === 'EXPENSE') {
                account.balance -= amount;
            } else {
                account.balance += amount;
            }
        }
    }
}

// Update Transactions view
function updateTransactionsView() {
    transactionsTable.innerHTML = '';
    
    if (transactions.length === 0) {
        noTransactions.style.display = 'block';
        return;
    } else {
        noTransactions.style.display = 'none';
    }
    
    // Filter transactions based on search
    const searchTerm = searchInput.value.toLowerCase();
    const filteredTransactions = transactions.filter(transaction => 
        transaction.description.toLowerCase().includes(searchTerm) ||
        transaction.debitAccount.toLowerCase().includes(searchTerm) ||
        transaction.creditAccount.toLowerCase().includes(searchTerm)
    );
    
    filteredTransactions.forEach(transaction => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${transaction.date}</td>
            <td>${transaction.description}</td>
            <td>${transaction.debitAccount}</td>
            <td>${transaction.creditAccount}</td>
            <td>${formatCurrency(transaction.amount)}</td>
            <td>
                <button class="btn btn-edit" data-id="${transaction.id}">Edit</button>
            </td>
        `;
        transactionsTable.appendChild(row);
    });
    
    // Add event listeners to edit buttons
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const transactionId = parseInt(this.getAttribute('data-id'));
            openEditModal(transactionId);
        });
    });
}

// Update Accounts view
function updateAccountsView() {
    accountsTable.innerHTML = '';
    
    accounts.forEach(account => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${account.name}</td>
            <td>${account.type}</td>
            <td>${formatCurrency(account.balance)}</td>
        `;
        accountsTable.appendChild(row);
    });
}

// Update General Journal view
function updateGeneralJournal() {
    journalTable.innerHTML = '';
    
    if (transactions.length === 0) {
        noJournal.style.display = 'block';
        return;
    } else {
        noJournal.style.display = 'none';
    }
    
    transactions.forEach(transaction => {
        // Debit entry
        const debitRow = document.createElement('tr');
        debitRow.innerHTML = `
            <td>${transaction.date}</td>
            <td>${transaction.description}</td>
            <td>${transaction.debitAccount}</td>
            <td>${formatCurrency(transaction.amount)}</td>
            <td></td>
        `;
        journalTable.appendChild(debitRow);
        
        // Credit entry
        const creditRow = document.createElement('tr');
        creditRow.innerHTML = `
            <td>${transaction.date}</td>
            <td>${transaction.description}</td>
            <td>${transaction.creditAccount}</td>
            <td></td>
            <td>${formatCurrency(transaction.amount)}</td>
        `;
        journalTable.appendChild(creditRow);
    });
}

// Update General Ledger view
function updateGeneralLedger() {
    ledgerTable.innerHTML = '';
    
    if (transactions.length === 0) {
        noLedger.style.display = 'block';
        return;
    } else {
        noLedger.style.display = 'none';
    }
    
    const selectedAccount = ledgerFilter.value;
    
    // Calculate running balances for each account
    const accountBalances = {};
    accounts.forEach(account => {
        accountBalances[account.name] = 0;
    });
    
    transactions.forEach(transaction => {
        // If filtering by account, only show transactions involving that account
        if (selectedAccount !== 'all' && 
            transaction.debitAccount !== selectedAccount && 
            transaction.creditAccount !== selectedAccount) {
            return;
        }
        
        // Update balances for this transaction
        if (transaction.debitAccount === selectedAccount || selectedAccount === 'all') {
            accountBalances[transaction.debitAccount] += transaction.amount;
        }
        
        if (transaction.creditAccount === selectedAccount || selectedAccount === 'all') {
            accountBalances[transaction.creditAccount] -= transaction.amount;
        }
        
        const row = document.createElement('tr');
        
        // Calculate display balance
        let displayBalance = 0;
        if (selectedAccount === 'all') {
            // For "all accounts" view, show cash balance as a simple example
            displayBalance = accountBalances['Cash'];
        } else {
            displayBalance = accountBalances[selectedAccount];
        }
        
        row.innerHTML = `
            <td>${transaction.date}</td>
            <td>${transaction.description}</td>
            <td>${transaction.debitAccount}</td>
            <td>${transaction.creditAccount}</td>
            <td>${formatCurrency(transaction.amount)}</td>
            <td>${formatCurrency(displayBalance)}</td>
        `;
        ledgerTable.appendChild(row);
    });
}

// Update Balance Sheet
function updateBalanceSheet() {
    // Clear tables
    assetsTable.innerHTML = '';
    liabilitiesEquityTable.innerHTML = '';
    
    let totalAssetsValue = 0;
    let totalLiabilitiesEquityValue = 0;
    
    // Check if there are any transactions
    if (transactions.length === 0) {
        noBalance.style.display = 'block';
        return;
    } else {
        noBalance.style.display = 'none';
    }
    
    // Populate Assets
    accounts.forEach(account => {
        if (account.type === 'ASSET' && account.balance > 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${account.name}</td>
                <td>${formatCurrency(account.balance)}</td>
            `;
            assetsTable.appendChild(row);
            totalAssetsValue += account.balance;
        }
    });
    
    // Populate Liabilities & Equity
    accounts.forEach(account => {
        if ((account.type === 'LIABILITY' || account.type === 'EQUITY') && account.balance > 0) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${account.name}</td>
                <td>${formatCurrency(account.balance)}</td>
            `;
            liabilitiesEquityTable.appendChild(row);
            totalLiabilitiesEquityValue += account.balance;
        }
    });
    
    // Update totals
    totalAssets.textContent = formatCurrency(totalAssetsValue);
    totalLiabilitiesEquity.textContent = formatCurrency(totalLiabilitiesEquityValue);
}

// Open edit modal
function openEditModal(transactionId) {
    const transaction = transactions.find(t => t.id === transactionId);
    
    if (transaction) {
        document.getElementById('edit-id').value = transaction.id;
        document.getElementById('edit-date').value = transaction.date;
        document.getElementById('edit-description').value = transaction.description;
        document.getElementById('edit-debit-account').value = transaction.debitAccount;
        document.getElementById('edit-credit-account').value = transaction.creditAccount;
        document.getElementById('edit-amount').value = transaction.amount;
        
        editModal.style.display = 'block';
    }
}

// Close edit modal
function closeEditModal() {
    editModal.style.display = 'none';
}

// Edit form submission
editForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('edit-id').value);
    const date = document.getElementById('edit-date').value;
    const description = document.getElementById('edit-description').value;
    const debitAccount = document.getElementById('edit-debit-account').value;
    const creditAccount = document.getElementById('edit-credit-account').value;
    const amount = parseFloat(document.getElementById('edit-amount').value);
    
    // Validate that debit and credit accounts are different
    if (debitAccount === creditAccount) {
        alert('Debit and Credit accounts must be different.');
        return;
    }
    
    // Find the transaction to edit
    const transactionIndex = transactions.findIndex(t => t.id === id);
    
    if (transactionIndex !== -1) {
        // Store old values for balance adjustment
        const oldTransaction = transactions[transactionIndex];
        
        // Reverse the old transaction's effect on balances
        updateAccountBalance(oldTransaction.debitAccount, oldTransaction.amount, 'credit');
        updateAccountBalance(oldTransaction.creditAccount, oldTransaction.amount, 'debit');
        
        // Update the transaction
        transactions[transactionIndex] = {
            id,
            date,
            description,
            debitAccount,
            creditAccount,
            amount
        };
        
        // Apply the new transaction's effect on balances
        updateAccountBalance(debitAccount, amount, 'debit');
        updateAccountBalance(creditAccount, amount, 'credit');
        
        // Update all views
        updateAllViews();
        
        // Close modal
        closeEditModal();
        
        // Show success message
        alert('Transaction updated successfully!');
    }
});

// Update all views
function updateAllViews() {
    updateTransactionsView();
    updateAccountsView();
    updateGeneralJournal();
    updateGeneralLedger();
    updateBalanceSheet();
}

// Initialize the application
function init() {
    updateAllViews();
    
    // Set today's date as default in the form
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    // Event listeners for search and filter
    searchInput.addEventListener('input', updateTransactionsView);
    ledgerFilter.addEventListener('change', updateGeneralLedger);
    
    // Modal event listeners
    closeModal.addEventListener('click', closeEditModal);
    cancelEdit.addEventListener('click', closeEditModal);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === editModal) {
            closeEditModal();
        }
    });
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);