let currentSimulation = null;
let simulationStartTime = null;
let simulationScore = 0;
let simulationStep = 0;

function startSimulation(type) {
    currentSimulation = type;
    simulationStartTime = new Date();
    
    const modal = document.getElementById('simulationModal');
    const simulationArea = document.getElementById('simulationArea');
    
    modal.style.display = 'block';
    
    switch(type) {
        case 'earthquake':
            loadEarthquakeSimulation(simulationArea);
            break;
        case 'fire':
            loadFireSimulation(simulationArea);
            break;
        case 'flood':
            loadFloodSimulation(simulationArea);
            break;
        case 'quiz':
            loadSafetyQuiz(simulationArea);
            break;
        default:
            simulationArea.innerHTML = '<h2>Simulation not available</h2>';
    }
}

function loadEarthquakeSimulation(container) {
    container.innerHTML = `
        <div class="simulation-header">
            <h2>🏫 Earthquake Drill Simulation</h2>
            <div class="timer" id="simTimer">Time: 0s</div>
        </div>
        
        <div class="simulation-scenario">
            <div class="classroom-layout">
                <div class="student-desk" id="studentPosition">👤 You</div>
                <div class="teacher-desk">👩‍🏫</div>
                <div class="exit-door">🚪 EXIT</div>
                <div class="safe-spot">🛡️ Safe Spot</div>
            </div>
            
            <div class="simulation-text">
                <p><strong>Scenario:</strong> You feel strong shaking. The earthquake alarm sounds!</p>
                <p><strong>What should you do first?</strong></p>
            </div>
            
            <div class="action-buttons">
                <button onclick="simulationAction('drop')" class="action-btn">Drop to ground</button>
                <button onclick="simulationAction('run')" class="action-btn">Run to exit</button>
                <button onclick="simulationAction('stand')" class="action-btn">Stand and wait</button>
            </div>
        </div>
        
        <div class="simulation-feedback" id="feedback"></div>
    `;
    
    startSimulationTimer();
}

function loadFireSimulation(container) {
    container.innerHTML = `
        <div class="simulation-header">
            <h2>🔥 Fire Evacuation Simulation</h2>
            <div class="timer" id="simTimer">Time: 0s</div>
        </div>
        
        <div class="simulation-scenario">
            <div class="building-layout">
                <div class="current-room">📍 Your Location</div>
                <div class="smoke-area">💨 Smoke</div>
                <div class="fire-area">🔥 Fire</div>
                <div class="exit-route">➡️ Exit Route</div>
                <div class="assembly-point">🏃‍♂️ Assembly Point</div>
            </div>
            
            <div class="simulation-text">
                <p><strong>Scenario:</strong> Fire alarm sounds! You see smoke in the hallway.</p>
                <p><strong>Choose your action:</strong></p>
            </div>
            
            <div class="action-buttons">
                <button onclick="simulationAction('low')" class="action-btn">Crawl low under smoke</button>
                <button onclick="simulationAction('elevator')" class="action-btn">Use elevator</button>
                <button onclick="simulationAction('window')" class="action-btn">Go to window</button>
            </div>
        </div>
        
        <div class="simulation-feedback" id="feedback"></div>
    `;
    
    startSimulationTimer();
}

function loadSafetyQuiz(container) {
    const questions = [
        {
            question: "During an earthquake in class, what should you do first?",
            options: ["Run outside", "Drop, Cover, Hold", "Hide under stairs", "Call parents"],
            correct: 1,
            explanation: "Drop to hands and knees, take cover under a desk, and hold on until shaking stops."
        },
        {
            question: "In case of fire, why shouldn't you use elevators?",
            options: ["They're slow", "Power might fail", "Too crowded", "Not comfortable"],
            correct: 1,
            explanation: "Elevators can lose power during fires, trapping you inside."
        },
        {
            question: "What should you do if caught in a flood?",
            options: ["Drive through water", "Go to highest floor", "Swim to safety", "Wait in basement"],
            correct: 1,
            explanation: "Move to the highest floor and wait for rescue. Avoid flooded areas."
        }
    ];
    
    let currentQuestion = 0;
    let score = 0;
    
    function showQuestion() {
        const q = questions[currentQuestion];
        container.innerHTML = `
            <div class="quiz-header">
                <h2>🧠 Safety Knowledge Quiz</h2>
                <div class="quiz-progress">Question ${currentQuestion + 1} of ${questions.length}</div>
            </div>
            
            <div class="quiz-question">
                <h3>${q.question}</h3>
                <div class="quiz-options">
                    ${q.options.map((option, index) => `
                        <button onclick="answerQuestion(${index})" class="quiz-option">
                            ${option}
                        </button>
                    `).join('')}
                </div>
            </div>
            
            <div class="quiz-feedback" id="quizFeedback"></div>
        `;
    }
    
    window.answerQuestion = function(selectedIndex) {
        const q = questions[currentQuestion];
        const feedback = document.getElementById('quizFeedback');
        
        if (selectedIndex === q.correct) {
            score++;
            feedback.innerHTML = `<div class="correct">✅ Correct! ${q.explanation}</div>`;
        } else {
            feedback.innerHTML = `<div class="incorrect">❌ Incorrect. ${q.explanation}</div>`;
        }
        
        setTimeout(() => {
            currentQuestion++;
            if (currentQuestion < questions.length) {
                showQuestion();
            } else {
                showQuizResults();
            }
        }, 2000);
    }
    
    function showQuizResults() {
        const percentage = Math.round((score / questions.length) * 100);
        container.innerHTML = `
            <div class="quiz-results">
                <h2>Quiz Complete!</h2>
                <div class="score-display">
                    <div class="score-number">${percentage}%</div>
                    <div class="score-text">${score} out of ${questions.length} correct</div>
                </div>
                <div class="score-message">
                    ${percentage >= 80 ? '🌟 Excellent! You\'re well prepared!' : 
                      percentage >= 60 ? '👍 Good job! Review the topics you missed.' : 
                      '📚 Keep learning! Practice more simulations.'}
                </div>
                <button onclick="completeSimulation(${percentage})" class="btn-primary">Continue</button>
            </div>
        `;
    }
    
    showQuestion();
}

function simulationAction(action) {
    const feedback = document.getElementById('feedback');
    let message = '';
    let points = 0;
    
    if (currentSimulation === 'earthquake') {
        switch(simulationStep) {
            case 0:
                if (action === 'drop') {
                    message = '✅ Correct! You dropped to the ground. Now what?';
                    points = 25;
                    updateActionButtons(['cover', 'wait', 'call']);
                    updateActionText(['Take cover under desk', 'Wait and see', 'Call for help']);
                } else {
                    message = '❌ Wrong choice! You should DROP first. Try again.';
                    points = 0;
                }
                break;
            case 1:
                if (action === 'cover') {
                    message = '✅ Great! You took cover. Now hold on!';
                    points = 25;
                    updateActionButtons(['hold', 'run', 'look']);
                    updateActionText(['Hold on to desk legs', 'Run to exit', 'Look around']);
                } else {
                    message = '❌ You should take COVER under the desk!';
                    points = 0;
                }
                break;
            case 2:
                if (action === 'hold') {
                    message = '✅ Perfect! You completed Drop-Cover-Hold! Shaking has stopped.';
                    points = 25;
                    setTimeout(() => completeSimulation(75), 2000);
                } else {
                    message = '❌ HOLD on until the shaking stops!';
                    points = 0;
                }
                break;
        }
    }
    
    simulationScore += points;
    feedback.innerHTML = `<div class="${points > 0 ? 'correct' : 'incorrect'}">${message}</div>`;
    
    if (points > 0) simulationStep++;
}

function updateActionButtons(actions) {
    const buttons = document.querySelectorAll('.action-btn');
    actions.forEach((action, index) => {
        if (buttons[index]) {
            buttons[index].onclick = () => simulationAction(action);
        }
    });
}

function updateActionText(texts) {
    const buttons = document.querySelectorAll('.action-btn');
    texts.forEach((text, index) => {
        if (buttons[index]) {
            buttons[index].textContent = text;
        }
    });
}

function startSimulationTimer() {
    let seconds = 0;
    const timer = setInterval(() => {
        seconds++;
        const timerElement = document.getElementById('simTimer');
        if (timerElement) {
            timerElement.textContent = `Time: ${seconds}s`;
        } else {
            clearInterval(timer);
        }
    }, 1000);
}

function completeSimulation(score) {
    userProgress.simulations++;
    userProgress.avgScore = Math.round((userProgress.avgScore + score) / 2);
    userProgress.timeSpent += 0.5;
    
    saveProgress();
    updateProgressDisplay();
    
    document.getElementById('simulationModal').style.display = 'none';
    alert(`Simulation completed! Score: ${score}%`);
    
    currentSimulation = null;
    simulationStep = 0;
    simulationScore = 0;
}
