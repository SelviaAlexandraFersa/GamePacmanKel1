window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const cols = 30;
    const rows = 20;

    const maxWidth = window.innerWidth;
    const maxHeight = window.innerHeight;
    const infoBarHeight = 44;
    const mobileControlsHeight = maxWidth <= 768 ? 140 : 0;
    const availableHeight = maxHeight - infoBarHeight - mobileControlsHeight - 10;
    
    let gridSize = Math.min(
        Math.floor(maxWidth / cols),
        Math.floor(availableHeight / rows)
    );
    gridSize = Math.max(16, Math.min(32, gridSize));

    canvas.width = cols * gridSize;
    canvas.height = rows * gridSize;

    const renderer = new Renderer(canvas, ctx, gridSize);
    const state = new GameState();
    const ui = new UIManager();
    const collision = new CollisionSystem([], [9, 10], cols);

    const audioFactory = new HTML5AudioFactory();
    const soundConfig = {
        intro:     { src: 'aset/intro.mp3',      volume: 0.28, loop: true },
        bg:        { src: 'aset/bg.mp3',          volume: 0.35, loop: true },
        eat:       { src: 'aset/eat.mp3',         volume: 0.40 },
        gameover:  { src: 'aset/gameover.mp3',    volume: 0.65 },
        levelclear:{ src: 'aset/levelclear.mp3',  volume: 0.75 },
        victory:   { src: 'aset/victory.mp3',     volume: 0.75 },
        ghosteat:  { src: 'aset/levelclear.mp3',  volume: 0.55 },
        death:     { src: 'aset/eat.mp3',         volume: 0.60 }
    };
    const sound = new SoundManager(audioFactory, soundConfig);

    window.game = new Game({
        canvas, ctx, cols, rows,
        state, renderer, ui, collision, sound,
        entityFactory: null
    });

    const entityFactory = new EntityFactory(gridSize, window.game);
    window.game.setEntityFactory(entityFactory);

    // ── TIDAK langsung showScreen('menu') di sini ──────────────────────────
    // Semua layar disembunyikan dulu — nickname screen yang akan tampil duluan
    // lewat initNicknameScreen() di inline script.
    // Setelah nickname berhasil, initNicknameScreen memanggil window._onNicknameDone()

    window._onNicknameDone = function() {
        ui.showScreen('menu');
        sound.play('intro');
    };

    // Game loop tetap berjalan tapi update() guard status null = tidak ada logic
    function loop() {
        window.game.update();
        requestAnimationFrame(loop);
    }
    loop();
});
