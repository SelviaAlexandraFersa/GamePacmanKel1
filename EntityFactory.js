class EntityFactory {
    #gridSize;
    #game;

    constructor(gridSize, game) {
        this.#gridSize = gridSize;
        this.#game = game;
    }

    // ✅ Update grid size
    updateGridSize(newGridSize) {
        this.#gridSize = newGridSize;
    }

    createPlayer(x, y) {
        return new Player(x, y, this.#gridSize, this.#game);
    }

    createGhost(x, y, color, role) {
        const level = this.#game.getStatus() === null ? 1 : 1; // Default speed
        const roleSpeedMap = {
            chaser: 1.0,
            ambusher: 1.1,
            flanker: 1.2,
            patrol: 1.3
        };
        const ghost = new Ghost(
            x, y, this.#gridSize, color,
            (roleSpeedMap[role] || 1.0),
            this.#game
        );
        ghost.setRole(role);
        return ghost;
    }

    createFood(x, y, type) {
        const points = {
            dot: 5, red: 10, green: 30, special: 50
        };
        return new Food(x, y, this.#gridSize, type, points[type] || 5);
    }
}