/**
 * Audio Engine Module
 * Pure Web Audio API - Zero dependencies
 * Synthesized retro sound effects
 */

const AudioEngine = (() => {
    let audioContext = null;
    let isMuted = false;
    const SAMPLE_RATE = 44100;

    /**
     * Initialize Audio Context (must be called after user interaction)
     */
    const init = () => {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!audioContext) {
                audioContext = new AudioContext();
                console.log('✅ Audio Engine initialized');
                loadMuteState();
            }
        } catch (e) {
            console.warn('⚠️  Web Audio API not supported:', e);
        }
    };

    /**
     * Play sound with resume context if needed
     */
    const playSound = (frequency, duration, type = 'sine', volume = 0.3) => {
        if (!audioContext || isMuted) return;

        try {
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }

            const now = audioContext.currentTime;
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(frequency, now);
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

            osc.connect(gain);
            gain.connect(audioContext.destination);

            osc.start(now);
            osc.stop(now + duration);
        } catch (e) {
            console.warn('⚠️  Audio playback error:', e);
        }
    };

    /**
     * Button click sound (beep)
     */
    const playClick = () => {
        playSound(800, 0.05, 'sine', 0.2);
    };

    /**
     * Challenge success (rising tone)
     */
    const playSuccess = () => {
        const now = audioContext?.currentTime || 0;
        if (!audioContext || isMuted) return;

        try {
            if (audioContext.state === 'suspended') audioContext.resume();

            // Two-tone ascending success sound
            playSound(400, 0.1, 'sine', 0.25);
            setTimeout(() => playSound(600, 0.15, 'sine', 0.25), 100);
        } catch (e) {
            console.warn('⚠️  Success sound error:', e);
        }
    };

    /**
     * Life lost (descending tone - sad sound)
     */
    const playFailure = () => {
        if (!audioContext || isMuted) return;

        try {
            if (audioContext.state === 'suspended') audioContext.resume();

            // Descending failure sound
            playSound(600, 0.1, 'sine', 0.25);
            setTimeout(() => playSound(400, 0.1, 'sine', 0.25), 100);
            setTimeout(() => playSound(200, 0.2, 'sine', 0.25), 200);
        } catch (e) {
            console.warn('⚠️  Failure sound error:', e);
        }
    };

    /**
     * 10-second warning tick-tock
     */
    const playWarningTick = () => {
        if (!audioContext || isMuted) return;

        try {
            if (audioContext.state === 'suspended') audioContext.resume();

            playSound(1000, 0.08, 'square', 0.15);
        } catch (e) {
            console.warn('⚠️  Warning tick error:', e);
        }
    };

    /**
     * Game Over - fanfare
     */
    const playGameOver = () => {
        if (!audioContext || isMuted) return;

        try {
            if (audioContext.state === 'suspended') audioContext.resume();

            // Victory fanfare (ascending notes)
            const frequencies = [330, 440, 550, 660];
            frequencies.forEach((freq, index) => {
                setTimeout(() => playSound(freq, 0.2, 'sine', 0.2), index * 150);
            });
        } catch (e) {
            console.warn('⚠️  Game over sound error:', e);
        }
    };

    /**
     * Toggle mute state
     */
    const toggleMute = () => {
        isMuted = !isMuted;
        localStorage.setItem('gamecraft_audio_muted', isMuted.toString());
        updateMuteButton();
        console.log(isMuted ? '🔇 Audio Muted' : '🔊 Audio Unmuted');
        return isMuted;
    };

    /**
     * Get mute state
     */
    const getMuted = () => isMuted;

    /**
     * Load mute state from localStorage
     */
    const loadMuteState = () => {
        const stored = localStorage.getItem('gamecraft_audio_muted');
        isMuted = stored === 'true';
        updateMuteButton();
    };

    /**
     * Update mute button UI
     */
    const updateMuteButton = () => {
        const muteBtn = document.getElementById('mute-btn');
        if (!muteBtn) return;

        if (isMuted) {
            muteBtn.textContent = '🔇 Muted';
            muteBtn.style.opacity = '0.6';
        } else {
            muteBtn.textContent = '🔊 Sound';
            muteBtn.style.opacity = '1';
        }
    };

    /**
     * Initialize mute button listener
     */
    const initMuteButton = () => {
        const muteBtn = document.getElementById('mute-btn');
        if (muteBtn) {
            muteBtn.addEventListener('click', () => {
                AudioEngine.toggleMute();
                playClick();
            });
            updateMuteButton();
        }
    };

    // Public API
    return {
        init,
        playClick,
        playSuccess,
        playFailure,
        playWarningTick,
        playGameOver,
        toggleMute,
        getMuted,
        initMuteButton,
    };
})();

// Initialize audio engine when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        AudioEngine.init();
        AudioEngine.initMuteButton();
        // Resume audio context on first user interaction
        document.addEventListener('click', () => {
            AudioEngine.init();
        }, { once: true });
    });
} else {
    AudioEngine.init();
    AudioEngine.initMuteButton();
    document.addEventListener('click', () => {
        AudioEngine.init();
    }, { once: true });
}

globalThis.AudioEngine = AudioEngine;
