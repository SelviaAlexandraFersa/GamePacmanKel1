class HTML5AudioFactory {
    create(src) {
        return new HTML5AudioWrapper(src);
    }
}

class HTML5AudioWrapper {
    #audio;

    constructor(src) {
        this.#audio = new Audio(src);
        this.#audio.preload = 'auto';
    }

    setVolume(vol) { 
        this.#audio.volume = vol; 
    }
    
    setLoop(loop) { 
        this.#audio.loop = loop; 
    }
    
    reset() { 
        this.#audio.currentTime = 0; 
    }
    
    play() { 
        return this.#audio.play(); 
    }
    
    stop() {
        this.#audio.pause();
        this.#audio.currentTime = 0;
    }
    
    pause() {
        this.#audio.pause();
    }
}