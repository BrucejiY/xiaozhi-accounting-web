// 小智会计 Web 应用

// 数据存储
let currentUser = null;
let accounts = [];
let transactions = [];
let currentTransactionType = 'expense';
let selectedCategory = null;

// 分类配置
const expenseCategories = [
    { name: '餐饮', icon: 'fa-cutlery', color: 'bg-pink-100 text-pink-500' },
    { name: '交通', icon: 'fa-car', color: 'bg-blue-100 text-blue-500' },
    { name: '购物', icon: 'fa-shopping-bag', color: 'bg-yellow-100 text-yellow-500' },
    { name: '居家', icon: 'fa-home', color: 'bg-green-100 text-green-500' },
    { name: '娱乐', icon: 'fa-gamepad', color: 'bg-purple-100 text-purple-500' },
    { name: '医疗', icon: 'fa-heartbeat', color: 'bg-red-100 text-red-500' },
    { name: '教育', icon: 'fa-graduation-cap', color: 'bg-blue-100 text-blue-500' },
    { name: '水电', icon: 'fa-bolt', color: 'bg-orange-100 text-orange-500' },
    { name: '通讯', icon: 'fa-phone', color: 'bg-green-100 text-green-500' },
    { name: '其他', icon: 'fa-ellipsis-h', color: 'bg-gray-100 text-gray-500' },
];

const incomeCategories = [
    { name: '工资', icon: 'fa-briefcase', color: 'bg-green-100 text-green-500' },
    { name: '奖金', icon: 'fa-gift', color: 'bg-yellow-100 text-yellow-500' },
    { name: '投资', icon: 'fa-line-chart', color: 'bg-blue-100 text-blue-500' },
    { name: '兼职', icon: 'fa-laptop', color: 'bg-purple-100 text-purple-500' },
    { name: '红包', icon: 'fa-envelope', color: 'bg-pink-100 text-pink-500' },
    { name: '其他', icon: 'fa-ellipsis-h', color: 'bg-gray-100 text-gray-500' },
];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    loadFromStorage();
    checkAuth();
    renderCategories();
});

// 本地存储操作
function saveToStorage() {
    localStorage.setItem('xiaozhi_user', JSON.stringify(currentUser));
    localStorage.setItem('xiaozhi_accounts', JSON.stringify(accounts));
    localStorage.setItem('xiaozhi_transactions', JSON.stringify(transactions));
}

function loadFromStorage() {
    const user = localStorage.getItem('xiaozhi_user');
    const accs = localStorage.getItem('xiaozhi_accounts');
    const txs = localStorage.getItem('xiaozhi_transactions');

    if (user) currentUser = JSON.parse(user);
    if (accs) accounts = JSON.parse(accs);
    if (txs) transactions = JSON.parse(txs);

    // 如果没有账户,添加默认账户
    if (accounts.length === 0) {
        accounts = [
            { id: 1, name: '现金', balance: 0, icon: 'fa-money', color: '#60A5FA' },
            { id: 2, name: '支付宝', balance: 0, icon: 'fa-alipay', color: '#1677FF' },
            { id: 3, name: '微信', balance: 0, icon: 'fa-weixin', color: '#07C160' },
        ];
        saveToStorage();
    }
}

// 认证相关
function checkAuth() {
    if (currentUser) {
        showMainApp();
    } else {
        showPage('login-page');
        document.getElementById('bottom-nav').classList.add('hidden');
    }
}

function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
        alert('请填写完整信息');
        return;
    }

    // 模拟登录
    currentUser = {
        id: Date.now(),
        email: email,
        name: email.split('@')[0],
    };

    saveToStorage();
    showMainApp();
}

function handleSignup() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    if (!name || !email || !password) {
        alert('请填写完整信息');
        return;
    }

    currentUser = {
        id: Date.now(),
        email: email,
        name: name,
    };

    saveToStorage();
    showMainApp();
}

function handleLogout() {
    if (confirm('确定要退出登录吗?')) {
        currentUser = null;
        localStorage.removeItem('xiaozhi_user');
        location.reload();
    }
}

function showMainApp() {
    document.getElementById('bottom-nav').classList.remove('hidden');
    showPage('home-page');
    updateUI();
}

// 页面导航
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');

    // 更新导航栏
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const navMap = {
        'home-page': 0,
        'stats-page': 1,
        'wallet-page': 2,
        'profile-page': 3,
    };
    const navItems = document.querySelectorAll('.nav-item');
    if (navMap[pageId] !== undefined) {
        navItems[navMap[pageId]].classList.add('active');
    }

    // 登录/注册页面切换
    if (pageId === 'login-page') {
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('signup-form').classList.add('hidden');
    } else if (pageId === 'signup-page') {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('signup-form').classList.remove('hidden');
    }

    if (pageId === 'home-page' || pageId === 'stats-page' || pageId === 'wallet-page' || pageId === 'profile-page') {
        updateUI();
    }
}

// 更新UI
function updateUI() {
    updateBalance();
    updateTransactions();
    updateAccounts();
    updateProfile();
    renderAccountSelect();
}

// 更新余额显示
function updateBalance() {
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    // 本月收入支出
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const monthTransactions = transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
    });

    const monthIncome = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const monthExpense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    // 首页
    document.getElementById('total-balance').textContent = formatCurrency(totalBalance);
    document.getElementById('month-income').textContent = formatCurrency(monthIncome);
    document.getElementById('month-expense').textContent = formatCurrency(monthExpense);

    // 统计页
    document.getElementById('total-income').textContent = formatCurrency(totalIncome);
    document.getElementById('total-expense').textContent = formatCurrency(totalExpense);

    // 钱包页
    document.getElementById('wallet-balance').textContent = formatCurrency(totalBalance);
}

// 更新交易列表
function updateTransactions() {
    const recentContainer = document.getElementById('recent-transactions');
    const allContainer = document.getElementById('all-transactions');

    // 最近5笔
    const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    recentContainer.innerHTML = recent.length ? recent.map(t => renderTransactionItem(t)).join('') : '<p class="text-center text-gray-400 py-8">暂无交易记录</p>';

    // 全部交易
    const all = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    allContainer.innerHTML = all.length ? all.map(t => renderTransactionItem(t)).join('') : '<p class="text-center text-gray-400 py-8">暂无交易记录</p>';

    // 更新分类统计
    updateCategoryStats();
}

function renderTransactionItem(t) {
    const categories = t.type === 'expense' ? expenseCategories : incomeCategories;
    const category = categories.find(c => c.name === t.category) || categories[0];
    const account = accounts.find(a => a.id === t.accountId) || accounts[0];
    const isExpense = t.type === 'expense';

    return `
        <div class="transaction-item bg-white rounded-xl p-4 card-shadow flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full ${category.color} flex items-center justify-center">
                    <i class="fa ${category.icon}"></i>
                </div>
                <div>
                    <p class="font-semibold text-gray-800">${t.description || t.category}</p>
                    <p class="text-sm text-gray-500">${t.category} · ${formatDate(t.date)} · ${account.name}</p>
                </div>
            </div>
            <p class="font-bold ${isExpense ? 'text-red-500' : 'text-green-600'}">
                ${isExpense ? '-' : '+'}${formatCurrency(t.amount)}
            </p>
        </div>
    `;
}

function updateCategoryStats() {
    const container = document.getElementById('expense-categories');
    const expenseByCategory = {};

    transactions.filter(t => t.type === 'expense').forEach(t => {
        expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    });

    const totalExpense = Object.values(expenseByCategory).reduce((sum, val) => sum + val, 0);

    const sorted = Object.entries(expenseByCategory)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    container.innerHTML = sorted.length ? sorted.map(([name, amount]) => {
        const category = expenseCategories.find(c => c.name === name) || expenseCategories[0];
        const percent = totalExpense ? ((amount / totalExpense) * 100).toFixed(1) : 0;

        return `
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full ${category.color} flex items-center justify-center flex-shrink-0">
                    <i class="fa ${category.icon} text-sm"></i>
                </div>
                <div class="flex-1">
                    <div class="flex justify-between mb-1">
                        <span class="text-sm font-medium text-gray-800">${name}</span>
                        <span class="text-sm text-gray-600">${formatCurrency(amount)}</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-pink-500 h-2 rounded-full" style="width: ${percent}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('') : '<p class="text-center text-gray-400 py-4">暂无数据</p>';
}

// 更新账户列表
function updateAccounts() {
    const container = document.getElementById('accounts-list');
    document.getElementById('account-count').textContent = accounts.length;

    container.innerHTML = accounts.length ? accounts.map(acc => `
        <div class="bg-white rounded-xl p-4 card-shadow flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full flex items-center justify-center" style="background: ${acc.color}20">
                    <i class="fa ${acc.icon}" style="color: ${acc.color}"></i>
                </div>
                <div>
                    <p class="font-semibold text-gray-800">${acc.name}</p>
                    <p class="text-sm text-gray-500">余额</p>
                </div>
            </div>
            <p class="text-xl font-bold text-gray-800">${formatCurrency(acc.balance)}</p>
        </div>
    `).join('') : '<p class="text-center text-gray-400 py-8">还没有账户,点击上方添加</p>';
}

// 更新个人资料
function updateProfile() {
    if (currentUser) {
        document.getElementById('profile-name').textContent = currentUser.name || '用户';
        document.getElementById('profile-email').textContent = currentUser.email;
        document.getElementById('profile-avatar').textContent = (currentUser.name || '用').charAt(0).toUpperCase();
        document.getElementById('user-greeting').textContent = `你好,${currentUser.name || '用户'}`;
    }

    document.getElementById('profile-account-count').textContent = accounts.length;
    document.getElementById('profile-transaction-count').textContent = transactions.length;
}

// 渲染分类按钮
function renderCategories() {
    const container = document.getElementById('category-grid');
    const categories = currentTransactionType === 'expense' ? expenseCategories : incomeCategories;

    container.innerHTML = categories.map(cat => `
        <div onclick="selectCategory('${cat.name}')" class="category-btn cursor-pointer p-3 rounded-xl text-center ${cat.color} ${selectedCategory === cat.name ? 'ring-2 ring-pink-500' : ''}">
            <i class="fa ${cat.icon} text-lg"></i>
            <p class="text-xs mt-1">${cat.name}</p>
        </div>
    `).join('');
}

// 渲染账户选择
function renderAccountSelect() {
    const select = document.getElementById('transaction-account');
    select.innerHTML = accounts.map(acc => `<option value="${acc.id}">${acc.name} (${formatCurrency(acc.balance)})</option>`).join('');
}

// 交易类型切换
function setTransactionType(type) {
    currentTransactionType = type;
    selectedCategory = null;

    const expenseBtn = document.getElementById('btn-expense');
    const incomeBtn = document.getElementById('btn-income');

    if (type === 'expense') {
        expenseBtn.className = 'flex-1 py-3 rounded-xl font-semibold bg-red-500 text-white';
        incomeBtn.className = 'flex-1 py-3 rounded-xl font-semibold bg-gray-100 text-gray-600';
    } else {
        expenseBtn.className = 'flex-1 py-3 rounded-xl font-semibold bg-gray-100 text-gray-600';
        incomeBtn.className = 'flex-1 py-3 rounded-xl font-semibold bg-green-500 text-white';
    }

    renderCategories();
}

// 选择分类
function selectCategory(name) {
    selectedCategory = name;
    renderCategories();
}

// 打开添加模态框
function openAddModal() {
    document.getElementById('add-modal').classList.add('active');
    selectedCategory = null;
    document.getElementById('transaction-amount').value = '';
    document.getElementById('transaction-note').value = '';
    setTransactionType('expense');
}

function closeAddModal() {
    document.getElementById('add-modal').classList.remove('active');
}

// 打开AI输入
function openAIInput(mode) {
    document.getElementById('ai-modal').classList.add('active');
    document.getElementById('ai-input').value = '';
}

function closeAIModal() {
    document.getElementById('ai-modal').classList.remove('active');
}

// AI 智能识别
async function processAIInput() {
    const input = document.getElementById('ai-input').value.trim();
    if (!input) {
        alert('请输入消费记录');
        return;
    }

    // 简单的正则匹配
    const amountMatch = input.match(/(\d+\.?\d*)/);
    if (!amountMatch) {
        alert('未能识别金额,请重新输入');
        return;
    }

    const amount = parseFloat(amountMatch[1]);
    let category = '其他';
    let description = input;
    let type = 'expense';

    // 简单分类匹配
    const categoryMap = {
        '餐': '餐饮', '吃': '餐饮', '食': '餐饮',
        '车': '交通', '油': '交通', '地铁': '交通', '公交': '交通',
        '买': '购物', '购': '购物',
        '医': '医疗', '药': '医疗',
        '游': '娱乐', '玩': '娱乐',
        '学': '教育', '课': '教育',
        '工资': '工资', '奖金': '奖金', '红包': '红包',
    };

    for (const [key, value] of Object.entries(categoryMap)) {
        if (input.includes(key)) {
            category = value;
            if (['工资', '奖金', '红包'].includes(value)) {
                type = 'income';
            }
            break;
        }
    }

    // 保存交易
    const transaction = {
        id: Date.now(),
        type: type,
        amount: amount,
        category: category,
        accountId: accounts[0].id,
        description: description,
        date: new Date().toISOString(),
    };

    transactions.push(transaction);

    // 更新账户余额
    const account = accounts.find(a => a.id === transaction.accountId);
    if (account) {
        if (type === 'income') {
            account.balance += amount;
        } else {
            account.balance -= amount;
        }
    }

    saveToStorage();
    updateUI();
    closeAIModal();

    alert(`识别成功!\n类型: ${type === 'expense' ? '支出' : '收入'}\n金额: ¥${amount}\n分类: ${category}`);
}

// 保存交易
function saveTransaction() {
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const accountId = parseInt(document.getElementById('transaction-account').value);
    const note = document.getElementById('transaction-note').value;

    if (!amount || amount <= 0) {
        alert('请输入有效金额');
        return;
    }

    if (!selectedCategory) {
        alert('请选择分类');
        return;
    }

    const transaction = {
        id: Date.now(),
        type: currentTransactionType,
        amount: amount,
        category: selectedCategory,
        accountId: accountId,
        description: note,
        date: new Date().toISOString(),
    };

    transactions.push(transaction);

    // 更新账户余额
    const account = accounts.find(a => a.id === accountId);
    if (account) {
        if (currentTransactionType === 'income') {
            account.balance += amount;
        } else {
            account.balance -= amount;
        }
    }

    saveToStorage();
    updateUI();
    closeAddModal();

    alert('保存成功!');
}

// 格式化货币
function formatCurrency(amount) {
    return '¥' + amount.toFixed(2);
}

// 格式化日期
function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = now - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return '今天';
    if (diffDays === 1) return '昨天';
    if (diffDays < 7) return diffDays + '天前';

    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
}

// 账户管理(简化版)
function openAccountModal() {
    const name = prompt('请输入账户名称:');
    if (name) {
        accounts.push({
            id: Date.now(),
            name: name,
            balance: 0,
            icon: 'fa-credit-card',
            color: '#' + Math.floor(Math.random()*16777215).toString(16),
        });
        saveToStorage();
        updateUI();
    }
}

function showEditProfileModal() {
    const newName = prompt('请输入新的姓名:', currentUser?.name || '');
    if (newName && newName.trim()) {
        currentUser.name = newName.trim();
        saveToStorage();
        updateProfile();
    }
}
