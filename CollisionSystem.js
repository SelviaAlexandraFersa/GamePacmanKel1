class CollisionSystem {
    #walls;
    #portalRows;
    #cols;

    constructor(walls, portalRows, cols) {
        this.#walls = walls;
        this.#portalRows = portalRows;
        this.#cols = cols;
    }

    // ✅ Update walls reference setelah Game build
    updateWalls(walls) {
        this.#walls = walls;
    }

    // ✅ Update portal rows
    updatePortalRows(portalRows) {
        this.#portalRows = portalRows;
    }

    // ✅ Update cols
    updateCols(cols) {
        this.#cols = cols;
    }

    checkWall(x, y, isGhost = false) {
        return this.#walls.some(w => {
            if (w.x !== x || w.y !== y) return false;
            if (isGhost && w.type === 3) return false; // Ghost lewat pintu
            return true;
        });
    }

    checkPortal(x, y) {
        if (!this.#portalRows.includes(y)) return null;
        if (x <= 0) return 'left';
        if (x >= this.#cols - 1) return 'right';
        return null;
    }

    checkFood(playerX, playerY, foods) {
        for (let i = foods.length - 1; i >= 0; i--) {
            const f = foods[i];
            if (f.getX() === playerX && f.getY() === playerY && f.isVisible()) {
                return { index: i, food: f };
            }
        }
        return null;
    }

    checkGhost(playerX, playerY, ghosts) {
        for (const g of ghosts) {
            if (g.getX() === playerX && g.getY() === playerY) {
                return g;
            }
        }
        return null;
    }
}