class Renderer {
    #ctx;
    #gridSize;
    #canvas;

    constructor(canvas, ctx, gridSize) {
        this.#canvas = canvas;
        this.#ctx = ctx;
        this.#gridSize = gridSize;
    }

    // ✅ Update grid size saat resize
    updateGridSize(newGridSize) {
        this.#gridSize = newGridSize;
    }

    clear() {
        this.#ctx.fillStyle = '#000';
        this.#ctx.fillRect(0, 0, this.#canvas.width, this.#canvas.height);
    }

    drawWalls(walls) {
        const gs = this.#gridSize;
        walls.forEach(({ x, y, type }) => {
            const wx = x * gs, wy = y * gs;
            if (type === 1) {
                // Tembok labirin biasa — biru
                this.#ctx.fillStyle = '#1a1aff';
                this.#ctx.fillRect(wx, wy, gs, gs);
                this.#ctx.fillStyle = '#2525bb';
                this.#ctx.fillRect(wx + 1, wy + 1, gs - 2, gs - 2);
            } else if (type === 2) {
                // Tembok kandang hantu — ungu gelap
                this.#ctx.fillStyle = '#300040';
                this.#ctx.fillRect(wx, wy, gs, gs);
                this.#ctx.fillStyle = '#4a0066';
                this.#ctx.fillRect(wx + 1, wy + 1, gs - 2, gs - 2);
            } else if (type === 3) {
                // Pintu kandang — garis merah muda di tengah sel
                this.#ctx.fillStyle = '#ff69b4';
                const doorHeight = Math.ceil(gs * 0.24);
                const doorY = wy + Math.floor(gs * 0.38);
                this.#ctx.fillRect(wx, doorY, gs, doorHeight);
            }
        });
    }

    drawPortals(portalRows, cols) {
        const gs = this.#gridSize;
        const fontSize = Math.max(9, Math.floor(gs * 0.55));
        
        portalRows.forEach(row => {
            [0, cols - 1].forEach((col, side) => {
                const px = col * gs, py = row * gs;
                this.#ctx.shadowColor = '#0ff';
                this.#ctx.shadowBlur = Math.max(4, gs * 0.4);
                this.#ctx.fillStyle = '#004444';
                this.#ctx.fillRect(px, py, gs, gs);
                this.#ctx.fillStyle = '#00ffff';
                this.#ctx.font = `bold ${fontSize}px Arial`;
                this.#ctx.textAlign = 'center';
                this.#ctx.textBaseline = 'middle';
                this.#ctx.fillText(side === 0 ? '▶' : '◀', px + gs / 2, py + gs / 2);
                this.#ctx.shadowBlur = 0;
            });
        });
        this.#ctx.textAlign = 'left';
        this.#ctx.textBaseline = 'alphabetic';
    }

    drawFoods(foods) {
        foods.forEach(f => f.draw(this.#ctx));
    }

    drawGhosts(ghosts) {
        ghosts.forEach(g => g.draw(this.#ctx));
    }

    drawPlayer(player) {
        if (player) player.draw(this.#ctx);
    }

    drawParticles(particles) {
        particles.forEach(p => p.draw(this.#ctx));
    }

    drawWatermark(level) {
        const fontSize = Math.max(10, Math.floor(this.#gridSize * 0.6));
        this.#ctx.fillStyle = 'rgba(255,255,0,0.22)';
        this.#ctx.font = `bold ${fontSize}px Arial`;
        this.#ctx.textAlign = 'right';
        this.#ctx.textBaseline = 'bottom';
        this.#ctx.fillText(`LVL ${level}`, this.#canvas.width - 4, this.#canvas.height - 4);
        this.#ctx.textAlign = 'left';
        this.#ctx.textBaseline = 'alphabetic';
    }
}