class Player {
    #x;
    #y;
    #speed;
    #direction;
    #nextDirection;
    #gridSize;
    #game;
    #mouthAngle;
    #mouthOpen;
    #isDying;
    #deathAnim;

    constructor(x, y, gridSize, game) {
        this.#x = x;
        this.#y = y;
        this.#speed = 4;
        this.#direction = 'right';
        this.#nextDirection = 'right';
        this.#gridSize = gridSize;
        this.#game = game;
        this.#mouthAngle = 0.25;
        this.#mouthOpen = true;
        this.#isDying = false;
        this.#deathAnim = 0;
    }

    getX() { return this.#x; }
    getY() { return this.#y; }
    getSpeed() { return this.#speed; }
    isDying() { return this.#isDying; }

    setDirection(dir) { this.#nextDirection = dir; }
    setSpeed(s) { if (s > 0) this.#speed = s; }

    animateMouth() {
        if (this.#mouthOpen) {
            this.#mouthAngle += 0.07;
            if (this.#mouthAngle >= 0.38) this.#mouthOpen = false;
        } else {
            this.#mouthAngle -= 0.07;
            if (this.#mouthAngle <= 0.02) this.#mouthOpen = true;
        }
    }

    move() {
        // Coba belok ke arah buffer
        let nx = this.#x, ny = this.#y;
        switch (this.#nextDirection) {
            case 'right': nx++; break;
            case 'left':  nx--; break;
            case 'up':    ny--; break;
            case 'down':  ny++; break;
        }

        if (!this.#game.checkCollisionWithWalls(nx, ny)) {
            this.#x = nx;
            this.#y = ny;
            this.#direction = this.#nextDirection;
        } else {
            // Lanjut arah sekarang
            nx = this.#x; ny = this.#y;
            switch (this.#direction) {
                case 'right': nx++; break;
                case 'left':  nx--; break;
                case 'up':    ny--; break;
                case 'down':  ny++; break;
            }
            if (!this.#game.checkCollisionWithWalls(nx, ny)) {
                this.#x = nx;
                this.#y = ny;
            }
        }

        // Portal teleport
        const portal = this.#game.checkPortal(this.#x, this.#y);
        if (portal === 'left') this.#x = this.#game.getCols() - 1;
        if (portal === 'right') this.#x = 0;

        // Boundary check
        this.#x = Math.max(0, Math.min(this.#game.getCols() - 1, this.#x));
        this.#y = Math.max(0, Math.min(this.#game.getRows() - 1, this.#y));
    }

    update() { 
        if (!this.#isDying) this.move(); 
    }

    resetPosition(x, y) {
        this.#x = x;
        this.#y = y;
        this.#direction = 'right';
        this.#nextDirection = 'right';
        this.#mouthAngle = 0.25;
        this.#mouthOpen = true;
        this.#isDying = false;
        this.#deathAnim = 0;
    }

    startDeathAnimation() {
        this.#isDying = true;
        this.#deathAnim = 0;
    }

    updateDeathAnimation() {
        if (!this.#isDying) return false;
        this.#deathAnim += 0.028;
        return this.#deathAnim >= 1.0;
    }

    draw(ctx) {
        const gs = this.#gridSize;
        const cx = this.#x * gs + gs / 2;
        const cy = this.#y * gs + gs / 2;
        const r = gs / 2 - 1;

        // Animasi kematian
        if (this.#isDying) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(this.#deathAnim * Math.PI * 2);
            
            const deathRadius = r * (1 + this.#deathAnim * 0.8);
            const deathGap = 0.1 + this.#deathAnim * 0.9;
            
            ctx.globalAlpha = 1 - this.#deathAnim * 0.7;
            ctx.fillStyle = '#ffdd00';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, deathRadius, deathGap, Math.PI * 2 - deathGap, false);
            ctx.closePath();
            ctx.fill();

            // Partikel
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2 + this.#deathAnim * 3;
                const dist = this.#deathAnim * r * 1.5;
                const px = Math.cos(angle) * dist;
                const py = Math.sin(angle) * dist;
                ctx.fillStyle = `rgba(255,221,0, ${1 - this.#deathAnim})`;
                ctx.beginPath();
                ctx.arc(px, py, Math.max(1.5, r * 0.2), 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
            return;
        }

        const gap = this.#mouthAngle;
        const faceAngle = {
            right: 0,
            left: Math.PI,
            up: -Math.PI / 2,
            down: Math.PI / 2
        }[this.#direction] ?? 0;

        // Tubuh Pacman
        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, faceAngle + gap, faceAngle - gap, false);
        ctx.closePath();
        ctx.fill();

        // Mata
        const eyeOffsets = {
            right: { dx: -0.10, dy: -0.48 },
            left:  { dx:  0.10, dy: -0.48 },
            up:    { dx:  0.48, dy: -0.10 },
            down:  { dx: -0.48, dy:  0.10 }
        };
        const off = eyeOffsets[this.#direction] ?? { dx: -0.10, dy: -0.48 };
        const eyeRadius = Math.max(1.2, r * 0.2);

        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(cx + off.dx * r, cy + off.dy * r, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
    }
}