/**
 * Timer Module
 * Manages the 60-second game timer with precision counting
 */

const TimerManager = (() => {
    let timeRemaining = 60.0;
    let timerInterval = null;
    let isRunning = false;
    let onTimeUp = null;
    const GAME_DURATION = 60.0;
    const WARNING_THRESHOLD = 10;
    const UPDATE_INTERVAL = 50; // 50ms for smooth updates

    /**
     * Start the 60-second timer
     * @param {Function} callback - Callback when time runs out
     */
    const start = (callback) => {
        if (isRunning) return;

        timeRemaining = GAME_DURATION;
        onTimeUp = callback;
        isRunning = true;

        const startTime = Date.now();
        const startGameTime = GAME_DURATION;

        timerInterval = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            timeRemaining = Math.max(0, startGameTime - elapsed);

            // Update display
            updateDisplay();

            // Check for time up
            if (timeRemaining <= 0) {
                stop();
                if (onTimeUp) {
                    onTimeUp();
                }
            }
        }, UPDATE_INTERVAL);
    };

    /**
     * Stop the timer
     */
    const stop = () => {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        isRunning = false;
    };

    /**
     * Reset timer to initial state
     */
    const reset = () => {
        stop();
        timeRemaining = GAME_DURATION;
        updateDisplay();
    };

    /**
     * Get remaining time
     * @returns {number} - Remaining time in seconds
     */
    const getTimeRemaining = () => timeRemaining;

    /**
     * Check if timer is running
     * @returns {boolean} - True if running
     */
    const isTimerRunning = () => isRunning;

    /**
     * Update timer display in HUD
     */
    const updateDisplay = () => {
        const timerDisplay = document.getElementById('timer-display');
        if (!timerDisplay) return;

        const displayValue = timeRemaining.toFixed(1);
        timerDisplay.textContent = `${displayValue}s`;

        // Apply warning styling when <= 10 seconds
        if (timeRemaining <= WARNING_THRESHOLD && timeRemaining > 0) {
            timerDisplay.classList.add('warning');
        } else {
            timerDisplay.classList.remove('warning');
        }
    };

    /**
     * Initialize timer module
     */
    const init = () => {
        updateDisplay();
    };

    // Public API
    return {
        init,
        start,
        stop,
        reset,
        getTimeRemaining,
        isTimerRunning,
        GAME_DURATION,
        WARNING_THRESHOLD,
    };
})();

globalThis.TimerManager = TimerManager;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', TimerManager.init);
} else {
    TimerManager.init();
}
