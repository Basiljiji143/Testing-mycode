/**
 * Score Management Module
 * Handles score calculation, multipliers, and floating text animations
 */

const ScoreManager = (() => {
    let currentScore = 0;
    let basePoints = 100;
    const SPEED_MULTIPLIER_RANGE = [0.5, 2.0]; // 50% to 200%
    const DIFFICULTY_MULTIPLIER = {
        easy: 1.0,
        medium: 1.5,
        hard: 2.0,
    };

    /**
     * Calculate score based on speed and difficulty
     * @param {number} timeSpentMs - Time spent on challenge in milliseconds
     * @param {string} difficulty - Challenge difficulty (easy, medium, hard)
     * @param {number} maxTimeMs - Maximum time for full speed bonus
     * @returns {number} - Calculated points
     */
    const calculatePoints = (timeSpentMs, difficulty = 'medium', maxTimeMs = 5000) => {
        const speedRatio = Math.min(1, (maxTimeMs - timeSpentMs) / maxTimeMs);
        const speedMultiplier = SPEED_MULTIPLIER_RANGE[0] +
            (SPEED_MULTIPLIER_RANGE[1] - SPEED_MULTIPLIER_RANGE[0]) * speedRatio;

        const difficultyMultiplier = DIFFICULTY_MULTIPLIER[difficulty] || DIFFICULTY_MULTIPLIER.medium;

        return Math.floor(basePoints * speedMultiplier * difficultyMultiplier);
    };

    /**
     * Add points to current score with floating text animation
     * @param {number} points - Points to add
     * @param {number} x - X coordinate for floating text
     * @param {number} y - Y coordinate for floating text
     */
    const addScore = (points, x = 0, y = 0) => {
        if (points < 0) points = 0;
        currentScore += points;
        updateDisplay();
        if (x > 0 && y > 0) {
            showFloatingText(points, x, y);
        }
    };

    /**
     * Get current score
     * @returns {number} - Current score
     */
    const getScore = () => currentScore;

    /**
     * Reset score to zero
     */
    const reset = () => {
        currentScore = 0;
        updateDisplay();
    };

    /**
     * Update score display in HUD
     */
    const updateDisplay = () => {
        const scoreDisplay = document.getElementById('score-display');
        if (scoreDisplay) {
            scoreDisplay.textContent = currentScore.toString();
        }
    };

    /**
     * Show floating text animation for score popup
     * @param {number} points - Points to display
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     */
    const showFloatingText = (points, x, y) => {
        const floatingText = document.createElement('div');
        floatingText.className = 'floating-text';
        floatingText.textContent = `+${points} PTS`;
        floatingText.style.left = `${x}px`;
        floatingText.style.top = `${y}px`;

        document.body.appendChild(floatingText);

        // Remove after animation completes
        setTimeout(() => {
            floatingText.remove();
        }, 1500);
    };

    /**
     * Initialize score manager
     */
    const init = () => {
        updateDisplay();
    };

    // Public API
    return {
        init,
        calculatePoints,
        addScore,
        getScore,
        reset,
        showFloatingText,
        setBasePoints: (points) => {
            basePoints = points;
        },
    };
})();

globalThis.ScoreManager = ScoreManager;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ScoreManager.init);
} else {
    ScoreManager.init();
}
