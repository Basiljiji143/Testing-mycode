/**
 * Leaderboard & LocalStorage Management Module
 * Stores and retrieves high scores and game statistics
 */

const LeaderboardManager = (() => {
    const STORAGE_KEY_BEST_SCORE = 'gamecraft_best_score';
    const STORAGE_KEY_STATS = 'gamecraft_stats';

    /**
     * Get best score from localStorage
     * @returns {number} - Best score
     */
    const getBestScore = () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY_BEST_SCORE);
            return stored ? parseInt(stored, 10) : 0;
        } catch (e) {
            console.warn('LocalStorage read error:', e);
            return 0;
        }
    };

    /**
     * Save score if it's better than current best
     * @param {number} score - Current game score
     * @returns {boolean} - True if new best score
     */
    const saveBestScore = (score) => {
        const currentBest = getBestScore();
        if (score > currentBest) {
            try {
                localStorage.setItem(STORAGE_KEY_BEST_SCORE, score.toString());
                return true;
            } catch (e) {
                console.warn('LocalStorage write error:', e);
                return false;
            }
        }
        return false;
    };

    /**
     * Save game statistics
     * @param {Object} stats - Game statistics to save
     */
    const saveStats = (stats) => {
        try {
            const existingStats = getAllStats();
            existingStats.push({
                ...stats,
                timestamp: Date.now(),
            });
            // Keep only last 50 games
            if (existingStats.length > 50) {
                existingStats.splice(0, existingStats.length - 50);
            }
            localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(existingStats));
        } catch (e) {
            console.warn('LocalStorage write error:', e);
        }
    };

    /**
     * Get all saved game statistics
     * @returns {Array} - Array of game statistics
     */
    const getAllStats = () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY_STATS);
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.warn('LocalStorage read error:', e);
            return [];
        }
    };

    /**
     * Get average score from all games
     * @returns {number} - Average score
     */
    const getAverageScore = () => {
        const stats = getAllStats();
        if (stats.length === 0) return 0;
        const sum = stats.reduce((acc, stat) => acc + (stat.score || 0), 0);
        return Math.floor(sum / stats.length);
    };

    /**
     * Get total games played
     * @returns {number} - Total games
     */
    const getTotalGames = () => {
        return getAllStats().length;
    };

    /**
     * Get top 10 scores (local leaderboard)
     * Recommended for tournament/event tracking
     * @returns {Array} - Top 10 games sorted by score (highest first)
     */
    const getTopScores = () => {
        const stats = getAllStats();
        return stats
            .sort((a, b) => (b.score || 0) - (a.score || 0))
            .slice(0, 10)
            .map((stat, index) => ({
                rank: index + 1,
                playerName: stat.playerName,
                score: stat.score,
                challengesCompleted: stat.challengesCompleted,
                timestamp: stat.timestamp,
                date: new Date(stat.timestamp).toLocaleDateString(),
                time: new Date(stat.timestamp).toLocaleTimeString(),
            }));
    };

    /**
     * Clear all stored data
     * User must call this manually via console or UI
     * Exported as public method for data privacy compliance
     */
    const clearAll = () => {
        try {
            localStorage.removeItem(STORAGE_KEY_BEST_SCORE);
            localStorage.removeItem(STORAGE_KEY_STATS);
            console.log('✅ All local leaderboard data cleared successfully');
            return true;
        } catch (e) {
            console.warn('❌ LocalStorage clear error:', e);
            return false;
        }
    };

    /**
     * Update best score display on game over screen
     * @param {number} score - Current score
     */
    const updateGameOverDisplay = (score) => {
        const newBest = saveBestScore(score);
        const bestScoreElement = document.getElementById('best-score');
        if (bestScoreElement) {
            bestScoreElement.textContent = getBestScore().toString();
        }
        return newBest;
    };

    /**
     * Initialize leaderboard module
     * Verifies localStorage availability and logs data privacy info
     */
    const init = () => {
        // Verify localStorage is available
        try {
            localStorage.setItem('__test__', 'test');
            localStorage.removeItem('__test__');
            console.log('✅ LocalStorage available for leaderboard');
        } catch (e) {
            console.warn('⚠️  LocalStorage not available:', e);
        }

        // Log data privacy information
        console.log('%c📊 LEADERBOARD DATA POLICY', 'color: #58a6ff; font-weight: bold; font-size: 14px;');
        console.log('%cData collected (device-specific, LOCAL STORAGE ONLY):', 'color: #3fb950; font-weight: bold;');
        console.log('  • Player Name (required for leaderboard)');
        console.log('  • Score (game result)');
        console.log('  • Challenges Completed (game statistics)');
        console.log('  • Timestamp (date/time of game)');
        console.log('%cNOT collected:', 'color: #f85149; font-weight: bold;');
        console.log('  ✗ Employee IDs or personal identifiers');
        console.log('  ✗ IP addresses or device fingerprints');
        console.log('  ✗ External service tracking');
        console.log('%cTo clear all local leaderboard data:', 'color: #d29922; font-weight: bold;');
        console.log('  LeaderboardManager.clearAll()');
        console.log('%cTo view top 10 scores:', 'color: #d29922; font-weight: bold;');
        console.log('  LeaderboardManager.getTopScores()');
    };

    // Public API
    return {
        init,
        getBestScore,
        saveBestScore,
        saveStats,
        getAllStats,
        getAverageScore,
        getTotalGames,
        getTopScores,
        clearAll,
        updateGameOverDisplay,
    };
})();

globalThis.LeaderboardManager = LeaderboardManager;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', LeaderboardManager.init);
} else {
    LeaderboardManager.init();
}
