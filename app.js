/**
 * FocusFlow - ADHD Focus Helper
 * A simple, distraction-free task manager designed for ADHD minds
 */

class FocusFlow {
    constructor() {
        this.tasks = [];
        this.completedCount = 0;
        this.storageKey = 'focusflow_tasks';
        this.completedKey = 'focusflow_completed';

        // DOM Elements
        this.elements = {
            currentTask: document.getElementById('currentTask'),
            focusCard: document.getElementById('focusCard'),
            doneBtn: document.getElementById('doneBtn'),
            skipBtn: document.getElementById('skipBtn'),
            quickAddInput: document.getElementById('quickAddInput'),
            addBtn: document.getElementById('addBtn'),
            toggleBrainDump: document.getElementById('toggleBrainDump'),
            brainDumpContainer: document.getElementById('brainDumpContainer'),
            brainDumpTextarea: document.getElementById('brainDumpTextarea'),
            processDumpBtn: document.getElementById('processDumpBtn'),
            toggleQueue: document.getElementById('toggleQueue'),
            queueContainer: document.getElementById('queueContainer'),
            queueCount: document.getElementById('queueCount'),
            toggleArrow: document.getElementById('toggleArrow'),
            taskList: document.getElementById('taskList'),
            shuffleBtn: document.getElementById('shuffleBtn'),
            clearBtn: document.getElementById('clearBtn'),
            celebration: document.getElementById('celebration'),
            allDoneOverlay: document.getElementById('allDoneOverlay'),
            addMoreBtn: document.getElementById('addMoreBtn'),
            tip: document.getElementById('tip')
        };

        // ADHD-friendly tips
        this.tips = [
            "💡 Break big tasks into tiny steps. \"Clean room\" → \"Pick up 5 things\"",
            "💡 Set a timer for 10 minutes. You can do anything for 10 minutes!",
            "💡 Done is better than perfect. Progress over perfection!",
            "💡 Stuck? Just do the first tiny step. Momentum will follow.",
            "💡 Feeling overwhelmed? Use Brain Dump mode to clear your head.",
            "💡 Reward yourself after completing tasks. You deserve it!",
            "💡 Can't decide what's next? Hit shuffle and let fate decide!",
            "💡 If a task feels too big, it probably is. Break it down!",
            "💡 Taking breaks isn't slacking—it's refueling your focus.",
            "💡 Your brain isn't broken, it just works differently. That's okay!"
        ];

        this.celebrationMessages = [
            { emoji: "🎉", text: "Awesome!" },
            { emoji: "⭐", text: "Nailed it!" },
            { emoji: "🚀", text: "Crushing it!" },
            { emoji: "💪", text: "You're unstoppable!" },
            { emoji: "🔥", text: "On fire!" },
            { emoji: "✨", text: "Brilliant!" },
            { emoji: "🏆", text: "Champion!" },
            { emoji: "💯", text: "Perfect!" }
        ];

        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.updateDisplay();
        this.showRandomTip();
    }

    // ==================
    // Event Listeners
    // ==================

    setupEventListeners() {
        // Done button
        this.elements.doneBtn.addEventListener('click', () => this.completeCurrentTask());

        // Skip button
        this.elements.skipBtn.addEventListener('click', () => this.skipCurrentTask());

        // Quick add
        this.elements.addBtn.addEventListener('click', () => this.quickAdd());
        this.elements.quickAddInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.quickAdd();
        });

        // Brain dump toggle
        this.elements.toggleBrainDump.addEventListener('click', () => this.toggleBrainDump());

        // Process brain dump
        this.elements.processDumpBtn.addEventListener('click', () => this.processBrainDump());

        // Queue toggle
        this.elements.toggleQueue.addEventListener('click', () => this.toggleQueue());

        // Shuffle button
        this.elements.shuffleBtn.addEventListener('click', () => this.shuffleTasks());

        // Clear button
        this.elements.clearBtn.addEventListener('click', () => this.clearAllTasks());

        // Add more button (from all done overlay)
        this.elements.addMoreBtn.addEventListener('click', () => this.hideAllDone());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    handleKeyboard(e) {
        // Don't trigger shortcuts when typing in inputs
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        switch (e.key.toLowerCase()) {
            case 'enter':
                e.preventDefault();
                this.completeCurrentTask();
                break;
            case 's':
                e.preventDefault();
                this.skipCurrentTask();
                break;
            case 'n':
                e.preventDefault();
                this.elements.quickAddInput.focus();
                break;
        }
    }

    // ==================
    // Task Management
    // ==================

    addTask(text) {
        const trimmed = text.trim();
        if (!trimmed) return false;

        this.tasks.push({
            id: Date.now() + Math.random(),
            text: trimmed,
            createdAt: new Date().toISOString()
        });

        this.saveToStorage();
        this.updateDisplay();
        return true;
    }

    quickAdd() {
        const text = this.elements.quickAddInput.value;
        if (this.addTask(text)) {
            this.elements.quickAddInput.value = '';
            this.elements.quickAddInput.focus();
        }
    }

    completeCurrentTask() {
        if (this.tasks.length === 0) return;

        // Remove the first task
        this.tasks.shift();
        this.completedCount++;

        // Show celebration
        this.showCelebration();

        // Save and update
        this.saveToStorage();

        // Delay update to show celebration
        setTimeout(() => {
            this.hideCelebration();
            this.updateDisplay();

            // Check if all done
            if (this.tasks.length === 0) {
                setTimeout(() => this.showAllDone(), 300);
            }
        }, 800);
    }

    skipCurrentTask() {
        if (this.tasks.length <= 1) return;

        // Move first task to end
        const skipped = this.tasks.shift();
        this.tasks.push(skipped);

        this.saveToStorage();
        this.updateDisplay();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToStorage();
        this.updateDisplay();
    }

    shuffleTasks() {
        if (this.tasks.length <= 1) return;

        // Fisher-Yates shuffle
        for (let i = this.tasks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.tasks[i], this.tasks[j]] = [this.tasks[j], this.tasks[i]];
        }

        this.saveToStorage();
        this.updateDisplay();
    }

    clearAllTasks() {
        if (this.tasks.length === 0) return;

        if (confirm('Clear all tasks? This cannot be undone.')) {
            this.tasks = [];
            this.saveToStorage();
            this.updateDisplay();
        }
    }

    // ==================
    // Brain Dump
    // ==================

    toggleBrainDump() {
        this.elements.brainDumpContainer.classList.toggle('show');
        if (this.elements.brainDumpContainer.classList.contains('show')) {
            this.elements.brainDumpTextarea.focus();
        }
    }

    processBrainDump() {
        const text = this.elements.brainDumpTextarea.value;
        const lines = text.split('\n').filter(line => line.trim());

        if (lines.length === 0) return;

        lines.forEach(line => this.addTask(line));

        this.elements.brainDumpTextarea.value = '';
        this.elements.brainDumpContainer.classList.remove('show');
        this.updateDisplay();
    }

    // ==================
    // Queue Management
    // ==================

    toggleQueue() {
        this.elements.queueContainer.classList.toggle('show');
        this.elements.toggleArrow.classList.toggle('rotated');
    }

    // ==================
    // UI Updates
    // ==================

    updateDisplay() {
        this.updateCurrentTask();
        this.updateTaskList();
        this.updateQueueCount();
    }

    updateCurrentTask() {
        if (this.tasks.length === 0) {
            this.elements.currentTask.textContent = 'Add your first task below';
            this.elements.currentTask.classList.add('empty');
            this.elements.doneBtn.disabled = true;
            this.elements.skipBtn.disabled = true;
        } else {
            this.elements.currentTask.textContent = this.tasks[0].text;
            this.elements.currentTask.classList.remove('empty');
            this.elements.doneBtn.disabled = false;
            this.elements.skipBtn.disabled = this.tasks.length <= 1;
        }
    }

    updateTaskList() {
        this.elements.taskList.innerHTML = '';

        // Show tasks starting from index 1 (skip current task)
        for (let i = 1; i < this.tasks.length; i++) {
            const task = this.tasks[i];
            const li = document.createElement('li');
            li.className = 'task-item';
            li.innerHTML = `
                <span class="task-number">${i}</span>
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <button class="task-delete" title="Delete task">×</button>
            `;

            // Delete handler
            li.querySelector('.task-delete').addEventListener('click', () => {
                this.deleteTask(task.id);
            });

            this.elements.taskList.appendChild(li);
        }
    }

    updateQueueCount() {
        const waiting = Math.max(0, this.tasks.length - 1);
        this.elements.queueCount.textContent = waiting;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ==================
    // Celebrations
    // ==================

    showCelebration() {
        const msg = this.celebrationMessages[Math.floor(Math.random() * this.celebrationMessages.length)];
        this.elements.celebration.querySelector('.celebration-emoji').textContent = msg.emoji;
        this.elements.celebration.querySelector('.celebration-text').textContent = msg.text;
        this.elements.celebration.classList.add('show');
    }

    hideCelebration() {
        this.elements.celebration.classList.remove('show');
    }

    showAllDone() {
        this.elements.allDoneOverlay.classList.add('show');
    }

    hideAllDone() {
        this.elements.allDoneOverlay.classList.remove('show');
        this.elements.quickAddInput.focus();
    }

    // ==================
    // Tips
    // ==================

    showRandomTip() {
        const tip = this.tips[Math.floor(Math.random() * this.tips.length)];
        this.elements.tip.textContent = tip;

        // Rotate tips every 30 seconds
        setInterval(() => {
            const newTip = this.tips[Math.floor(Math.random() * this.tips.length)];
            this.elements.tip.style.opacity = 0;
            setTimeout(() => {
                this.elements.tip.textContent = newTip;
                this.elements.tip.style.opacity = 1;
            }, 300);
        }, 30000);
    }

    // ==================
    // Storage
    // ==================

    saveToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
            localStorage.setItem(this.completedKey, this.completedCount.toString());
        } catch (e) {
            console.warn('Could not save to localStorage:', e);
        }
    }

    loadFromStorage() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                this.tasks = JSON.parse(saved);
            }

            const completedSaved = localStorage.getItem(this.completedKey);
            if (completedSaved) {
                this.completedCount = parseInt(completedSaved, 10) || 0;
            }
        } catch (e) {
            console.warn('Could not load from localStorage:', e);
            this.tasks = [];
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.focusFlow = new FocusFlow();
});
