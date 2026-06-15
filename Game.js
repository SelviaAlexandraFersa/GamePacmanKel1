class Game {
    #canvas;
    #ctx;
    #gridSize;
    #cols;
    #rows;
    #state;
    #renderer;
    #ui;
    #collision;
    #sound;
    #maze;
    #ghostHouse;
    #portalRows;
    #entityFactory;
    #inputManager;
    #player;
    #ghosts;
    #foods;
    #walls;
    #particles;

    constructor(dependencies) {
        this.#canvas = dependencies.canvas;
        this.#ctx = dependencies.ctx;
        this.#cols = dependencies.cols;
        this.#rows = dependencies.rows;
        this.#state = dependencies.state;
        this.#ui = dependencies.ui;
        this.#collision = dependencies.collision;
        this.#sound = dependencies.sound;
        this.#entityFactory = dependencies.entityFactory;
        
        this.#walls = [];
        this.#particles = [];
        
        this.#calculateDynamicGridSize();
        
        this.#renderer = dependencies.renderer;
        this.#renderer.updateGridSize(this.#gridSize);
        
        this.#setupMaze();
        
        this.#collision.updateWalls(this.#walls);
        this.#collision.updatePortalRows(this.#portalRows);
        this.#collision.updateCols(this.#cols);
        
        this.#setupResizeHandler();
    }

    #calculateDynamicGridSize() {
        const maxWidth = window.innerWidth;
        const maxHeight = window.innerHeight;
        
        const infoBarHeight = 44;
        const mobileControlsHeight = maxWidth <= 768 ? 140 : 0;
        const availableHeight = maxHeight - infoBarHeight - mobileControlsHeight - 10;
        
        const gridFromWidth = Math.floor(maxWidth / this.#cols);
        const gridFromHeight = Math.floor(availableHeight / this.#rows);
        
        this.#gridSize = Math.min(gridFromWidth, gridFromHeight);
        this.#gridSize = Math.max(16, Math.min(32, this.#gridSize));
    }

    #setupResizeHandler() {
        window.addEventListener('resize', () => {
            const status = this.#state.getStatus();
            if (status === null || status === 'levelclear' || status === false) return;
            
            this.#calculateDynamicGridSize();
            this.#canvas.width = this.#cols * this.#gridSize;
            this.#canvas.height = this.#rows * this.#gridSize;
            this.#renderer.updateGridSize(this.#gridSize);
            this.#entityFactory?.updateGridSize(this.#gridSize);
            this.render();
        });
    }

    #setupMaze() {
        this.#maze = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,0,1,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1],
            [1,0,1,1,0,1,1,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,0,1,1,0,1,0,1],
            [1,0,1,1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,0,1,1,0,1,0,1],
            [1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
            [1,1,1,1,0,1,1,1,0,1,1,2,2,2,3,3,2,2,2,1,1,1,0,1,1,1,1,1,0,1],
            [0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],
            [1,0,1,1,0,1,1,1,0,1,1,2,2,2,2,2,2,2,2,1,1,1,0,1,1,1,1,1,0,1],
            [1,0,1,1,0,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1],
            [1,0,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ];

        this.#ghostHouse = new Set();
        for (let r = 9; r <= 10; r++)
            for (let c = 12; c <= 17; c++)
                this.#ghostHouse.add(`${c},${r}`);

        this.#portalRows = [9, 10];
        this.#buildWalls();
    }

    #buildWalls() {
        this.#walls = [];
        for (let r = 0; r < this.#rows; r++)
            for (let c = 0; c < this.#cols; c++) {
                const v = this.#maze[r][c];
                if (v === 1 || v === 2 || v === 3)
                    this.#walls.push({ x: c, y: r, type: v });
            }
    }

    // Public getters
    getStatus() { return this.#state.getStatus(); }
    getGridSize() { return this.#gridSize; }
    getCols() { return this.#cols; }
    getRows() { return this.#rows; }
    getWalls() { return this.#walls; }
    getGhostSpeedMult() { return this.#state.getGhostSpeedMult(); }

    setEntityFactory(factory) {
        this.#entityFactory = factory;
    }

    checkCollisionWithWalls(x, y, isGhost = false) {
        return this.#collision.checkWall(x, y, isGhost);
    }

    checkPortal(x, y) {
        return this.#collision.checkPortal(x, y);
    }

    setupInput() {
        this.#inputManager = new InputManager(
            this.#canvas,
            () => this.#player,
            this,
            () => this.#startRound()
        );
        const continueBtn = document.getElementById('continueBtn');
        if (continueBtn) {
            continueBtn.onclick = () => this.#startRound();
        }
    }

    startFromMenu() {
        this.#state.reset();
        this.#calculateDynamicGridSize();
        this.#canvas.width = this.#cols * this.#gridSize;
        this.#canvas.height = this.#rows * this.#gridSize;
        this.#renderer.updateGridSize(this.#gridSize);
        this.#entityFactory?.updateGridSize(this.#gridSize);
        
        this.#ui.showScreen('game');
        this.#initEntities();
        this.#sound.stopAll();
        this.#sound.play('bg');
        this.setupInput();
        this.#ui.showReadyOverlay(true);
        this.#state.setStatus('waiting');
        this.render();
        this.#enterFullscreen();
    }

    #initEntities() {
        this.#state.resetForNewGame();
        
        this.#player = this.#entityFactory.createPlayer(14, 16);
        
        this.#ghosts = [
            this.#entityFactory.createGhost(13, 9, '#FF0000', 'chaser'),
            this.#entityFactory.createGhost(16, 9, '#FFB8FF', 'ambusher'),
            this.#entityFactory.createGhost(13, 10, '#00FFFF', 'flanker'),
            this.#entityFactory.createGhost(16, 10, '#FFB852', 'patrol')
        ];

        this.#foods = [];
        for (let r = 0; r < this.#rows; r++) {
            for (let c = 0; c < this.#cols; c++) {
                if (this.#maze[r][c] !== 0) continue;
                if (c === 0 || c === 29) continue;
                if (this.#ghostHouse.has(`${c},${r}`)) continue;
                
                const type = this.#getRandomFoodType();
                this.#foods.push(this.#entityFactory.createFood(c, r, type));
            }
        }

        this.#updateDisplay();
    }

    #getRandomFoodType() {
        const rand = Math.random();
        if (rand < 0.40) return 'dot';
        if (rand < 0.75) return 'red';
        if (rand < 0.90) return 'green';
        return 'special';
    }

    #startRound() {
        if (this.#state.getStatus() === 'waiting' && !this.#player?.isDying()) {
            this.#state.setStatus(true);
            this.#ui.showReadyOverlay(false);
        }
    }

    // ── PAUSE ──────────────────────────────────────────────────────────────
    togglePause() {
        const status = this.#state.getStatus();
        if (status === true) {
            this.#state.setStatus('paused');
            this.#sound.pauseAll();
            this.#ui.showPauseScreen(true);
        } else if (status === 'paused') {
            this.#state.setStatus(true);
            this.#sound.resumeAll();
            this.#ui.showPauseScreen(false);
        }
    }

    resumeGame() {
        if (this.#state.getStatus() === 'paused') {
            this.#state.setStatus(true);
            this.#sound.resumeAll();
            this.#ui.showPauseScreen(false);
        }
    }

    update() {
        this.#sound.tick();
        if (this.#player) this.#player.animateMouth();

        if (this.#state.getStatus() === 'waiting') {
            this.render();
            return;
        }
        // Paused — hanya render statis, tidak update logic
        if (this.#state.getStatus() === 'paused') {
            this.render();
            return;
        }
        if (this.#state.getStatus() !== true) return;

        this.#state.updateFrame();

        if (this.#state.shouldMove()) {
            this.#player.update();
        }

        this.#ghosts.forEach(g => g.update(this.#player.getX(), this.#player.getY()));

        this.#checkFoodCollision();
        this.#checkGhostCollision();
        const wasActive = this.#state.isPowerUpActive();
        const stillActive = this.#state.updatePowerUp();
        // Saat power-up baru saja habis, paksa reset vulnerable semua hantu
        if (wasActive && !stillActive) {
            this.#ghosts.forEach(g => g.setVulnerable(false));
        }
        this.#updatePowerUpDisplay();
        this.render();
    }

    #checkFoodCollision() {
        const hit = this.#collision.checkFood(this.#player.getX(), this.#player.getY(), this.#foods);
        
        if (hit) {
            hit.food.disappear();
            const pts = hit.food.getPoints();
            this.#state.addScore(pts);
            this.#ui.updateScore(this.#state.getScore());
            this.#sound.play('eat');
            this.#ui.showScorePopup(pts, this.#player.getX() * this.#gridSize, this.#player.getY() * this.#gridSize, this.#canvas);
            
            if (hit.food.getType() === 'special') {
                this.#state.activatePowerUp();
                this.#ghosts.forEach(g => g.setVulnerable(true));
                this.#ui.updatePowerUpStatus('✨ POWER UP!');
            }
            
            this.#foods.splice(hit.index, 1);
        }

        if (this.#foods.length === 0) {
            // MAX_LEVEL = 5
            if (this.#state.getLevel() >= 5) {
                this.#ui.showVictoryScreen(this.#state.getScore());
                const nick = (typeof getCurrentNickname === 'function') ? getCurrentNickname() : '';
                if (nick) saveScoreToLeaderboard(nick, this.#state.getScore(), this.#state.getLevel()).catch(()=>{});
                try {
                    const saved = parseInt(localStorage.getItem('pacman_highscore') || '0', 10);
                    if (this.#state.getScore() > saved) {
                        localStorage.setItem('pacman_highscore', this.#state.getScore());
                    }
                } catch(e) {}
            } else {
                this.#ui.showLevelClearScreen(this.#state.getLevel(), this.#state.getScore());
            }
            this.#state.setStatus('levelclear');
            this.#sound.stopAll();
            this.#sound.play(this.#state.getLevel() >= 5 ? 'victory' : 'levelclear');
            this.#exitFullscreen();
        }
    }

    #checkGhostCollision() {
        const hit = this.#collision.checkGhost(this.#player.getX(), this.#player.getY(), this.#ghosts);
        
        if (hit) {
            if (this.#state.isPowerUpActive() && hit.isVulnerable()) {
                this.#state.addScore(200);
                this.#ui.updateScore(this.#state.getScore());
                this.#sound.play('ghosteat');
                hit.resetPosition(hit.getOriginalX(), hit.getOriginalY());
                hit.setVulnerable(false);
            } else {
                this.#state.loseLife();
                this.#ui.updateLives(this.#state.getLives());
                this.#sound.play('death');

                if (this.#state.isGameOver()) {
                    this.#ui.showGameOverScreen(this.#state.getScore());
                    this.#state.setStatus(false);
                    this.#sound.stopAll();
                    this.#sound.play('gameover');
                    this.#exitFullscreen();
                    const nick = (typeof getCurrentNickname === 'function') ? getCurrentNickname() : '';
                    if (nick) saveScoreToLeaderboard(nick, this.#state.getScore(), this.#state.getLevel()).catch(()=>{});
                    try {
                        const saved = parseInt(localStorage.getItem('pacman_highscore') || '0', 10);
                        if (this.#state.getScore() > saved) {
                            localStorage.setItem('pacman_highscore', this.#state.getScore());
                            document.getElementById('highscoreDisplay').textContent = this.#state.getScore();
                        }
                    } catch(e) {}
                } else {
                    this.#state.setStatus('waiting');
                    this.#player.resetPosition(14, 16);
                    const sp = [[13,9],[16,9],[13,10],[16,10]];
                    this.#ghosts.forEach((g, i) => g.resetPosition(sp[i][0], sp[i][1]));
                    this.#ui.showReadyOverlay(true);
                }
            }
        }
    }

    #updatePowerUpDisplay() {
        if (this.#state.isPowerUpActive()) {
            this.#ui.updatePowerUpStatus(`⚡ ${Math.ceil(this.#state.getPowerUpTimer() / 60)}s`);
        } else {
            this.#ui.updatePowerUpStatus('');
        }
    }

    #updateDisplay() {
        this.#ui.updateScore(this.#state.getScore());
        this.#ui.updateLives(this.#state.getLives());
        this.#ui.updateLevel(this.#state.getLevel());
    }

    render() {
        this.#renderer.clear();
        this.#renderer.drawWalls(this.#walls);
        this.#renderer.drawPortals(this.#portalRows, this.#cols);
        this.#renderer.drawFoods(this.#foods);
        this.#renderer.drawGhosts(this.#ghosts);
        this.#renderer.drawPlayer(this.#player);
        this.#renderer.drawWatermark(this.#state.getLevel());
    }

    resetToMenu() {
        this.#state.setStatus(null);
        this.#ui.showPauseScreen(false);
        this.#ui.showScreen('menu');
        this.#sound.stopAll();
        this.#sound.play('intro');
        this.#exitFullscreen();
    }

    restartGame() {
        this.#ui.showPauseScreen(false);
        this.startFromMenu();
    }

    nextLevel() {
        this.#state.nextLevel();
        this.#calculateDynamicGridSize();
        this.#canvas.width = this.#cols * this.#gridSize;
        this.#canvas.height = this.#rows * this.#gridSize;
        this.#renderer.updateGridSize(this.#gridSize);
        this.#entityFactory?.updateGridSize(this.#gridSize);
        
        this.#ui.showScreen('game');
        this.#initEntities();
        this.#sound.stopAll();
        this.#sound.play('bg');
        this.setupInput();
        this.#ui.showReadyOverlay(true);
        this.render();
    }

    #enterFullscreen() {
        try {
            const container = document.getElementById('gameContainer');
            if (container.requestFullscreen) container.requestFullscreen();
            else if (container.webkitRequestFullscreen) container.webkitRequestFullscreen();
        } catch(e) {}
    }

    #exitFullscreen() {
        try {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } catch(e) {}
    }
}
