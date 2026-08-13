/**
 * Player Name Management Module
 * Handles player name validation, capture, and storage
 */

const PlayerManager = (() => {
    let playerName = 'Guest';

    /**
     * Validate player name input
     * Checks:
     * - Not empty or null
     * - Is a string type
     * - After trimming, has at least 1 character (rejects whitespace-only)
     * - After trimming, does not exceed 15 characters
     * @param {string} name - Player name to validate
     * @returns {boolean} - True if valid, false otherwise
     */
    const validateName = (name) => {
        if (!name || typeof name !== 'string') {
            console.log('❌ Validation failed: Empty or not a string');
            return false;
        }
        const trimmed = name.trim();
        if (trimmed.length === 0) {
            console.log('❌ Validation failed: Only whitespace (no actual characters)');
            return false;
        }
        if (trimmed.length > 15) {
            console.log(`❌ Validation failed: Name too long (${trimmed.length} > 15 characters)`);
            return false;
        }
        console.log(`✅ Name validated: "${trimmed}" (${trimmed.length} characters)`);
        return true;
    };

    /**
     * Set player name after validation
     * Automatically trims leading/trailing spaces
     * @param {string} name - Player name to set
     * @returns {boolean} - True if set successfully, false otherwise
     */
    const setPlayerName = (name) => {
        if (!validateName(name)) {
            return false;
        }
        playerName = name.trim();
        console.log(`📝 Player name set to: "${playerName}"`);
        updatePlayerDisplay();
        return true;
    };

    /**
     * Get current player name
     * @returns {string} - Current player name
     */
    const getPlayerName = () => playerName;

    /**
     * Update player name display in UI
     */
    const updatePlayerDisplay = () => {
        const playerTag = document.getElementById('player-tag');
        if (playerTag) {
            playerTag.textContent = `Player: ${playerName}`;
        }
    };

    /**
     * Initialize player manager
     */
    const init = () => {
        const nameForm = document.getElementById('name-form');
        const playerNameInput = document.getElementById('player-name');
        const nameError = document.getElementById('name-error');

        if (!nameForm) {
            console.error('❌ Player: name-form element not found!');
            return;
        }

        console.log('✅ Player: Initializing form listener');

        nameForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputValue = playerNameInput.value;
            console.log('📝 Form submitted with name:', inputValue);

            if (setPlayerName(inputValue)) {
                console.log('✅ Name validated:', playerName);
                nameError.classList.add('hidden');
                // Trigger game start
                console.log('🎮 Calling GameManager.startCountdown...');
                if (window.GameManager && window.GameManager.startCountdown) {
                    console.log('✅ GameManager found, starting countdown');
                    window.GameManager.startCountdown();
                } else {
                    console.error('❌ GameManager not available!');
                }
            } else {
                console.log('❌ Name validation failed');
                nameError.classList.remove('hidden');
                playerNameInput.focus();
            }
        });

        updatePlayerDisplay();
    };

    // Public API
    return {
        init,
        setPlayerName,
        getPlayerName,
        validateName,
    };
})();

globalThis.PlayerManager = PlayerManager;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', PlayerManager.init);
} else {
    PlayerManager.init();
}
