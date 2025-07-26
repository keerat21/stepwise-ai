// progress data

// goals data

// plans data

// stats data
console.log('Window loaded');

// Import WebSocket manager
import wsManager from './websocket.js';

// Data declarations
const statsData = {
    completedGoals: 5,
    weekStreak: 1,
    priorityGoals: 3
};

// Initialize with default data
const progressData = [
    { day: 'Mon', status: 'completed', icon: 'check', task: 'Career Goal' },
    { day: 'Tue', status: 'completed', icon: 'check', task: 'Learning' },
    { day: 'Wed', status: 'missed', icon: 'times', task: 'Health' },
    { day: 'Thu', status: 'completed', icon: 'check', task: 'Project' },
    { day: 'Fri', status: 'current', icon: 'circle', task: 'Today' },
    { day: 'Sat', status: null, icon: null, task: 'Weekend' },
    { day: 'Sun', status: null, icon: null, task: 'Weekend' }
];

// Sample data for goals and plans
let goals = [];

// Load test data
async function loadTestData() {
    try {
        const response = await fetch('/test.json');
        const testData = await response.json();

        goals = testData.goal.map(goal => ({
            ...goal,
            id: Math.floor(Math.random() * 1000), // Generate random ID
            progress: Math.floor(Math.random() * 100), // Generate random progress
            createdAt: new Date().toISOString().split('T')[0], // Current date
            aiGenerated: true,
            emailUpdates: {
                daily: goal.email_updates === 'daily',
                weekly: goal.email_updates === 'weekly',
                aiSuggestions: true,
                adaptive: false
            }
        }));

        // Add routine data to the first goal
        if (testData.routine && testData.routine.length > 0) {
            goals[0].milestones = testData.routine;
        }

        // Load goals into UI
        loadGoals();
    } catch (error) {
        console.error('Error loading test data:', error);
    }
}

// UI Functions
function loadGoals() {
    // Clear existing goals
    const plansSection = document.querySelector('.plans');
    if (!plansSection) return;

    plansSection.innerHTML = `
        <div class="section-header">
            <h2>Plans</h2>
            <div class="header-actions">
                <button class="expand-all-btn" title="Expand/Collapse All">
                    <i class="fas fa-chevron-down"></i>
                </button>
            </div>
        </div>
    `;

    // Add click handler for expand/collapse all button
    const expandAllBtn = plansSection.querySelector('.expand-all-btn');
    expandAllBtn.addEventListener('click', function () {
        const isExpanded = this.classList.contains('expanded');
        const icon = this.querySelector('i');

        // Toggle button state
        this.classList.toggle('expanded');
        icon.style.transform = isExpanded ? 'rotate(0)' : 'rotate(180deg)';

        // Toggle all plan items
        const planItems = plansSection.querySelectorAll('.plan-item');
        planItems.forEach(item => {
            if (isExpanded) {
                item.classList.add('collapsed');
            } else {
                item.classList.remove('collapsed');
            }
        });
    });

    // Add each goal to the UI
    goals.forEach(goal => {
        addGoalToUI(goal);
    });
}

export function addGoalToUI(goal) {
    const plansSection = document.querySelector('.plans');
    if (!plansSection) return;

    const planItem = document.createElement('div');
    planItem.className = 'plan-item';

    // Create plan header with AI badge if AI-generated
    const planHeader = document.createElement('div');
    planHeader.className = 'plan-header';

    const aiBadge = goal.aiGenerated ? '<span class="ai-badge"><i class="fas fa-robot"></i> AI Plan</span>' : '';

    planHeader.innerHTML = `
        <div class="plan-title-container">
            <button class="toggle-btn">
                <i class="fas fa-chevron-down"></i>
            </button>
            <h3>${goal.title}</h3>
            ${aiBadge}
        </div>
        <button class="delete-btn" data-id="${goal.id}"><i class="far fa-trash-alt"></i></button>
    `;

    planItem.appendChild(planHeader);

    // Add category and deadline info
    const planInfo = document.createElement('div');
    planInfo.className = 'plan-info';

    // Format the deadline date
    const deadlineDate = new Date(goal.deadline);
    const formattedDate = deadlineDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    planInfo.innerHTML = `
        <div class="plan-category"><i class="fas fa-tag"></i> ${goal.category.charAt(0).toUpperCase() + goal.category.slice(1)}</div>
        <div class="plan-deadline"><i class="fas fa-calendar-check"></i> Due ${formattedDate}</div>
    `;

    planItem.appendChild(planInfo);

    // Create a container for all plan days
    const planContent = document.createElement('div');
    planContent.className = 'plan-content';

    // Add milestones as plan days
    goal.milestones.forEach((milestone, index) => {
        const planDay = document.createElement('div');
        planDay.className = 'plan-day' + (index < 1 ? ' active' : '');

        // Extract date from milestone if it contains a date in parentheses
        let milestoneText = milestone;
        let dateStr = '';

        const dateMatch = milestone.match(/\((.*?)\)$/);
        if (dateMatch) {
            milestoneText = milestone.replace(/\s*\(.*?\)$/, '');
            dateStr = `<span class="milestone-date">${dateMatch[1]}</span>`;
        }

        const mainTask = milestone.split("• Focus:")[0];
        let subTasks = [];
        let focus = "";
        if (milestone.split("• Focus:")[1]) {
            focus = (milestone.split("• Focus:")[1].split("•")[0]);
            console.log("focus", focus);

            if (mainTask && focus) {
                subTasks = milestone.split("• Focus:")[1].split("•");
                subTasks.shift();
            }
        }

        planDay.innerHTML = `
            <div class="milestone-container">
                <div class="milestone-header">
                    <span class="milestone-text">${mainTask}</span>
                    <span class="date-text">${dateStr}</span>
                    <i class="fas fa-chevron-down"></i>
                </div>
                <div class="milestone-content">
                    ${focus ? `<div class="focus-section">
                        <h4>Focus:</h4>
                        <div class="focus-text">${focus}</div>
                    </div>` : ''}
                    ${subTasks.length > 0 ? `<div class="subtasks-section">
                        <h4>Sub Tasks:</h4>
                        ${subTasks.map((task, index) => `
                            <div class="subtask-container">
                                <div class="subtask-header">
                                    <i class="fas fa-circle"></i>
                                    <span class="subtask-title">${task.trim()}</span>
                                    <i class="fas fa-chevron-right subtask-arrow"></i>
                                </div>
                                <div class="subtask-content">
                                    <div class="subtask-details">
                                        <div class="subtask-description">${task.trim()}</div>
                                        <div class="subtask-actions">
                                            <button class="subtask-btn complete-btn" onclick="event.stopPropagation(); this.closest('.subtask-container').classList.add('completed')">
                                                <i class="fas fa-check"></i> Complete
                                            </button>
                                            <button class="subtask-btn edit-btn" onclick="event.stopPropagation();">
                                                <i class="fas fa-edit"></i> Edit
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>` : ''}
                </div>
            </div>
        `;

        // Add click handler for milestone header
        const milestoneHeader = planDay.querySelector('.milestone-header');
        milestoneHeader.addEventListener('click', function (e) {
            e.stopPropagation();
            const container = this.closest('.milestone-container');
            container.classList.toggle('expanded');
            const icon = this.querySelector('.fa-chevron-down');
            icon.style.transform = container.classList.contains('expanded') ? 'rotate(180deg)' : 'rotate(0)';
        });

        // Add click handlers for subtask containers
        const subtaskContainers = planDay.querySelectorAll('.subtask-container');
        subtaskContainers.forEach(container => {
            const header = container.querySelector('.subtask-header');
            header.addEventListener('click', function (e) {
                e.stopPropagation();
                if (!e.target.closest('.subtask-btn')) {
                    container.classList.toggle('expanded');
                    const arrow = this.querySelector('.subtask-arrow');
                    arrow.style.transform = container.classList.contains('expanded') ? 'rotate(90deg)' : 'rotate(0)';
                }
            });

            // Prevent clicks inside subtask content from bubbling up
            const content = container.querySelector('.subtask-content');
            content.addEventListener('click', function (e) {
                e.stopPropagation();
            });
        });

        // Prevent clicks inside milestone content from bubbling up
        const milestoneContent = planDay.querySelector('.milestone-content');
        milestoneContent.addEventListener('click', function (e) {
            e.stopPropagation();
        });

        planContent.appendChild(planDay);
    });

    // Add email update status
    if (goal.emailUpdates.daily || goal.emailUpdates.weekly) {
        const emailStatus = document.createElement('div');
        emailStatus.className = 'email-status';

        const updateTypes = [];
        if (goal.emailUpdates.daily) updateTypes.push('Daily');
        if (goal.emailUpdates.weekly) updateTypes.push('Weekly');
        if (goal.emailUpdates.aiSuggestions) updateTypes.push('AI Tips');
        if (goal.emailUpdates.adaptive) updateTypes.push('Adaptive');

        emailStatus.innerHTML = `
            <i class="fas fa-envelope"></i> Email updates: ${updateTypes.join(', ')}
        `;

        planContent.appendChild(emailStatus);
    }

    planItem.appendChild(planContent);

    // Add click handler for plan toggle
    const toggleBtn = planHeader.querySelector('.toggle-btn');
    toggleBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        planItem.classList.toggle('collapsed');
        const icon = this.querySelector('.fa-chevron-down');
        icon.style.transform = planItem.classList.contains('collapsed') ? 'rotate(-90deg)' : 'rotate(0)';
    });

    // Add event listener to delete button
    const deleteBtn = planHeader.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        deleteGoal(goal.id);
        planItem.remove();
    });

    // Add to plans section
    plansSection.appendChild(planItem);
}

function deleteGoal(id) {
    goals = goals.filter(goal => goal.id !== id);
}

// WebSocket Functions
function initializeWebSocket() {
    const userData = JSON.parse(localStorage.getItem('stepwise_user'));
    if (userData && userData.id) {
        // Connect to WebSocket
        wsManager.connect(userData.id);
        console.log('WebSocket connected user:', userData);

        // Set up message handlers
        wsManager.on('stats', updateStatsData);
        wsManager.on('progress', updateProgress);
    } else {
        console.error('No user ID found');
    }
}

// Update Functions
function updateStats() {
    const completedGoalsElement = document.getElementById('completed-goals');
    const weekStreakElement = document.getElementById('week-streak');
    const priorityGoalsElement = document.getElementById('priority-goals');

    if (completedGoalsElement) completedGoalsElement.textContent = statsData.completedGoals;
    if (weekStreakElement) weekStreakElement.textContent = statsData.weekStreak;
    if (priorityGoalsElement) priorityGoalsElement.textContent = statsData.priorityGoals;
}

function updateProgress(newProgress) {
    const progressContainer = document.querySelector('.progress-days');
    if (!progressContainer) return;

    // Clear existing progress
    progressContainer.innerHTML = '';

    // Add new progress items
    newProgress.forEach(item => {
        const dayColumn = document.createElement('div');
        dayColumn.classList.add('day-column');
        if (item.status) {
            dayColumn.classList.add(item.status);
        }

        const dayNumber = document.createElement('div');
        dayNumber.classList.add('day-number');
        dayNumber.textContent = item.day;

        const dayStatus = document.createElement('div');
        dayStatus.classList.add('day-status');
        if (item.icon) {
            dayStatus.innerHTML = `<i class="fas fa-${item.icon}"></i>`;
        }

        const dayTask = document.createElement('div');
        dayTask.classList.add('day-task');
        dayTask.textContent = item.task;

        dayColumn.appendChild(dayNumber);
        dayColumn.appendChild(dayStatus);
        dayColumn.appendChild(dayTask);
        progressContainer.appendChild(dayColumn);
    });
}

function updateStatsData(newStats) {
    statsData.completedGoals = newStats.completedGoals || statsData.completedGoals;
    statsData.weekStreak = newStats.weekStreak || statsData.weekStreak;
    statsData.priorityGoals = newStats.priorityGoals || statsData.priorityGoals;
    updateStats();
}

// Initialize the UI
function initializeUI() {
    updateStats();
    updateProgress(progressData);
    loadTestData(); // Load test data instead of loadGoals
}

// Event Listeners
console.log('Window loaded');

window.addEventListener('DOMContentLoaded', () => {
    initializeWebSocket();
    initializeUI();
});
