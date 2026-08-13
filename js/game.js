/**
 * Main Game Manager
 * Orchestrates game flow, state management, and challenge progression
 */

const GameManager = (() => {
    // Game states
    const STATES = {
        WELCOME: 'welcome',
        COUNTDOWN: 'countdown',
        PLAYING: 'playing',
        GAME_OVER: 'gameOver',
    };

    let currentState = STATES.WELCOME;
    let lives = 3;
    let challengesCompleted = 0;
    let currentChallenge = null;
    let challengeStartTime = 0;
    let challengeTimeout = null;
    let currentChallengeState = null;
    let isAutoSkipping = false;

    const MAX_LIVES = 3;
    const CHALLENGE_DELAY = 500; // ms between challenges

    /**
     * Initialize the game manager
     */
    const init = () => {
        console.log('🎮 GameManager: Initializing...');
        setupEventListeners();
        resetGameState();
        console.log('✅ GameManager: Initialization complete');
    };

    /**
     * Setup event listeners (only once)
     */
    const setupEventListeners = () => {
        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) {
            // Remove old listeners to prevent duplicates
            restartBtn.replaceWith(restartBtn.cloneNode(true));
            const newRestartBtn = document.getElementById('restart-btn');
            
            newRestartBtn.addEventListener('click', () => {
                console.log('🎮 Play Again clicked - full reset');
                resetGameForReplay();
            });
        }
    };

    /**
     * Reset game state
     */
    const resetGameState = () => {
        lives = MAX_LIVES;
        challengesCompleted = 0;
        currentChallenge = null;
        challengeStartTime = 0;
        isAutoSkipping = false;
        clearChallengeTimeout();
        updateLivesDisplay();
        ScoreManager.reset();
        ChallengesModule.resetPool();
    };

    /**
     * Show welcome screen
     */
    const showWelcomeScreen = () => {
        currentState = STATES.WELCOME;
        const welcomeScreen = document.getElementById('welcome-screen');
        const countdownScreen = document.getElementById('countdown-screen');
        const challengeArena = document.getElementById('challenge-arena');
        const gameOverScreen = document.getElementById('game-over-screen');
        const hud = document.getElementById('hud');
        const timerBar = document.getElementById('timer-bar');

        welcomeScreen.classList.remove('hidden');
        countdownScreen.classList.add('hidden');
        challengeArena.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        hud.classList.add('hidden');
        if (timerBar) timerBar.classList.add('hidden');

        const nameInput = document.getElementById('player-name');
        if (nameInput) {
            nameInput.value = '';
            nameInput.focus();
        }
    };

    /**
     * Start countdown sequence before game begins
     */
    const startCountdown = () => {
        console.log('🎮 GameManager: startCountdown() called');
        AudioEngine.playClick();
        currentState = STATES.COUNTDOWN;
        const welcomeScreen = document.getElementById('welcome-screen');
        const countdownScreen = document.getElementById('countdown-screen');
        const hud = document.getElementById('hud');
        const timerBar = document.getElementById('timer-bar');

        console.log('Elements found:', { welcomeScreen, countdownScreen, hud, timerBar });

        welcomeScreen.classList.add('hidden');
        countdownScreen.classList.remove('hidden');
        hud.classList.remove('hidden');
        timerBar.classList.remove('hidden');

        console.log('Showing countdown screen, hiding welcome screen');

        let count = 3;
        const countdownNumber = document.getElementById('countdown-number');

        const countdownInterval = setInterval(() => {
            countdownNumber.textContent = count;
            console.log('Countdown:', count);
            AudioEngine.playClick();
            count--;

            if (count < 0) {
                clearInterval(countdownInterval);
                countdownScreen.classList.add('hidden');
                console.log('✅ Countdown complete, starting gameplay');
                startGameplay();
            }
        }, 1000);
    };

    /**
     * Start actual gameplay
     */
    const startGameplay = () => {
        console.log('🎮 GameManager: startGameplay() called');
        currentState = STATES.PLAYING;
        const challengeArena = document.getElementById('challenge-arena');
        challengeArena.classList.remove('hidden');
        console.log('Challenge arena visible');

        // Start the 60-second timer
        console.log('Starting 60-second timer...');
        TimerManager.start(() => {
            console.log('⏰ Timer expired, ending game');
            endGame();
        });

        // Load first challenge
        console.log('Loading first challenge...');
        loadNextChallenge();
    };

    /**
     * Load and display next challenge
     */
    const loadNextChallenge = () => {
        if (isAutoSkipping || currentState !== STATES.PLAYING) return;

        if (TimerManager.getTimeRemaining() <= 0) {
            endGame();
            return;
        }

        const challenge = ChallengesModule.getRandomChallenge();
        currentChallenge = challenge;
        challengeStartTime = Date.now();

        console.log(`📌 Challenge Loaded: ${challenge.name} (${challenge.difficulty}, ${challenge.duration}ms timeout)`);

        const prompt = document.getElementById('challenge-prompt');
        const content = document.getElementById('challenge-content');

        if (!prompt || !content) {
            console.error('❌ Challenge prompt or content element not found!');
            return;
        }

        prompt.textContent = challenge.name;

        // Render challenge content
        try {
            currentChallengeState = challenge.render(content);
            console.log(`✅ Challenge rendered successfully, ${content.children.length} elements created`);
        } catch (error) {
            console.error(`❌ Error rendering challenge: ${error.message}`);
            skipChallenge();
            return;
        }

        // Set timeout for auto-fail if not completed
        clearChallengeTimeout();
        challengeTimeout = setTimeout(() => {
            if (currentState === STATES.PLAYING) {
                console.log(`⏱️  Challenge ${challenge.name} timed out, skipping`);
                skipChallenge();
            }
        }, challenge.duration);
    };

    /**
     * Handle successful challenge completion
     */
    const onChallengeComplete = (success) => {
        if (currentState !== STATES.PLAYING || isAutoSkipping || !currentChallenge) {
            console.log('⚠️  Challenge complete ignored (state issue or already skipping)');
            return;
        }

        isAutoSkipping = true;
        clearChallengeTimeout();

        const timeSpent = Date.now() - challengeStartTime;

        if (success) {
            // Calculate and add score
            const points = ScoreManager.calculatePoints(timeSpent, currentChallenge.difficulty, currentChallenge.duration);
            ScoreManager.addScore(points, 0, 0, timeSpent);
            challengesCompleted++;

            console.log(`✅ Challenge PASSED: ${currentChallenge.name} in ${timeSpent}ms, +${points} points`);

            // Audio feedback
            AudioEngine.playSuccess();

            // Visual feedback
            const arena = document.getElementById('challenge-arena');
            arena.classList.add('success-flash');
            setTimeout(() => arena.classList.remove('success-flash'), 300);
        } else {
            // Lose a life
            console.log(`❌ Challenge FAILED: ${currentChallenge.name} in ${timeSpent}ms`);

            // Audio feedback
            AudioEngine.playFailure();

            // Visual feedback - screen shake
            const arena = document.getElementById('challenge-arena');
            arena.classList.add('shake');
            setTimeout(() => arena.classList.remove('shake'), 400);

            loseLife();
        }

        // Load next challenge after delay
        setTimeout(() => {
            isAutoSkipping = false;
            if (currentState === STATES.PLAYING && lives > 0) {
                loadNextChallenge();
            }
        }, CHALLENGE_DELAY);
    };

    /**
     * Skip current challenge (auto-fail due to timeout)
     */
    const skipChallenge = () => {
        onChallengeComplete(false);
    };

    /**
     * Handle losing a life
     */
    const loseLife = () => {
        lives--;
        updateLivesDisplay();
        
        // Play warning sound if this is the last life
        if (lives === 0) {
            AudioEngine.playFailure();
        }

        if (lives <= 0) {
            // Game over due to no lives
            TimerManager.stop();
            setTimeout(() => {
                endGame();
            }, 500);
        }
    };

    /**
     * Update lives display in HUD
     */
    const updateLivesDisplay = () => {
        const livesDisplay = document.getElementById('lives-display');
        if (livesDisplay) {
            livesDisplay.textContent = '❤️'.repeat(Math.max(0, lives));
        }
    };

    /**
     * End game and show game over screen
     */
    const endGame = () => {
        currentState = STATES.GAME_OVER;
        TimerManager.stop();
        clearChallengeTimeout();

        // Play game over sound
        AudioEngine.playGameOver();

        const challengeArena = document.getElementById('challenge-arena');
        const gameOverScreen = document.getElementById('game-over-screen');
        const timerBar = document.getElementById('timer-bar');

        challengeArena.classList.add('hidden');
        gameOverScreen.classList.remove('hidden');
        timerBar.classList.add('hidden');

        // Update game over screen
        const finalScore = ScoreManager.getScore();
        const playerName = PlayerManager.getPlayerName();

        document.getElementById('final-player-name').textContent = `${playerName} - Final Score: ${finalScore}`;
        document.getElementById('final-score').textContent = finalScore.toString();
        document.getElementById('challenges-completed').textContent = challengesCompleted.toString();

        // Display badge
        const badgeDisplay = document.getElementById('badge-display');
        if (badgeDisplay) {
            badgeDisplay.innerHTML = BadgeManager.formatBadgeHTML(finalScore, challengesCompleted);
        }

        // Display top 5 leaderboard
        displayLeaderboard();

        // Update best score
        const isNewBest = LeaderboardManager.updateGameOverDisplay(finalScore);

        // Save game stats
        LeaderboardManager.saveStats({
            playerName,
            score: finalScore,
            challengesCompleted,
            isNewBest,
        });
    };

    /**
     * Display top 5 leaderboard on game over screen
     */
    const displayLeaderboard = () => {
        const leaderboardList = document.getElementById('leaderboard-list');
        if (!leaderboardList) return;

        const topScores = LeaderboardManager.getTop5ForDisplay();
        const currentScore = ScoreManager.getScore();
        const currentPlayerName = PlayerManager.getPlayerName();

        if (topScores.length === 0) {
            leaderboardList.innerHTML = '<div class="leaderboard-empty">No scores yet. Play to create history!</div>';
            return;
        }

        const medalIcons = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
        const medalClasses = ['gold', 'silver', 'bronze', '', ''];

        leaderboardList.innerHTML = topScores.map((entry, index) => {
            const isPersonal = entry.playerName === currentPlayerName && entry.score === currentScore;
            return `
                <div class="leaderboard-entry ${isPersonal ? 'personal' : ''}">
                    <span class="leaderboard-rank ${medalClasses[index]}">${medalIcons[index]}</span>
                    <span class="leaderboard-name">${entry.playerName}</span>
                    <span class="leaderboard-score">${entry.score}</span>
                </div>
            `;
        }).join('');
    };

    /**
     * Complete game reset for replay - bypasses welcome screen
     */
    const resetGameForReplay = () => {
        console.log('🎮 Performing complete reset for replay...');
        
        // 1. Stop timer and clear any active intervals
        TimerManager.stop();
        TimerManager.reset();
        clearChallengeTimeout();
        
        // 2. Reset game state
        lives = MAX_LIVES;
        challengesCompleted = 0;
        currentChallenge = null;
        challengeStartTime = 0;
        isAutoSkipping = false;
        currentChallengeState = null;
        updateLivesDisplay();
        ScoreManager.reset();
        ChallengesModule.resetPool();
        
        // 3. Hide all screens
        const gameOverScreen = document.getElementById('game-over-screen');
        const welcomeScreen = document.getElementById('welcome-screen');
        const countdownScreen = document.getElementById('countdown-screen');
        const challengeArena = document.getElementById('challenge-arena');
        const hud = document.getElementById('hud');
        const timerBar = document.getElementById('timer-bar');
        
        gameOverScreen.classList.add('hidden');
        welcomeScreen.classList.add('hidden');
        challengeArena.classList.add('hidden');
        
        // 4. Show countdown screen and start countdown directly
        countdownScreen.classList.remove('hidden');
        hud.classList.remove('hidden');
        timerBar.classList.remove('hidden');
        
        console.log('✅ Reset complete, starting countdown...');
        startCountdown();
    };

    /**
     * Reset game to WELCOME state for replay
     */
    const resetGame = () => {
        AudioEngine.playClick();
        currentState = STATES.WELCOME;
        resetGameState();
    };

    /**
     * Clear challenge timeout and cleanup resources
     */
    const clearChallengeTimeout = () => {
        if (challengeTimeout) {
            clearTimeout(challengeTimeout);
            challengeTimeout = null;
        }
        
        // Call cleanup callback if challenge provides one
        if (currentChallengeState && typeof currentChallengeState.cleanup === 'function') {
            try {
                currentChallengeState.cleanup();
            } catch (e) {
                console.warn('⚠️  Error during challenge cleanup:', e);
            }
        }
        currentChallengeState = null;
    };

    /**
     * Get current game state
     */
    const getCurrentState = () => currentState;

    /**
     * Get lives remaining
     */
    const getLives = () => lives;

    /**
     * Get challenges completed
     */
    const getChallengesCompleted = () => challengesCompleted;

    // Public API
    return {
        init,
        startCountdown,
        onChallengeComplete,
        getCurrentState,
        getLives,
        getChallengesCompleted,
        resetGame,
        STATES,
    };
})();

globalThis.GameManager = GameManager;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('🎮 DOM ready, initializing all managers...');
        AudioEngine.init();
        AudioEngine.initMuteButton();
        PlayerManager.init();
        TimerManager.init();
        ScoreManager.init();
        LeaderboardManager.init();
        GameManager.init();
        console.log('✅ All managers initialized');
    });
} else {
    console.log('🎮 DOM already loaded, initializing all managers...');
    AudioEngine.init();
    AudioEngine.initMuteButton();
    PlayerManager.init();
    TimerManager.init();
    ScoreManager.init();
    LeaderboardManager.init();
    GameManager.init();
    console.log('✅ All managers initialized');
}
