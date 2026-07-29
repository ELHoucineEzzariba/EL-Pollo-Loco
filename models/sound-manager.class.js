class SoundManager {

    musicPlaying = false;
    musicTimeouts = [];
    muted = false;
    musicVolume = 0.12;
    sfxVolume = 0.3;

    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicVolume;
        this.musicGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.ctx.destination);
    }

    setPaused(paused) {
        if (paused) {
            this.ctx.suspend();
        } else {
            this.ctx.resume();
        }
    }

    resume() {
        if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    setMuted(muted) {
        this.muted = muted;
        this.musicGain.gain.value = muted ? 0 : this.musicVolume;
        this.sfxGain.gain.value = muted ? 0 : this.sfxVolume;
    }

    toggleMute() {
        this.setMuted(!this.muted);
        return this.muted;
    }

    playTone({ freq = 440, duration = 0.15, type = 'square', gain = 0.5, delay = 0, sweepTo = null }) {
        const startTime = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startTime);
        if (sweepTo) {
            osc.frequency.exponentialRampToValueAtTime(sweepTo, startTime + duration);
        }

        gainNode.gain.setValueAtTime(gain, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gainNode);
        gainNode.connect(this.sfxGain);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
    }

    playCoin() {
        this.playTone({ freq: 880, duration: 0.08, type: 'square', gain: 0.4 });
        this.playTone({ freq: 1320, duration: 0.12, type: 'square', gain: 0.3, delay: 0.06 });
    }

    playBottlePickup() {
        this.playTone({ freq: 400, sweepTo: 700, duration: 0.12, type: 'triangle', gain: 0.35 });
    }

    playThrow() {
        this.playTone({ freq: 300, sweepTo: 150, duration: 0.15, type: 'sawtooth', gain: 0.25 });
    }

    playHit() {
        this.playTone({ freq: 180, sweepTo: 60, duration: 0.2, type: 'square', gain: 0.45 });
    }

    playStomp() {
        this.playTone({ freq: 500, sweepTo: 100, duration: 0.15, type: 'triangle', gain: 0.45 });
    }

    playBossHit() {
        this.playTone({ freq: 220, sweepTo: 80, duration: 0.25, type: 'sawtooth', gain: 0.5 });
    }

    playBossDeath() {
        [440, 349, 293, 220].forEach((freq, i) =>
            this.playTone({ freq, duration: 0.3, type: 'square', gain: 0.45, delay: i * 0.15 })
        );
    }

    playWin() {
        [523, 659, 784, 1046].forEach((freq, i) =>
            this.playTone({ freq, duration: 0.2, type: 'square', gain: 0.45, delay: i * 0.12 })
        );
    }

    playGameOver() {
        [392, 349, 293, 220].forEach((freq, i) =>
            this.playTone({ freq, duration: 0.35, type: 'sawtooth', gain: 0.45, delay: i * 0.2 })
        );
    }

    startMusic() {
        if (this.musicPlaying) return;
        this.musicPlaying = true;
        this.scheduleMusicLoop();
    }

    stopMusic() {
        this.musicPlaying = false;
        this.musicTimeouts.forEach(id => clearTimeout(id));
        this.musicTimeouts = [];
    }

    scheduleMusicLoop() {
        const melody = [220, 220, 262, 220, 196, 220, 262, 294];
        const noteLength = 0.35;

        melody.forEach((freq, i) => {
            const id = setTimeout(() => {
                if (!this.musicPlaying) return;

                const osc = this.ctx.createOscillator();
                const gainNode = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.value = freq;
                gainNode.gain.setValueAtTime(0.2, this.ctx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + noteLength);
                osc.connect(gainNode);
                gainNode.connect(this.musicGain);
                osc.start();
                osc.stop(this.ctx.currentTime + noteLength);
            }, i * noteLength * 1000);
            this.musicTimeouts.push(id);
        });

        const loopId = setTimeout(() => {
            if (this.musicPlaying) this.scheduleMusicLoop();
        }, melody.length * noteLength * 1000);
        this.musicTimeouts.push(loopId);
    }
}
