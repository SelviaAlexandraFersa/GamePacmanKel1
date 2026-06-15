class SoundManager {
    #audioFactory;
    #sounds;
    #eatCooldown;
    #eatPool;
    #poolIndex;

    constructor(audioFactory, soundConfig) {
        this.#audioFactory = audioFactory;
        this.#sounds = new Map();
        this.#eatPool = [];
        this.#poolIndex = 0;
        this.#eatCooldown = 0;
        this.#initialize(soundConfig);
    }

    #initialize(config) {
        for (const [key, cfg] of Object.entries(config)) {
            if (key === 'eat') {
                for (let i = 0; i < 4; i++) {
                    const audio = this.#audioFactory.create(cfg.src);
                    audio.setVolume(cfg.volume);
                    this.#eatPool.push(audio);
                }
            } else {
                const audio = this.#audioFactory.create(cfg.src);
                audio.setVolume(cfg.volume);
                if (cfg.loop) audio.setLoop(true);
                this.#sounds.set(key, audio);
            }
        }
    }

    play(key) {
        if (key === 'eat') {
            if (this.#eatCooldown > 0) return;
            this.#eatCooldown = 9;
            const audio = this.#eatPool[this.#poolIndex];
            this.#poolIndex = (this.#poolIndex + 1) % this.#eatPool.length;
            audio.reset();
            audio.play().catch(() => {});
            return;
        }
        const sound = this.#sounds.get(key);
        if (!sound) return;
        sound.reset();
        sound.play().catch(() => {});
    }

    tick() {
        if (this.#eatCooldown > 0) this.#eatCooldown--;
    }

    stopAll() {
        this.#sounds.forEach(sound => sound.stop());
        this.#eatPool.forEach(audio => audio.stop());
    }

    pauseAll() {
        this.#sounds.forEach(sound => sound.pause());
        this.#eatPool.forEach(audio => audio.pause());
    }

    resumeAll() {
        const bg = this.#sounds.get('bg');
        if (bg) bg.play().catch(() => {});
    }
}
