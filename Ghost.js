class Ghost {
    #x;
    #y;
    #origX;
    #origY;
    #speed;
    #baseSpeed;
    #color;
    #gridSize;
    #vulnerable;
    #game;
    #role;
    #path;
    #pathTimer;
    #hasExited;
    #exitDelay;

    constructor(x, y, gridSize, color, speedMultiplier, game) {
        this.#origX = x;
        this.#origY = y;
        this.#x = x;
        this.#y = y;
        this.#baseSpeed = 0.065;
        this.#speed = this.#baseSpeed * speedMultiplier;
        this.#color = color;
        this.#gridSize = gridSize;
        this.#vulnerable = false;
        this.#game = game;
        this.#role = 'chaser';
        this.#path = [];
        this.#pathTimer = 0;
        this.#hasExited = false;
        this.#exitDelay = 60;
    }

    getX() { return Math.round(this.#x); }
    getY() { return Math.round(this.#y); }
    getOriginalX() { return this.#origX; }
    getOriginalY() { return this.#origY; }
    isVulnerable() { return this.#vulnerable; }
    getColor() { return this.#color; }

    setVulnerable(v) { this.#vulnerable = v; }

    setRole(role) {
        this.#role = role;
        const delays = { chaser: 60, ambusher: 150, flanker: 240, patrol: 330 };
        this.#exitDelay = delays[role] ?? 60;
    }

    #bfs(sx, sy, gx, gy) {
        const cols = this.#game.getCols();
        const rows = this.#game.getRows();
        const visited = Array.from({ length: rows }, () => new Uint8Array(cols));
        const parent = Array.from({ length: rows }, () => new Array(cols).fill(null));
        const queue = [{ x: sx, y: sy }];
        visited[sy][sx] = 1;

        const dirs = [
            { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
            { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
        ].sort(() => Math.random() - 0.5);

        let found = false;
        while (queue.length) {
            const cur = queue.shift();
            if (cur.x === gx && cur.y === gy) { found = true; break; }

            for (const { dx, dy } of dirs) {
                let nx = cur.x + dx, ny = cur.y + dy;
                if (nx < 0) nx = cols - 1;
                if (nx >= cols) nx = 0;
                if (ny < 0 || ny >= rows || visited[ny][nx]) continue;
                if (this.#game.checkCollisionWithWalls(nx, ny, !this.#hasExited)) continue;
                visited[ny][nx] = 1;
                parent[ny][nx] = cur;
                queue.push({ x: nx, y: ny });
            }
        }

        if (!found) return [];
        const path = [];
        let cur = { x: gx, y: gy };
        while (!(cur.x === sx && cur.y === sy)) {
            path.push(cur);
            const p = parent[cur.y][cur.x];
            if (!p) break;
            cur = p;
        }
        return path.reverse();
    }

    #getTarget(px, py) {
        const cols = this.#game.getCols();
        const rows = this.#game.getRows();

        if (this.#vulnerable) {
            return {
                x: px < Math.floor(cols / 2) ? cols - 2 : 1,
                y: py < Math.floor(rows / 2) ? rows - 2 : 1
            };
        }

        switch (this.#role) {
            case 'chaser':
                return { x: px, y: py };
            case 'ambusher': {
                const dx = Math.sign(px - this.getX());
                const dy = Math.sign(py - this.getY());
                return {
                    x: Math.max(0, Math.min(cols - 1, px + dx * 3)),
                    y: Math.max(0, Math.min(rows - 1, py + dy * 3))
                };
            }
            case 'flanker':
                return {
                    x: Math.round((this.getX() + px) / 2),
                    y: Math.round((this.getY() + py) / 2)
                };
            case 'patrol': {
                const dist = Math.abs(this.getX() - px) + Math.abs(this.getY() - py);
                return dist <= 8 ? { x: px, y: py } : { x: 1, y: rows - 2 };
            }
            default:
                return { x: px, y: py };
        }
    }

    #followPath() {
        if (!this.#path.length) return;
        const next = this.#path[0];
        const dx = next.x - this.#x;
        const dy = next.y - this.#y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= this.#speed) {
            this.#x = next.x;
            this.#y = next.y;
            this.#path.shift();
        } else {
            this.#x += (dx / dist) * this.#speed;
            this.#y += (dy / dist) * this.#speed;
        }

        // Portal wrap
        if (this.#x < 0) this.#x = this.#game.getCols() - 1;
        if (this.#x >= this.#game.getCols()) this.#x = 0;
    }

    update(px, py) {
        const speedMult = this.#game.getGhostSpeedMult();
        this.#speed = this.#baseSpeed * speedMult * (this.#vulnerable ? 0.5 : 1);

        if (this.#exitDelay > 0) {
            this.#exitDelay--;
            return;
        }

        if (!this.#hasExited) {
            const doorX = 14, doorY = 7;
            this.#pathTimer--;
            if (this.#pathTimer <= 0 || !this.#path.length) {
                this.#path = this.#bfs(Math.round(this.#x), Math.round(this.#y), doorX, doorY);
                this.#pathTimer = 30;
            }
            this.#followPath();
            if (Math.round(this.#y) <= 7) {
                this.#hasExited = true;
                this.#path = [];
            }
            return;
        }

        this.#pathTimer--;
        if (this.#pathTimer <= 0 || !this.#path.length) {
            const target = this.#getTarget(px, py);
            this.#path = this.#bfs(Math.round(this.#x), Math.round(this.#y), target.x, target.y);
            this.#pathTimer = this.#vulnerable ? 45 : 20;
        }
        this.#followPath();
    }

    resetPosition(x, y) {
        this.#x = x;
        this.#y = y;
        this.#path = [];
        this.#pathTimer = 0;
        this.#hasExited = false;
        this.#vulnerable = false;
        const delays = { chaser: 60, ambusher: 120, flanker: 200, patrol: 300 };
        this.#exitDelay = delays[this.#role] ?? 60;
    }

    draw(ctx) {
        const gs = this.#gridSize;
        const px = this.#x * gs;
        const py = this.#y * gs;
        const cx = px + gs / 2;
        const cy = py + gs / 2;
        const r = gs / 2 - 1;
        const bodyColor = this.#vulnerable ? '#6688ff' : this.#color;

        // Body
        ctx.fillStyle = bodyColor;
        ctx.beginPath();
        ctx.arc(cx, cy - 1, r, Math.PI, 0);
        const skirtY = py + gs - 1;
        const segW = (gs - 2) / 3;
        ctx.lineTo(px + gs - 1, skirtY);
        for (let i = 3; i >= 0; i--) {
            ctx.lineTo(px + 1 + i * segW, i % 2 === 0 ? skirtY : skirtY - 4);
        }
        ctx.closePath();
        ctx.fill();

        const eyeR = Math.max(1.5, r * 0.3);
        const pupilR = Math.max(1, r * 0.18);

        if (!this.#vulnerable) {
            // Mata putih
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.ellipse(cx - r * 0.45, cy - r * 0.25, eyeR, eyeR * 1.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(cx + r * 0.45, cy - r * 0.25, eyeR, eyeR * 1.2, 0, 0, Math.PI * 2);
            ctx.fill();

            // Pupil
            let pdx = 0, pdy = 0;
            if (this.#path.length) {
                const next = this.#path[0];
                const ddx = next.x - this.#x;
                const ddy = next.y - this.#y;
                const mag = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
                pdx = (ddx / mag) * pupilR * 0.8;
                pdy = (ddy / mag) * pupilR * 0.8;
            }
            ctx.fillStyle = '#00f';
            ctx.beginPath();
            ctx.arc(cx - r * 0.45 + pdx, cy - r * 0.25 + pdy, pupilR, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + r * 0.45 + pdx, cy - r * 0.25 + pdy, pupilR, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Mata vulnerable
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(cx - r * 0.35, cy - r * 0.1, eyeR * 0.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + r * 0.35, cy - r * 0.1, eyeR * 0.7, 0, Math.PI * 2);
            ctx.fill();

            // Mulut wavy
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = Math.max(1, gs * 0.07);
            ctx.beginPath();
            const mouthY = cy + r * 0.35;
            ctx.moveTo(cx - r * 0.5, mouthY);
            ctx.quadraticCurveTo(cx - r * 0.2, mouthY + r * 0.3, cx, mouthY);
            ctx.quadraticCurveTo(cx + r * 0.2, mouthY - r * 0.15, cx + r * 0.5, mouthY);
            ctx.stroke();
            ctx.lineWidth = 1;
        }
    }
}