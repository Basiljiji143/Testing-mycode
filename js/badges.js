/**
 * Badge System Module
 * Awards performance-based titles and badges
 */

const BadgeManager = (() => {
    const badges = [
        {
            minScore: 5000,
            title: '🏆 LEGENDARY GAMER',
            message: 'Absolutely CRUSHING IT!',
            color: '#FFD700',
        },
        {
            minScore: 4000,
            title: '⭐ ELITE PLAYER',
            message: 'Seriously impressive!',
            color: '#58a6ff',
        },
        {
            minScore: 3000,
            title: '🎯 EXPERT',
            message: 'Great job! You\'re a pro!',
            color: '#3fb950',
        },
        {
            minScore: 2000,
            title: '🚀 SKILLED',
            message: 'Not bad at all!',
            color: '#d29922',
        },
        {
            minScore: 1000,
            title: '👾 GAMER',
            message: 'You\'ve got the basics down!',
            color: '#58a6ff',
        },
        {
            minScore: 500,
            title: '🎮 ROOKIE',
            message: 'Nice try! Keep playing!',
            color: '#8b949e',
        },
        {
            minScore: 0,
            title: '🐜 PIXEL CRUSHER',
            message: 'You survived! That counts!',
            color: '#f85149',
        },
    ];

    /**
     * Get badge based on score
     * @param {number} score - Final score
     * @param {number} challengesCompleted - Number of challenges completed
     * @returns {Object} - Badge object with title, message, color
     */
    const getBadge = (score, challengesCompleted) => {
        const badge = badges.find((b) => score >= b.minScore);
        
        // Add extra flair for high scores
        if (score >= 5000 && challengesCompleted >= 40) {
            return {
                ...badge,
                title: '👑 GODLIKE GAMER',
                message: 'You are UNSTOPPABLE!',
                isSpecial: true,
            };
        }

        return badge || badges[badges.length - 1];
    };

    /**
     * Get speed badge (based on challenges completed in 60s)
     * @param {number} challengesCompleted - Number of challenges
     * @returns {string} - Speed tier description
     */
    const getSpeedBadge = (challengesCompleted) => {
        if (challengesCompleted >= 50) return '⚡ LIGHTNING SPEED';
        if (challengesCompleted >= 40) return '🔥 BLAZING FAST';
        if (challengesCompleted >= 30) return '💨 VERY QUICK';
        if (challengesCompleted >= 20) return '⏱️  STEADY PACE';
        return '🐢 SLOW & STEADY';
    };

    /**
     * Format badge HTML for display
     * @param {number} score - Final score
     * @param {number} challengesCompleted - Challenges completed
     * @returns {string} - HTML string for badge
     */
    const formatBadgeHTML = (score, challengesCompleted) => {
        const badge = getBadge(score, challengesCompleted);
        const speedBadge = getSpeedBadge(challengesCompleted);

        return `
            <div class="badge-container">
                <div class="badge-title" style="color: ${badge.color}; text-shadow: 0 0 10px ${badge.color};">
                    ${badge.title}
                </div>
                <div class="badge-message">${badge.message}</div>
                <div class="badge-speed">${speedBadge}</div>
                <div class="badge-stats">
                    ${challengesCompleted} challenges in 60 seconds!
                </div>
            </div>
        `;
    };

    // Public API
    return {
        getBadge,
        getSpeedBadge,
        formatBadgeHTML,
    };
})();

globalThis.BadgeManager = BadgeManager;
