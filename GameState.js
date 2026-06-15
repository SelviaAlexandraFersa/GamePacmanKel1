class GameState {
    #score;
    #lives;
    #level;
    #status;
    #powerUpActive;
    #powerUpTimer;
    #powerUpDuration;
    #ghostSpeedMult;
    #timeElapsed;
    #frame;

    constructor() {
        this.#score = 0;
        this.#lives = 3;
        this.#level = 1;
        this.#status = null; // null=menu, 'waiting', true=playing, 'levelclear', false=gameover
        this.#powerUpActive = false;
        this.#powerUpTimer = 0;
        this.#powerUpDuration = 300; // 5 detik @60fps
        this.#ghostSpeedMult = 1;
        this.#timeElapsed = 0;
        this.#frame = 0;
    }

    // Getters
    getScore() { return this.#score; }
    getLives() { return this.#lives; }
    getLevel() { return this.#level; }
    getStatus() { return this.#status; }
    isPowerUpActive() { return this.#powerUpActive; }
    getPowerUpTimer() { return this.#powerUpTimer; }
    getGhostSpeedMult() { return this.#ghostSpeedMult; }
    getFrame() { return this.#frame; }

    // Setters & Logic
    setStatus(status) { this.#status = status; }
    
    addScore(pts) {
        this.#score += pts;
        return this.#score;
    }

    loseLife() {
        this.#lives--;
        return this.#lives;
    }

    isGameOver() {
        return this.#lives <= 0;
    }

    nextLevel() {
        this.#level++;
        this.#status = 'waiting';
    }

    activatePowerUp() {
        this.#powerUpActive = true;
        this.#powerUpTimer = this.#powerUpDuration;
    }

    deactivatePowerUp() {
        this.#powerUpActive = false;
    }

    updatePowerUp() {
        if (!this.#powerUpActive) return false;
        this.#powerUpTimer--;
        if (this.#powerUpTimer <= 0) {
            this.#powerUpActive = false;
            return false;
        }
        return true;
    }

    updateFrame() {
        this.#frame++;
        this.#timeElapsed++;
        
        // Kecepatan hantu naik tiap 30 detik (1800 frame @60fps)
        if (this.#timeElapsed % 1800 === 0) {
            this.#ghostSpeedMult = Math.min(this.#ghostSpeedMult + 0.15, 3.0);
        }
    }

    getMoveInterval() {
        return this.#powerUpActive ? 6 : 9;
    }

    shouldMove() {
        return this.#frame % this.getMoveInterval() === 0;
    }

    reset() {
        this.#score = 0;
        this.#lives = 3;
        this.#level = 1;
        this.#status = null;
        this.#powerUpActive = false;
        this.#powerUpTimer = 0;
        this.#ghostSpeedMult = 1;
        this.#timeElapsed = 0;
        this.#frame = 0;
    }

    resetForNewGame() {
        this.#frame = 0;
        this.#timeElapsed = 0;
        this.#powerUpActive = false;
        this.#powerUpTimer = 0;
        this.#ghostSpeedMult = 1 + (this.#level - 1) * 0.3;
    }
}