function createLevel1() {
    const earlyChicken1 = new Chicken();
    earlyChicken1.x = 500 + Math.random() * 300;

    const earlyChicken2 = new Chicken();
    earlyChicken2.x = 1100 + Math.random() * 300;

    return new Level(
        [
            earlyChicken1,
            earlyChicken2,
            new Endboss(),
        ],
        [
            new Cloud(),
            new Cloud(),
        ],
        [
            new BackgroundObject('img/5_background/layers/air.png', -999),
            new BackgroundObject('img/5_background/layers/3_third_layer/2.png', -999),
            new BackgroundObject('img/5_background/layers/2_second_layer/2.png', -999),
            new BackgroundObject('img/5_background/layers/1_first_layer/2.png', -999),

            new BackgroundObject('img/5_background/layers/air.png', 0),
            new BackgroundObject('img/5_background/layers/3_third_layer/1.png', 0),
            new BackgroundObject('img/5_background/layers/2_second_layer/1.png', 0),
            new BackgroundObject('img/5_background/layers/1_first_layer/1.png', 0),
            new BackgroundObject('img/5_background/layers/air.png', 999),
            new BackgroundObject('img/5_background/layers/3_third_layer/2.png', 999),
            new BackgroundObject('img/5_background/layers/2_second_layer/2.png', 999),
            new BackgroundObject('img/5_background/layers/1_first_layer/2.png', 999),

            new BackgroundObject('img/5_background/layers/air.png', 999*2),
            new BackgroundObject('img/5_background/layers/3_third_layer/1.png', 999*2),
            new BackgroundObject('img/5_background/layers/2_second_layer/1.png', 999*2),
            new BackgroundObject('img/5_background/layers/1_first_layer/1.png', 999*2),
            new BackgroundObject('img/5_background/layers/air.png', 999*3),
            new BackgroundObject('img/5_background/layers/3_third_layer/2.png', 999*3),
            new BackgroundObject('img/5_background/layers/2_second_layer/2.png', 999*3),
            new BackgroundObject('img/5_background/layers/1_first_layer/2.png', 999*3),
        ],
        [
            new Coin(),
            new Coin(),
            new Coin(),
        ],
        [
            new Bottle(),
            new Bottle(),
            new Bottle(),
        ],
    );
}
