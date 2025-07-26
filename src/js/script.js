// Import WebSocket manager
import wsManager from './websocket.js';
import { addGoalToUI } from './dataLoader.js';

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
    setupChatEventListeners();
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

// Chat functionality
function setupChatEventListeners() {
    const floatingChatBtn = document.getElementById('floatingChatBtn');
    const chatModal = document.getElementById('chatModal');
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessage');
    const chatMessages = document.getElementById('chatMessages');
    const closeChatBtn = chatModal.querySelector('.close-modal');

    // Open chat modal
    floatingChatBtn.addEventListener('click', () => {
        chatModal.style.display = 'flex';
        chatInput.focus();
    });

    // Close chat modal
    closeChatBtn.addEventListener('click', () => {
        chatModal.style.display = 'none';
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === chatModal) {
            chatModal.style.display = 'none';
        }
    });

    // Send message on button click
    sendMessageBtn.addEventListener('click', sendChatMessage);

    // Send message on Enter key
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatMessage();
        }
    });
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    const message = chatInput.value.trim();

    if (!message) return;

    // Add user message to chat
    addMessageToChat('user', message);
    chatInput.value = '';

    // Show typing indicator
    showTypingIndicator();

    // Simulate AI response (replace with actual AI integration)
    setTimeout(() => {
        hideTypingIndicator();
        const aiResponse = generateAIResponse(message);
        addMessageToChat('ai', aiResponse);
    }, 1000 + Math.random() * 2000);
}

function addMessageToChat(sender, message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    messageDiv.innerHTML = `<p>${message}</p>`;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function generateAIResponse(userMessage) {
    const responses = {
        'hello': 'Hello! How can I help you with your goals today?',
        'help': 'I can help you with:\n• Creating new goals\n• Tracking progress\n• Setting milestones\n• Getting motivation\n• Answering questions about your goals\n\nWhat would you like to know?',
        'goal': 'I can help you create and manage goals! Would you like to:\n• Create a new goal with AI assistance\n• Review your current goals\n• Get tips for achieving your goals\n• Set up milestones for existing goals',
        'progress': 'I can help you track your progress! You can:\n• View your current progress\n• Get detailed analytics\n• Set up progress reminders\n• Celebrate milestones\n\nWhat specific progress would you like to check?',
        'motivation': 'Here are some motivational tips:\n• Break big goals into smaller steps\n• Celebrate small wins\n• Track your progress visually\n• Share goals with friends for accountability\n• Remember why you started\n\nWhat goal are you working on?',
        'default': 'I\'m here to help you achieve your goals! I can assist with:\n• Goal creation and planning\n• Progress tracking\n• Motivation and tips\n• Milestone setting\n• Answering questions about your journey\n\nWhat would you like to work on today?'
    };

    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        return responses.hello;
    } else if (lowerMessage.includes('help')) {
        return responses.help;
    } else if (lowerMessage.includes('goal')) {
        return responses.goal;
    } else if (lowerMessage.includes('progress')) {
        return responses.progress;
    } else if (lowerMessage.includes('motivation') || lowerMessage.includes('motivate')) {
        return responses.motivation;
    } else {
        return responses.default;
    }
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