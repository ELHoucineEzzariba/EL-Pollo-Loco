class Character extends MovableObject {

    height = 390;
    y = 150;
    groundY = 150;
    speed = 4;
    ImagesWalking = [
        'img/2_character_pepe/2_walk/W-21.png',
        'img/2_character_pepe/2_walk/W-22.png',
        'img/2_character_pepe/2_walk/W-23.png',
        'img/2_character_pepe/2_walk/W-24.png',
        'img/2_character_pepe/2_walk/W-25.png',
        'img/2_character_pepe/2_walk/W-26.png',
    ];
    ImagesJumping = [
        'img/2_character_pepe/3_jump/J-31.png',
        'img/2_character_pepe/3_jump/J-32.png',
        'img/2_character_pepe/3_jump/J-33.png',
        'img/2_character_pepe/3_jump/J-34.png',
        'img/2_character_pepe/3_jump/J-35.png',
        'img/2_character_pepe/3_jump/J-36.png',
        'img/2_character_pepe/3_jump/J-37.png',
        'img/2_character_pepe/3_jump/J-38.png',
        'img/2_character_pepe/3_jump/J-39.png',
    ];
    ImagesHurt = [
        'img/2_character_pepe/4_hurt/H-41.png',
        'img/2_character_pepe/4_hurt/H-42.png',
        'img/2_character_pepe/4_hurt/H-43.png',
    ];
    ImagesDead = [
        'img/2_character_pepe/5_dead/D-51.png',
        'img/2_character_pepe/5_dead/D-52.png',
        'img/2_character_pepe/5_dead/D-53.png',
        'img/2_character_pepe/5_dead/D-54.png',
        'img/2_character_pepe/5_dead/D-55.png',
        'img/2_character_pepe/5_dead/D-56.png',
        'img/2_character_pepe/5_dead/D-57.png',
    ];
    ImagesIdle = [
        'img/2_character_pepe/1_idle/idle/I-1.png',
        'img/2_character_pepe/1_idle/idle/I-2.png',
        'img/2_character_pepe/1_idle/idle/I-3.png',
        'img/2_character_pepe/1_idle/idle/I-4.png',
        'img/2_character_pepe/1_idle/idle/I-5.png',
        'img/2_character_pepe/1_idle/idle/I-6.png',
        'img/2_character_pepe/1_idle/idle/I-7.png',
        'img/2_character_pepe/1_idle/idle/I-8.png',
        'img/2_character_pepe/1_idle/idle/I-9.png',
        'img/2_character_pepe/1_idle/idle/I-10.png',
    ];
    currentImage = 0;
    currentDeadFrame = 0;
    world;
    collectedCoins = 0;
    collectedBottles = 0;
    energy = 100;
    isDead = false;
    lastHit = 0;
    isJumping = false;
    speedY = 0;
    jumpSpeed = -12;
    gravity = 0.5;
    wasUpPressed = false;


    constructor(){
        super().loadImage('img/2_character_pepe/2_walk/W-21.png');
        this.loadImages(this.ImagesWalking);
        this.loadImages(this.ImagesJumping);
        this.loadImages(this.ImagesHurt);
        this.loadImages(this.ImagesDead);
        this.loadImages(this.ImagesIdle);

        this.animate();
    }

    animate(){
        this.mainInterval = setInterval(()=>{
            if (this.world.isPaused) return;

            if (this.isDead) {
                this.world.camera_x = -this.x + 100;
                return;
            }

            if (this.world.keyboard.right && this.x < this.world.level.level_end_x){
                this.x += this.speed;
                this.otherDirection = false;
            }

            if (this.world.keyboard.left && this.x > 0){
                this.x -= this.speed;
                this.otherDirection = true;
            }

            if (this.world.keyboard.up && !this.wasUpPressed && !this.isJumping && this.y >= this.groundY) {
                this.isJumping = true;
                this.speedY = this.jumpSpeed;
            }
            this.wasUpPressed = this.world.keyboard.up;

            if (this.isJumping) {
                this.y += this.speedY;
                this.speedY += this.gravity;
                if (this.y >= this.groundY) {
                    this.y = this.groundY;
                    this.isJumping = false;
                    this.speedY = 0;
                }
            }

            this.checkCollectables();
            this.checkEnemyCollisions();
            this.world.camera_x = -this.x + 100;
        },1000 / 60);

        this.imageInterval = setInterval(() => {
            if (this.world.isPaused) return;

            if (this.isDead) {
                let i = Math.min(this.currentDeadFrame, this.ImagesDead.length - 1);
                this.img = this.imageCache[this.ImagesDead[i]];
                if (this.currentDeadFrame < this.ImagesDead.length - 1) this.currentDeadFrame++;
                return;
            }

            if (this.isHurt()) {
                let i = this.currentImage % this.ImagesHurt.length;
                this.img = this.imageCache[this.ImagesHurt[i]];
                this.currentImage++;
                return;
            }

            if (this.isJumping) {
                let i = this.currentImage % this.ImagesJumping.length;
                this.img = this.imageCache[this.ImagesJumping[i]];
                this.currentImage++;
                return;
            }

            if (this.world.keyboard.right || this.world.keyboard.left) {
                let i = this.currentImage % this.ImagesWalking.length;
                let path = this.ImagesWalking[i];
                this.img = this.imageCache[path];
                this.currentImage++;
                return;
            }

            let i = this.currentImage % this.ImagesIdle.length;
            this.img = this.imageCache[this.ImagesIdle[i]];
            this.currentImage++;
        }, 50);

        this.throwInterval = setInterval(() => {
            if (this.world.isPaused) return;

            if (!this.isDead && this.world.keyboard.space && this.collectedBottles > 0 && !this.isThrowing) {
                this.throwBottle();
            }
        }, 1000 / 60);
    }

    stop() {
        clearInterval(this.mainInterval);
        clearInterval(this.imageInterval);
        clearInterval(this.throwInterval);
    }

    checkEnemyCollisions() {
        if (this.isDead || Date.now() - this.lastHit < 1000) return;

        const enemies = this.world.level.enemies;
        for (const enemy of enemies) {
            if (enemy instanceof Chicken && this.isColliding(enemy)) {
                if (this.isJumping) {
                    this.world.level.enemies = this.world.level.enemies.filter(e => e !== enemy);
                    if (this.world.sound) this.world.sound.playStomp();
                } else {
                    this.hit(20);
                }
                return;
            }

            if (enemy instanceof Endboss && !enemy.isDead && this.isColliding(enemy)) {
                this.hit(20);
                return;
            }
        }
    }

    hit(damage) {
        this.energy = Math.max(0, this.energy - damage);
        this.lastHit = Date.now();

        if (this.world.sound) this.world.sound.playHit();

        if (this.energy === 0) {
            this.isDead = true;
            this.currentDeadFrame = 0;
        }
    }

    isHurt() {
        return !this.isDead && Date.now() - this.lastHit < 500;
    }

    throwBottle() {
        this.isThrowing = true;
        this.collectedBottles--;

        const bottleX = this.otherDirection ? this.x - 20 : this.x + this.width - 20;
        const bottle = new ThrowableObject(bottleX, this.y + 100, this.otherDirection);
        bottle.world = this.world;
        this.world.throwableObjects.push(bottle);

        if (this.world.sound) this.world.sound.playThrow();

        setTimeout(() => this.isThrowing = false, 400);
    }

    checkCollectables() {
        // Coins
        this.world.level.coins = this.world.level.coins.filter(coin => {
            if (this.isColliding(coin)) {
                this.collectedCoins++;
                if (this.world.sound) this.world.sound.playCoin();
                return false; // Entferne die Coin
            }
            return true;
        });

        // Bottles
        this.world.level.bottles = this.world.level.bottles.filter(bottle => {
            if (this.isColliding(bottle)) {
                this.collectedBottles++;
                if (this.world.sound) this.world.sound.playBottlePickup();
                return false; // Entferne die Bottle
            }
            return true;
        });
    }
}