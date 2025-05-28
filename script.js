const goalModal = document.getElementById('goalModal');
const startGoalBtn = document.querySelector('.start-goal');
const closeModalBtn = document.querySelector('.close-modal');
const cancelBtn = document.querySelector('.cancel-btn');
const goalForm = document.getElementById('goalForm');
const addMilestoneBtn = document.querySelector('.add-milestone');
const milestoneInputs = document.querySelector('.milestone-inputs');
const submitBtn = document.querySelector('.submit-btn');

// Sample data for goals and plans
let goals = [
    {
        id: 1,
        title: 'Learn Piano',
        category: 'education',
        deadline: '2025-12-30',
        description: 'Learn to play the piano from beginner to intermediate level',
        milestones: ['Master basic scales and chords', 'Play simple songs with two hands', 'Learn to read sheet music', 'Perform a piece from memory'],
        emailUpdates: { daily: true, weekly: true, aiSuggestions: true, adaptive: false },
        progress: 30,
        createdAt: '2025-05-20',
        aiGenerated: true
    },
    {
        id: 2,
        title: 'Start a Business',
        category: 'career',
        deadline: '2025-08-15',
        description: 'Launch my e-commerce store specializing in sustainable products',
        milestones: ['Develop business plan', 'Set up website and payment processing', 'Source initial inventory', 'Launch marketing campaign', 'Reach first 100 customers'],
        emailUpdates: { daily: true, weekly: true, aiSuggestions: true, adaptive: true },
        progress: 15,
        createdAt: '2025-05-18',
        aiGenerated: true
    },
    {
        id: 3,
        title: 'Write a Novel',
        category: 'creative',
        deadline: '2026-01-15',
        description: 'Complete a 50,000 word fiction novel in the mystery genre',
        milestones: ['Develop character profiles', 'Create plot outline', 'Write first three chapters', 'Complete first draft', 'Edit and revise', 'Submit to publishers'],
        emailUpdates: { daily: true, weekly: true, aiSuggestions: true, adaptive: false },
        progress: 5,
        createdAt: '2025-05-22',
        aiGenerated: true
    }
];

// Event Listeners
window.addEventListener('DOMContentLoaded', () => {
    loadGoals();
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
        btn.addEventListener('click', function(e) {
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
    removeBtn.addEventListener('click', function() {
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
    
    setTimeout(() => {
        // Create new goal object
        const newGoal = {
            id: goals.length + 1,
            title,
            category,
            deadline,
            description,
            milestones,
            emailUpdates: { 
                daily: dailyUpdates, 
                weekly: weeklyReports,
                aiSuggestions: aiSuggestions,
                adaptive: adaptivePlans
            },
            progress: 0,
            createdAt: new Date().toISOString().split('T')[0],
            aiGenerated: true
        };
        
        // Add goal to the array
        goals.push(newGoal);
        
        // Update UI
        addGoalToUI(newGoal);
        
        // Reset button
        submitBtn.innerHTML = 'Create with AI';
        submitBtn.disabled = false;
        
        // Close modal
        closeModal();
        
        // Show success message and email notification
        showNotification('Goal created successfully with AI recommendations!');
        setTimeout(() => {
            showNotification('First email update scheduled for tomorrow at 8:00 AM');
        }, 3000);
    }, 2000);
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

// UI Functions
function loadGoals() {
    // Clear existing goals
    const plansSection = document.querySelector('.plans');
    plansSection.innerHTML = `
        <div class="section-header">
            <h2>Plans</h2>
        </div>
    `;
    
    // Add each goal to the UI
    goals.forEach(goal => {
        addGoalToUI(goal);
    });
}

function addGoalToUI(goal) {
    const plansSection = document.querySelector('.plans');
    
    const planItem = document.createElement('div');
    planItem.className = 'plan-item';
    
    // Create plan header with AI badge if AI-generated
    const planHeader = document.createElement('div');
    planHeader.className = 'plan-header';
    
    const aiBadge = goal.aiGenerated ? '<span class="ai-badge"><i class="fas fa-robot"></i> AI Plan</span>' : '';
    
    planHeader.innerHTML = `
        <div class="plan-title-container">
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
        
        planDay.innerHTML = `
            <span class="milestone-text">${milestoneText}</span>
            ${dateStr}
            <i class="fas fa-chevron-right"></i>
        `;
        
        planItem.appendChild(planDay);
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
        
        planItem.appendChild(emailStatus);
    }
    
    // Add event listener to delete button
    const deleteBtn = planHeader.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', function(e) {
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


