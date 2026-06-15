class UIManager {
    #elements;

    constructor() {
        this.#elements = {
            nicknameScreen: document.getElementById('nicknameScreen'),
            startScreen: document.getElementById('startScreen'),
            gameInfo: document.getElementById('gameInfo'),
            gameCanvas: document.getElementById('gameCanvas'),
            readyOverlay: document.getElementById('readyOverlay'),
            mobileControls: document.getElementById('mobileControls'),
            gameOverScreen: document.getElementById('gameOverScreen'),
            levelClearScreen: document.getElementById('levelClearScreen'),
            pauseScreen: document.getElementById('pauseScreen'),
            score: document.getElementById('score'),
            livesDisplay: document.getElementById('livesDisplay'),
            levelDisplay: document.getElementById('levelDisplay'),
            powerUpStatus: document.getElementById('powerUpStatus'),
            finalScore: document.getElementById('finalScore'),
            gameOverTitle: document.getElementById('gameOverTitle'),
            levelClearLevel: document.getElementById('levelClearLevel'),
            levelClearScore: document.getElementById('levelClearScore')
        };
    }

    showScreen(screen) {
        // nicknameScreen dikontrol oleh initNicknameScreen — tidak disentuh showScreen
        this.#elements.startScreen.style.display = 'none';
        this.#elements.gameInfo.style.display = 'none';
        this.#elements.gameCanvas.style.display = 'none';
        this.#elements.readyOverlay.style.display = 'none';
        this.#elements.mobileControls.style.display = 'none';
        this.#elements.gameOverScreen.style.display = 'none';
        this.#elements.levelClearScreen.style.display = 'none';
        if (this.#elements.pauseScreen) this.#elements.pauseScreen.style.display = 'none';

        switch (screen) {
            case 'menu':
                this.#elements.startScreen.style.display = 'flex';
                break;
            case 'game':
                this.#elements.gameInfo.style.display = 'flex';
                this.#elements.gameCanvas.style.display = 'block';
                this.#elements.readyOverlay.style.display = 'flex';
                break;
            case 'gameover':
                this.#elements.gameOverScreen.style.display = 'flex';
                break;
            case 'levelclear':
                this.#elements.levelClearScreen.style.display = 'flex';
                break;
        }
    }

    showReadyOverlay(show = true) {
        this.#elements.readyOverlay.style.display = show ? 'flex' : 'none';
    }

    showPauseScreen(show = true) {
        if (this.#elements.pauseScreen) {
            this.#elements.pauseScreen.style.display = show ? 'flex' : 'none';
        }
    }

    updateScore(score) {
        this.#elements.score.textContent = score;
    }

    updateLives(lives) {
        this.#elements.livesDisplay.textContent = '❤️'.repeat(Math.max(0, lives));
    }

    updateLevel(level) {
        this.#elements.levelDisplay.textContent = level;
    }

    updatePowerUpStatus(text) {
        this.#elements.powerUpStatus.textContent = text;
    }

    showVictoryScreen(score) {
        const goScreen = this.#elements.gameOverScreen;
        goScreen.classList.remove('screen-gameover');
        goScreen.classList.add('screen-victory');
        this.#elements.gameOverTitle.textContent = '🏆 YOU WIN!';
        this.#elements.finalScore.textContent = `Total Score: ${score}`;
        this.showScreen('gameover');
    }

    showGameOverScreen(score) {
        const goScreen = this.#elements.gameOverScreen;
        goScreen.classList.remove('screen-victory');
        goScreen.classList.add('screen-gameover');
        this.#elements.gameOverTitle.textContent = 'GAME OVER';
        this.#elements.finalScore.textContent = `Score: ${score}`;
        this.showScreen('gameover');
    }

    showLevelClearScreen(level, score) {
        this.#elements.levelClearLevel.textContent = level;
        this.#elements.levelClearScore.textContent = `Score: ${score}`;
        this.showScreen('levelclear');
    }

    showScorePopup(pts, pixelX, pixelY, canvas) {
        const el = document.createElement('div');
        el.className = 'score-popup';
        el.textContent = `+${pts}`;
        
        const canvasRect = canvas.getBoundingClientRect();
        const scaleX = canvasRect.width / canvas.width;
        const scaleY = canvasRect.height / canvas.height;
        
        el.style.left = (canvasRect.left + pixelX * scaleX - 20) + 'px';
        el.style.top = (canvasRect.top + pixelY * scaleY - 30) + 'px';
        el.style.position = 'fixed';
        
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 900);
    }
}
