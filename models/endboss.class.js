class Endboss extends MovableObject {

    y = 60;
    height = 500;
    width = 300;
    energy = 100;
    isDead = false;
    lastHit = 0;
    world;

    moveSpeed = 1.2;
    minX = 3100;
    activationRange = 1000;
    isActive = false;

    ImagesWalking = [
        'img/4_enemie_boss_chicken/2_alert/G5.png',
        'img/4_enemie_boss_chicken/2_alert/G6.png',
        'img/4_enemie_boss_chicken/2_alert/G7.png',
        'img/4_enemie_boss_chicken/2_alert/G8.png',
        'img/4_enemie_boss_chicken/2_alert/G9.png',
        'img/4_enemie_boss_chicken/2_alert/G10.png',
        'img/4_enemie_boss_chicken/2_alert/G11.png',
        'img/4_enemie_boss_chicken/2_alert/G12.png',
    ];

    ImagesHurt = [
        'img/4_enemie_boss_chicken/4_hurt/G21.png',
        'img/4_enemie_boss_chicken/4_hurt/G22.png',
        'img/4_enemie_boss_chicken/4_hurt/G23.png',
    ];

    ImagesDead = [
        'img/4_enemie_boss_chicken/5_dead/G24.png',
        'img/4_enemie_boss_chicken/5_dead/G25.png',
        'img/4_enemie_boss_chicken/5_dead/G26.png',
    ];

    constructor() {
        super();
        this.currentImage = 0;
        this.loadImage(this.ImagesWalking[0]);
        this.loadImages(this.ImagesWalking);
        this.loadImages(this.ImagesHurt);
        this.loadImages(this.ImagesDead);
        this.x = 3500;
        this.animate();
        this.moveTowardsCharacter();
    }

    animate() {
        this.animationInterval = setInterval(() => {
            if (this.world && this.world.isPaused) return;

            if (this.isHurt()) {
                let i = this.currentImage % this.ImagesHurt.length;
                this.img = this.imageCache[this.ImagesHurt[i]];
            } else {
                let i = this.currentImage % this.ImagesWalking.length;
                this.img = this.imageCache[this.ImagesWalking[i]];
            }
            this.currentImage++;
        }, 300);
    }

    moveTowardsCharacter() {
        this.moveInterval = setInterval(() => {
            if (this.isDead || !this.world || this.world.isPaused) return;

            const character = this.world.character;
            const distance = this.x - character.x;

            if (!this.isActive && distance < this.activationRange) {
                this.isActive = true;
            }

            if (this.isActive && this.x > this.minX) {
                this.x -= this.moveSpeed;
                if (this.x < this.minX) this.x = this.minX;
            }
        }, 1000 / 60);
    }

    isHurt() {
        return Date.now() - this.lastHit < 600;
    }

    hit(damage = 20) {
        if (this.isDead) return;

        this.energy = Math.max(0, this.energy - damage);
        this.lastHit = Date.now();

        if (this.energy === 0) {
            this.isDead = true;
            this.stop();
            this.img = this.imageCache[this.ImagesDead[this.ImagesDead.length - 1]];
            if (this.world && this.world.sound) this.world.sound.playBossDeath();
        } else if (this.world && this.world.sound) {
            this.world.sound.playBossHit();
        }
    }

    stop() {
        clearInterval(this.animationInterval);
        clearInterval(this.moveInterval);
    }
}
