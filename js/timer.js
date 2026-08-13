/**
 * Timer Module
 * Manages the 60-second game timer with precision counting
 */

const TimerManager = (() => {
    let timeRemaining = 60.0;
    let timerInterval = null;
    let isRunning = false;
    let onTimeUp = null;
    let lastWarningSecond = -1;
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
        lastWarningSecond = -1;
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
     * Update timer display in HUD and progress bar
     */
    const updateDisplay = () => {
        const timerDisplay = document.getElementById('timer-display');
        const timerBarFill = document.getElementById('timer-bar-fill');

        if (!timerDisplay) return;

        const displayValue = timeRemaining.toFixed(1);
        timerDisplay.textContent = `${displayValue}s`;

        // Update timer bar width (0-100%)
        if (timerBarFill) {
            const percentage = (timeRemaining / GAME_DURATION) * 100;
            timerBarFill.style.width = `${percentage}%`;
        }

        // Apply warning styling when <= 10 seconds
        if (timeRemaining <= WARNING_THRESHOLD && timeRemaining > 0) {
            timerDisplay.classList.add('warning');
            if (timerBarFill) {
                timerBarFill.classList.add('warning');
            }

            // Play warning tick sound (only when crossing second thresholds)
            const secondsRemaining = Math.ceil(timeRemaining);
            if (secondsRemaining !== lastWarningSecond && window.AudioEngine) {
                lastWarningSecond = secondsRemaining;
                if (!AudioEngine.getMuted()) {
                    AudioEngine.playWarningTick();
                }
            }
        } else {
            timerDisplay.classList.remove('warning');
            if (timerBarFill) {
                timerBarFill.classList.remove('warning');
            }
            lastWarningSecond = -1;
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
