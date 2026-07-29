class ThrowableObject extends MovableObject {

    width = 60;
    height = 60;
    speedX = 10;
    speedY = -15;
    gravity = 1;
    currentImage = 0;

    ImagesRotation = [
        'img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png',
        'img/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png',
        'img/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png',
        'img/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png',
    ];

    constructor(x, y, throwLeft = false) {
        super().loadImage(this.ImagesRotation[0]);
        this.loadImages(this.ImagesRotation);
        this.x = x;
        this.y = y;
        this.throwLeft = throwLeft;
        this.otherDirection = throwLeft;
        this.animate();
        this.throw();
    }

    throw() {
        this.moveInterval = setInterval(() => {
            if (this.world && this.world.isPaused) return;
            this.x += this.throwLeft ? -this.speedX : this.speedX;
            this.y += this.speedY;
            this.speedY += this.gravity;
        }, 1000 / 60);
    }

    animate() {
        this.rotationInterval = setInterval(() => {
            if (this.world && this.world.isPaused) return;
            let i = this.currentImage % this.ImagesRotation.length;
            this.img = this.imageCache[this.ImagesRotation[i]];
            this.currentImage++;
        }, 100);
    }

    stop() {
        clearInterval(this.moveInterval);
        clearInterval(this.rotationInterval);
    }
}
