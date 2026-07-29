class World{

    character = new Character();
    level;
    canvas;
    ctx;
    keyboard;
    camera_x = 0;

    throwableObjects = [];
    gameEnded = false;
    onGameEnd = null;
    isPaused = false;
    sound = null;

    constructor(canvas, keyboard, onGameEnd, sound) {
        this.ctx = canvas.getContext('2d');
        this.canvas = canvas;
        this.keyboard = keyboard;
        this.onGameEnd = onGameEnd || null;
        this.sound = sound || null;
        this.level = createLevel1();

        this.coinIcon = new Image();
        this.coinIcon.src = 'img/8_coin/coin_1.png';

        this.bottleIcon = new Image();
        this.bottleIcon.src = 'img/6_salsa_bottle/1_salsa_bottle_on_ground.png';

        this.bossIcon = new Image();
        this.bossIcon.src = 'img/7_statusbars/3_icons/icon_health_endboss.png';

        this.healthIcon = new Image();
        this.healthIcon.src = 'img/7_statusbars/3_icons/icon_health.png';

        this.winImage = new Image();
        this.winImage.src = 'img/You won, you lost/You Won A.png';

        this.gameOverImage = new Image();
        this.gameOverImage.src = 'img/9_intro_outro_screens/game_over/game over.png';

        this.endboss = this.level.enemies.find(enemy => enemy instanceof Endboss);

        this.setWorld();

        this.chickenSpawnInterval = this.spawnChickens();
        this.coinWaveInterval = this.spawnCoinsInWaves();
        this.bottleWaveInterval = this.spawnBottlesInWaves();
        this.throwableCheckInterval = this.checkThrowableCollisions();
        this.draw();
    }

    destroy() {
        cancelAnimationFrame(this.animationFrameId);
        clearInterval(this.chickenSpawnInterval);
        clearInterval(this.coinWaveInterval);
        clearInterval(this.bottleWaveInterval);
        clearInterval(this.throwableCheckInterval);

        this.character.stop();
        this.level.enemies.forEach(enemy => enemy.stop());
        this.level.clouds.forEach(cloud => cloud.stop());
        this.throwableObjects.forEach(bottle => bottle.stop());
    }

    checkThrowableCollisions() {
        return setInterval(() => {
            if (this.isPaused) return;

            this.throwableObjects = this.throwableObjects.filter(bottle => {
                if (this.endboss && !this.endboss.isDead && bottle.isColliding(this.endboss)) {
                    this.endboss.hit(20);
                    bottle.stop();
                    return false;
                }

                let hitChicken = false;
                this.level.enemies = this.level.enemies.filter(enemy => {
                    if (enemy instanceof Chicken && bottle.isColliding(enemy)) {
                        hitChicken = true;
                        return false;
                    }
                    return true;
                });
                if (hitChicken) {
                    bottle.stop();
                    return false;
                }

                if (bottle.y > this.canvas.height) {
                    bottle.stop();
                    return false;
                }

                return true;
            });
        }, 1000 / 30);
    }
    

    setWorld(){
        this.character.world = this;
        this.level.enemies.forEach(enemy => enemy.world = this);
        this.level.clouds.forEach(cloud => cloud.world = this);
    }

    draw(){
        this.ctx.clearRect(0,0, this.canvas.width, this.canvas.height);

        this.ctx.translate(this.camera_x, 0);

        this.addObjectsToMap(this.level.backgroundObjects);
        this.addToMap(this.character);
        this.addObjectsToMap(this.level.clouds);
        this.addObjectsToMap(this.level.enemies);
        this.addObjectsToMap(this.level.coins);
        this.addObjectsToMap(this.level.bottles);
        this.addObjectsToMap(this.throwableObjects);

        this.ctx.translate(-this.camera_x, 0);

        this.animationFrameId = requestAnimationFrame(() => this.draw());

        this.drawHUD();
    }

    drawHUD() {
        this.ctx.save();
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    
        if (this.coinIcon.complete) {
            this.drawProgressBarWithIcon(this.coinIcon, 20, 20, this.character.collectedCoins, 9, 'gold');
        }
    
        if (this.bottleIcon.complete) {
            this.drawProgressBarWithIcon(this.bottleIcon, 20, 60, this.character.collectedBottles, 9, 'deepskyblue');
        }

        if (this.healthIcon.complete) {
            this.drawProgressBarWithIcon(this.healthIcon, 20, 100, this.character.energy, 100, 'yellowgreen');
        }

        if (this.endboss && this.bossIcon.complete) {
            this.drawProgressBarWithIcon(this.bossIcon, this.canvas.width - 220, 20, this.endboss.energy, 100, 'orangered');
        }

        if (this.endboss && this.endboss.isDead && this.winImage.complete) {
            const w = 400, h = 300;
            this.ctx.drawImage(this.winImage, (this.canvas.width - w) / 2, (this.canvas.height - h) / 2, w, h);
        }

        if (this.character.isDead && this.gameOverImage.complete) {
            const w = 400, h = 300;
            this.ctx.drawImage(this.gameOverImage, (this.canvas.width - w) / 2, (this.canvas.height - h) / 2, w, h);
        }

        this.ctx.restore();

        if (!this.gameEnded && (this.character.isDead || (this.endboss && this.endboss.isDead))) {
            this.gameEnded = true;

            if (this.sound) {
                this.sound.stopMusic();
                if (this.character.isDead) {
                    this.sound.playGameOver();
                } else {
                    this.sound.playWin();
                }
            }

            if (this.onGameEnd) this.onGameEnd();
        }
    }
     

    addObjectsToMap(objects){
        objects.forEach(o => {
            this.addToMap(o);
        })
    }

    addToMap(mo){
        if (mo.otherDirection) {
            this.ctx.save();
            this.ctx.translate(mo.x + mo.width, 0); 
            this.ctx.scale(-1, 1);
            this.ctx.drawImage(mo.img, 0, mo.y, mo.width, mo.height); 
            this.ctx.restore();
        } else {
            this.ctx.drawImage(mo.img, mo.x, mo.y, mo.width, mo.height);
        }
    }

    isPositionFarEnough(newX, existingObjects, minDistance = 100) {
        return !existingObjects.some(obj => Math.abs(obj.x - newX) < minDistance);
    }
    
    spawnChickens(totalChickens = 6, interval = 2500) {
        let spawned = 0;
        const id = setInterval(() => {
            if (this.isPaused) return;

            if (spawned >= totalChickens) {
                clearInterval(id);
                return;
            }

            let newX = 500 + Math.random() * 2400;
            let attempts = 0;

            while (
                !this.isPositionFarEnough(newX, this.level.enemies, 200) &&
                attempts < 10
            ) {
                newX = 500 + Math.random() * 2400;
                attempts++;
            }

            const chicken = new Chicken();
            chicken.x = newX;
            chicken.world = this;
            this.level.enemies.push(chicken);

            spawned++;
        }, interval);
        return id;
    }

    spawnCoinsInWaves(coinsPerWave = 3, waveInterval = 2500, maxWaves = 2) {
        let wavesSpawned = 0;
        const interval = setInterval(() => {
            if (this.isPaused) return;

            if (wavesSpawned >= maxWaves) {
                clearInterval(interval);
                return;
            }
    
            for (let i = 0; i < coinsPerWave; i++) {
                const delay = Math.random() * 2000;
    
                setTimeout(() => {
                    let newX = 1500 + Math.random() * 1000;
                    let attempts = 0;
    
                    while (
                        !this.isPositionFarEnough(newX, this.level.coins, 120) &&
                        attempts < 10
                    ) {
                        newX = 1500 + Math.random() * 1000;
                        attempts++;
                    }
    
                    const coin = new Coin();
                    coin.x = newX;
                    this.level.coins.push(coin);
                }, delay);
            }
    
            wavesSpawned++;
        }, waveInterval);
        return interval;
    }

    spawnBottlesInWaves(bottlesPerWave = 3, waveInterval = 2500, maxWaves = 2) {
        let wavesSpawned = 0;
        const interval = setInterval(() => {
            if (this.isPaused) return;

            if (wavesSpawned >= maxWaves) {
                clearInterval(interval);
                return;
            }
    
            for (let i = 0; i < bottlesPerWave; i++) {
                const delay = Math.random() * 2000;
    
                setTimeout(() => {
                    let newX = 1500 + Math.random() * 1000;
                    let attempts = 0;
    
                    while (
                        !this.isPositionFarEnough(newX, this.level.bottles, 120) &&
                        attempts < 10
                    ) {
                        newX = 1500 + Math.random() * 1000;
                        attempts++;
                    }
    
                    const bottle = new Bottle();
                    bottle.x = newX;
                    this.level.bottles.push(bottle);
                }, delay);
            }
    
            wavesSpawned++;
        }, waveInterval);
        return interval;
    }

    drawProgressBarWithIcon(image, x, y, value, max, color) {
        const barX = x + 50;
        const barY = y;
        const barWidth = 150;
        const barHeight = 20;
        const radius = 8;
        const filled = (value / max) * barWidth;
    
        // Icon (z. B. Coin oder Bottle)
        this.ctx.drawImage(image, x, y - 15, 50, 50);
    
        // Hintergrund
        this.ctx.beginPath();
        this.ctx.fillStyle = 'lightcyan';
        this.roundedRect(barX, barY, barWidth, barHeight, radius);
        this.ctx.fill();
    
        // Füllung
        this.ctx.beginPath();
        this.ctx.fillStyle = color;
        this.roundedRect(barX, barY, filled, barHeight, radius);
        this.ctx.fill();
    
        // Rahmen
        this.ctx.beginPath();
        this.ctx.strokeStyle = 'white';
        this.roundedRect(barX, barY, barWidth, barHeight, radius);
        this.ctx.stroke();
    }
    
    roundedRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }
    
    
}    