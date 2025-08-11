// Import WebSocket manager
import wsManager from './websocket.js';
import { addGoalToUI } from './dataLoader.js';
import Chatbot from './chatbot.js';

// Generate a unique ID combining multiple factors
function generateUniqueId() {
    // Get current timestamp
    const timestamp = Date.now();

    // Get random number
    const random = Math.random().toString(36).substring(2, 15);

    // Get user ID from localStorage
    const userData = JSON.parse(localStorage.getItem('stepwise_user'));
    const userId = userData ? userData.id : 'unknown';

    // Combine all factors
    return `goal_${userId}_${timestamp}_${random}`;
}

const goalModal = document.getElementById('goalModal');
const startGoalBtn = document.querySelector('.start-goal');
const closeModalBtn = document.querySelector('.close-modal');
const cancelBtn = document.querySelector('.cancel-btn');
const goalForm = document.getElementById('goalForm');
const addMilestoneBtn = document.querySelector('.add-milestone');
const milestoneInputs = document.querySelector('.milestone-inputs');
const submitBtn = document.querySelector('.submit-btn');


// Event Listeners
window.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
});

function setupEventListeners() {
    startGoalBtn.addEventListener('click', openModal);

    // Close modal
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === goalModal) {
            closeModal();
        }
    });

    // Add milestone
    addMilestoneBtn.addEventListener('click', addMilestoneInput);

    // Form submission
    goalForm.addEventListener('submit', handleFormSubmit);

    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const planItem = this.closest('.plan-item');
            if (planItem) {
                planItem.remove();
            }
        });
    });
}

// Modal Functions
function openModal() {
    goalModal.style.display = 'flex';
}

function closeModal() {
    goalModal.style.display = 'none';
    resetForm();
}

// Form Functions
function resetForm() {
    goalForm.reset();

    // Reset milestone inputs to just one empty input
    milestoneInputs.innerHTML = `
        <div class="milestone-input">
            <input type="text" placeholder="Add milestone or let AI generate">
            <button type="button" class="add-milestone">+</button>
        </div>
    `;

    // Re-add event listener to the new add milestone button
    document.querySelector('.add-milestone').addEventListener('click', addMilestoneInput);
}

function addMilestoneInput() {
    const newInput = document.createElement('div');
    newInput.className = 'milestone-input';
    newInput.innerHTML = `
        <input type="text" placeholder="Add milestone">
        <button type="button" class="remove-milestone">-</button>
    `;

    // Add event listener to the remove button
    const removeBtn = newInput.querySelector('.remove-milestone');
    removeBtn.addEventListener('click', function () {
        this.closest('.milestone-input').remove();
    });

    // Add the new input before the add button
    milestoneInputs.appendChild(newInput);
}

function handleFormSubmit(e) {
    e.preventDefault();
    // Get user ID from localStorage
    const userData = JSON.parse(localStorage.getItem('stepwise_user'));
    const userId = userData ? userData.id : 'unknown';

    // Show processing animation
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    submitBtn.disabled = true;

    // Get form values
    const title = document.getElementById('goalTitle').value;
    const category = document.getElementById('goalCategory').value;
    const deadline = document.getElementById('goalDeadline').value;
    const description = document.getElementById('goalDescription').value;

    // Get milestones
    const milestoneElements = document.querySelectorAll('.milestone-input input');
    let milestones = [];
    milestoneElements.forEach(input => {
        if (input.value.trim() !== '') {
            milestones.push(input.value.trim());
        }
    });

    // If no milestones provided, generate AI milestones based on the goal type
    if (milestones.length === 0) {
        milestones = generateAIMilestones(category, title, description, deadline);
    }

    // Get email preferences
    const dailyUpdates = document.getElementById('dailyUpdates').checked;
    const weeklyReports = document.getElementById('weeklyReports').checked;
    const aiSuggestions = document.getElementById('aiSuggestions').checked;
    const adaptivePlans = document.getElementById('adaptivePlans').checked;

    // Generate a unique ID for the goal
    const goalId = generateUniqueId();
    console.log('Generated goal ID:', goalId);

    // Prepare the message to send
    const messageToSend = {
        type: "add_goal",
        args: {
            "user": userId,
            "title": title,
            "category": category,
            "description": description,
            "deadline": deadline,
            "milestones": milestones,
            "emailUpdates": [
                ...(dailyUpdates ? ['daily'] : []),
                ...(weeklyReports ? ['weekly'] : []),
                ...(aiSuggestions ? ['aiSuggestions'] : []),
                ...(adaptivePlans ? ['adaptive'] : [])
            ]
        }
    };

    // Log the exact message being sent
    console.log('Sending WebSocket message:', JSON.stringify(messageToSend, null, 2));

    // Send goal data through WebSocket
    wsManager.send(messageToSend);

    // Close the goal modal
    closeModal();

    // Show loading modal
    const loadingModal = document.getElementById('loadingModal');
    loadingModal.style.display = 'flex';

    // Reset button
    submitBtn.innerHTML = 'Create with AI';
    submitBtn.disabled = false;
}

// Generate AI milestones based on goal category and description
function generateAIMilestones(category, title, description, deadline) {

    const milestonesByCategory = {
        'fitness': [
            'Complete initial fitness assessment',
            'Establish baseline metrics',
            'Reach 25% of target goal',
            'Reach 50% of target goal',
            'Reach 75% of target goal',
            'Achieve final target goal'
        ],
        'career': [
            'Research industry requirements',
            'Update professional profile',
            'Acquire necessary certifications',
            'Build professional network',
            'Apply knowledge in real-world scenarios',
            'Achieve career milestone'
        ],
        'education': [
            'Gather learning resources',
            'Complete basic concepts',
            'Practice foundational skills',
            'Apply knowledge in projects',
            'Test proficiency level',
            'Achieve mastery'
        ],
        'finance': [
            'Track current spending patterns',
            'Create budget plan',
            'Reduce unnecessary expenses',
            'Establish emergency fund',
            'Implement investment strategy',
            'Reach financial target'
        ],
        'personal': [
            'Set specific measurable targets',
            'Establish daily routine',
            'Develop supporting habits',
            'Overcome initial challenges',
            'Adjust approach based on progress',
            'Achieve personal milestone'
        ],
        'health': [
            'Complete health assessment',
            'Establish healthy routines',
            'Implement dietary changes',
            'Develop consistent exercise habit',
            'Monitor progress metrics',
            'Reach health target'
        ],
        'creative': [
            'Define project scope and vision',
            'Gather necessary resources and tools',
            'Complete initial draft/prototype',
            'Review and refine work',
            'Get feedback from others',
            'Finalize creative project'
        ],
        'relationship': [
            'Identify relationship goals',
            'Improve communication patterns',
            'Practice active listening',
            'Schedule quality time together',
            'Work through challenges',
            'Celebrate relationship milestones'
        ],
        'travel': [
            'Research destination options',
            'Create budget and savings plan',
            'Book transportation and accommodations',
            'Plan itinerary and activities',
            'Prepare necessary documents',
            'Complete travel experience'
        ],
        'other': [
            'Define specific goal parameters',
            'Break down goal into actionable steps',
            'Establish progress tracking method',
            'Complete 25% of goal',
            'Complete 50% of goal',
            'Complete 75% of goal',
            'Achieve final goal'
        ]
    };

    // Get default milestones for the category
    let milestones = milestonesByCategory[category] || milestonesByCategory['other'];

    // Customize milestones based on title and description if appropriate
    if (title.toLowerCase().includes('learn') || description.toLowerCase().includes('learn')) {
        milestones = [
            'Gather learning resources and materials',
            'Master foundational concepts',
            'Complete beginner exercises/projects',
            'Apply knowledge in intermediate projects',
            'Tackle advanced concepts',
            'Demonstrate mastery through final project'
        ];
    }

    // Calculate timeframes based on deadline
    if (deadline) {
        const now = new Date();
        const end = new Date(deadline);
        const totalDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));

        if (totalDays > 30) {
            // Add timeframe hints for longer goals
            milestones = milestones.map((milestone, index) => {
                const daysPerMilestone = Math.floor(totalDays / milestones.length);
                const milestoneDate = new Date(now);
                milestoneDate.setDate(milestoneDate.getDate() + (daysPerMilestone * index));
                const dateStr = milestoneDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                return `${milestone} (${dateStr})`;
            });
        }
    }

    return milestones;
}


function showNotification(message, isEmail = false) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';

    // Add icon based on notification type
    const icon = isEmail ? '<i class="fas fa-envelope"></i>' : '<i class="fas fa-robot"></i>';
    notification.innerHTML = `${icon} <span>${message}</span>`;

    // Add styles
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = isEmail ? '#4a6cf7' : 'var(--primary-color)';
    notification.style.color = 'white';
    notification.style.padding = '12px 20px';
    notification.style.borderRadius = 'var(--border-radius)';
    notification.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    notification.style.zIndex = '1001';
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(20px)';
    notification.style.transition = 'all 0.3s ease';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.gap = '10px';

    // Add to body
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';

        // Remove from DOM after fade out
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}



// Listen for WebSocket messages
export const add_goal_from_server = (data) => {
    console.log('Received goal response:', data);

    // Hide loading modal
    const loadingModal = document.getElementById('loadingModal');
    if (loadingModal) {
        loadingModal.style.display = 'none';
    }

    // Create goal object from received data
    const newGoal = {
        id: generateUniqueId(),
        title: data.title,
        category: data.category,
        deadline: data.deadline,
        description: data.description,
        milestones: data.routine || [],
        emailUpdates: {
            daily: data.emailUpdates?.includes('daily') || false,
            weekly: data.emailUpdates?.includes('weekly') || false,
            aiSuggestions: data.emailUpdates?.includes('aiSuggestions') || false,
            adaptive: data.emailUpdates?.includes('adaptive') || false
        },
        progress: data.progress || 0,
        createdAt: data.createdAt || new Date().toISOString().split('T')[0],
        aiGenerated: true
    };

    // Update UI with the new goal
    addGoalToUI(newGoal);

    // Show success notification
    showNotification('Goal created successfully with AI recommendations!');
    setTimeout(() => {
        showNotification('First email update scheduled for tomorrow at 8:00 AM');
    }, 3000);

};


// Example of sending a message
function sendUserMessage(text) {
    const message = {
        role: "user",
        content: text
    };
    wsManager.send(message);
}