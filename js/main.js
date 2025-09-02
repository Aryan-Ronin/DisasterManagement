// Global variables
let currentUser = null;
let userProgress = {
    simulations: 0,
    avgScore: 0,
    timeSpent: 0
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadUserProgress();
});

function initializeApp() {
    const savedUser = localStorage.getItem('disasterPrepUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUIForLoggedInUser();
    }
    setupEventListeners();
}

function setupEventListeners() {
    const loginBtn = document.getElementById('loginBtn');
    const modal = document.getElementById('loginModal');
    const closeBtn = document.querySelector('.close');
    const loginForm = document.getElementById('loginForm');

    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            modal.style.display = 'block';
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function handleLogin(e) {
    e.preventDefault();
    
    const role = document.getElementById('userRole').value;
    const username = document.getElementById('username').value;
    const region = document.getElementById('userRegion').value;

    if (!role || !username || !region) {
        alert('Please fill all fields');
        return;
    }

    currentUser = {
        username,
        role,
        region,
        loginTime: new Date().toISOString()
    };

    localStorage.setItem('disasterPrepUser', JSON.stringify(currentUser));
    updateUIForLoggedInUser();
    document.getElementById('loginModal').style.display = 'none';

    alert(`Welcome ${username}! Logged in as ${role} from ${region}`);
}

function updateUIForLoggedInUser() {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn && currentUser) {
        loginBtn.textContent = `${currentUser.username} (${currentUser.role})`;
        loginBtn.onclick = logout;
    }
}

function logout() {
    localStorage.removeItem('disasterPrepUser');
    currentUser = null;
    location.reload();
}

function makeCall(number) {
    alert(`Calling emergency number: ${number}`);
}

function loadUserProgress() {
    const progress = localStorage.getItem('userProgress');
    if (progress) {
        userProgress = JSON.parse(progress);
        updateProgressDisplay();
    }
}

function updateProgressDisplay() {
    const completedElement = document.getElementById('completedSims');
    const avgScoreElement = document.getElementById('avgScore');
    const timeSpentElement = document.getElementById('timeSpent');

    if (completedElement) completedElement.textContent = userProgress.simulations;
    if (avgScoreElement) avgScoreElement.textContent = userProgress.avgScore + '%';
    if (timeSpentElement) timeSpentElement.textContent = userProgress.timeSpent + 'h';
}

function saveProgress() {
    localStorage.setItem('userProgress', JSON.stringify(userProgress));
}

function getRegionalPriority(region) {
    const regionalRisks = {
        'north': ['earthquake', 'cold-wave'],
        'south': ['cyclone', 'drought'],
        'east': ['flood', 'cyclone'],
        'west': ['drought', 'earthquake'],
        'coastal': ['cyclone', 'tsunami', 'flood']
    };
    
    return regionalRisks[region] || ['general'];
}

function showRegionalAlert(region) {
    const priorities = getRegionalPriority(region);
    const alertText = `Based on your region (${region}), focus on: ${priorities.join(', ')} preparedness.`;
    
    const alertBanner = document.createElement('div');
    alertBanner.className = 'regional-alert';
    alertBanner.innerHTML = `
        <div class="alert-content">
            <span class="alert-icon">⚠️</span>
            <span class="alert-text">${alertText}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="alert-close">×</button>
        </div>
    `;
    
    document.body.insertBefore(alertBanner, document.body.firstChild);
}

if (currentUser) {
    showRegionalAlert(currentUser.region);
}
