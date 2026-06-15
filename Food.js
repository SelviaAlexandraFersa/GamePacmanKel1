class Food {
    #x;
    #y;
    #gridSize;
    #color;
    #points;
    #type;
    #visible;
    #phase;

    constructor(x, y, gridSize, type, points) {
        this.#x = x;
        this.#y = y;
        this.#gridSize = gridSize;
        this.#type = type;
        this.#points = points;
        this.#visible = true;
        this.#phase = Math.random() * Math.PI * 2;

        const colors = {
            dot: '#999',
            red: '#ff4444',
            green: '#44ff88',
            special: '#ffd700'
        };
        this.#color = colors[type] || '#fff';
    }

    getX() { return this.#x; }
    getY() { return this.#y; }
    getPoints() { return this.#points; }
    getType() { return this.#type; }
    isVisible() { return this.#visible; }
    disappear() { this.#visible = false; }

    draw(ctx) {
        if (!this.#visible) return;

        const gs = this.#gridSize;
        const cx = this.#x * gs + gs / 2;
        const cy = this.#y * gs + gs / 2;

        if (this.#type === 'special') {
            // Gold power pellet — pulsing
            this.#phase += 0.07;
            const scale = 1 + 0.15 * Math.sin(this.#phase);
            const r = (gs / 2 - 2) * scale;

            ctx.shadowColor = '#ffd700';
            ctx.shadowBlur = Math.max(8, gs * 0.7);
            ctx.fillStyle = this.#color;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();

            // Highlight
            ctx.fillStyle = 'rgba(255,255,200,0.45)';
            ctx.beginPath();
            ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.38, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

        } else if (this.#type === 'green') {
            const r = Math.max(2.5, gs * 0.22);
            ctx.shadowColor = '#44ff88';
            ctx.shadowBlur = Math.max(4, gs * 0.3);
            ctx.fillStyle = this.#color;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

        } else if (this.#type === 'red') {
            const r = Math.max(2, gs * 0.17);
            ctx.fillStyle = this.#color;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();

        } else {
            // Dot — smallest
            const r = Math.max(1.2, gs * 0.1);
            ctx.fillStyle = this.#color;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}