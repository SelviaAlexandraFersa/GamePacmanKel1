class InputManager {
    #canvas;
    #playerProvider; // Function yang return player
    #statusProvider; // Object dengan getStatus()
    #onStartGame;

    constructor(canvas, playerProvider, statusProvider, onStartGame) {
        this.#canvas = canvas;
        this.#playerProvider = playerProvider; // ✅ Function, bukan object langsung
        this.#statusProvider = statusProvider;
        this.#onStartGame = onStartGame;
        
        this.#setupKeyboard();
        this.#setupDPad();
        this.#setupSwipe();
    }

    #getPlayer() {
        return typeof this.#playerProvider === 'function' 
            ? this.#playerProvider() 
            : this.#playerProvider;
    }

    #move(dir) {
        const status = this.#statusProvider.getStatus();
        if (status === 'waiting') {
            this.#onStartGame();
        }
        if (status === true) {
            const player = this.#getPlayer();
            player?.setDirection(dir);
        }
    }

    #setupKeyboard() {
        window.addEventListener('keydown', (e) => {
            const map = {
                ArrowUp: 'up', ArrowDown: 'down',
                ArrowLeft: 'left', ArrowRight: 'right'
            };
            if (map[e.key]) {
                e.preventDefault();
                this.#move(map[e.key]);
            }
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                if (this.#statusProvider.getStatus() === 'waiting') {
                    this.#onStartGame();
                }
            }
        });
    }

    #setupDPad() {
        const pads = {
            btnUp: 'up', btnDown: 'down',
            btnLeft: 'left', btnRight: 'right'
        };
        for (const [id, dir] of Object.entries(pads)) {
            const el = document.getElementById(id);
            if (!el) continue;
            
            el.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.#move(dir);
            }, { passive: false });
            
            el.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.#move(dir);
            });
        }
    }

    #setupSwipe() {
        let sx = 0, sy = 0;
        
        this.#canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            sx = e.touches[0].clientX;
            sy = e.touches[0].clientY;
        }, { passive: false });
        
        this.#canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            const dx = e.changedTouches[0].clientX - sx;
            const dy = e.changedTouches[0].clientY - sy;
            
            const threshold = 20; // Minimum swipe distance
            if (Math.abs(dx) > Math.abs(dy)) {
                this.#move(dx > threshold ? 'right' : dx < -threshold ? 'left' : null);
            } else {
                this.#move(dy > threshold ? 'down' : dy < -threshold ? 'up' : null);
            }
        }, { passive: false });
    }
}