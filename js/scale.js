/**
 * Auto-Scale Module
 * Scales the fixed 500x800 #app design canvas to fit any window/viewport
 * so the game never needs to scroll on phones, tablets, or laptops.
 */
(() => {
    const BASE_WIDTH = 500;
    const BASE_HEIGHT = 800;
    const MARGIN = 0.96; // leave a small breathing gap around the edges

    const fitToWindow = () => {
        const app = document.getElementById('app');
        if (!app) return;

        const availableWidth = window.innerWidth;
        const availableHeight = window.innerHeight;

        const scale = Math.min(
            (availableWidth / BASE_WIDTH) * MARGIN,
            (availableHeight / BASE_HEIGHT) * MARGIN
        );

        app.style.transform = `scale(${scale})`;
    };

    window.addEventListener('resize', fitToWindow);
    window.addEventListener('orientationchange', fitToWindow);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fitToWindow);
    } else {
        fitToWindow();
    }
})();
