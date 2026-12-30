let canvas;
let world;
let keyboard = new Keyboard();
let sound;

function init() {
    canvas = document.getElementById('canvas');

    document.getElementById('start-button').addEventListener('click', startGame);
    document.getElementById('restart-button').addEventListener('click', startGame);
    document.getElementById('pause-button').addEventListener('click', pauseGame);
    document.getElementById('resume-button').addEventListener('click', resumeGame);
    document.getElementById('mute-button').addEventListener('click', toggleMute);
    document.querySelectorAll('[data-taste]').forEach(bindTouchButton);
}

/**
 * Verbindet eine Touch-Taste mit demselben Keyboard-Objekt wie die Tastatur.
 * Der Finger wird festgehalten, damit die Taste auch losgelassen wird, wenn er daneben landet.
 */
function bindTouchButton(button) {
    const key = button.dataset.taste;
    const press = (pressed) => () => { keyboard[key] = pressed; };
    button.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        keyboard[key] = true;
    });
    button.addEventListener('pointerup', press(false));
    button.addEventListener('pointercancel', press(false));
    button.addEventListener('contextmenu', (e) => e.preventDefault());
}

function startGame() {
    document.getElementById('start-overlay').style.display = 'none';
    document.getElementById('game-container').classList.add('laeuft');
    document.getElementById('restart-overlay').style.display = 'none';
    document.getElementById('pause-overlay').style.display = 'none';
    document.getElementById('pause-button').style.display = 'flex';
    document.getElementById('mute-button').style.display = 'flex';

    if (!sound) sound = new SoundManager();
    sound.resume();
    sound.startMusic();

    if (world) world.destroy();
    keyboard = new Keyboard();
    world = new World(canvas, keyboard, showRestartButton, sound);

}

function showRestartButton() {
    document.getElementById('pause-button').style.display = 'none';
    document.getElementById('mute-button').style.display = 'none';
    document.getElementById('restart-overlay').style.display = 'flex';
}

function pauseGame() {
    if (!world || world.gameEnded) return;
    world.isPaused = true;
    if (sound) sound.setPaused(true);
    document.getElementById('pause-overlay').style.display = 'flex';
    document.getElementById('pause-button').style.display = 'none';
}

function resumeGame() {
    if (!world) return;
    world.isPaused = false;
    if (sound) sound.setPaused(false);
    document.getElementById('pause-overlay').style.display = 'none';
    document.getElementById('pause-button').style.display = 'flex';
}

function toggleMute() {
    if (!sound) return;
    const muted = sound.toggleMute();
    document.getElementById('mute-button').textContent = muted ? '🔇' : '🔊';
}

window.addEventListener("keydown", (e) => {
    if (world && !world.gameEnded && [32, 37, 38, 39, 40].includes(e.keyCode)) e.preventDefault();
    if(e.keyCode == 39){
        keyboard.right = true;
    }
    if(e.keyCode == 37){
        keyboard.left = true;
    }
    if(e.keyCode == 38){
        keyboard.up = true;
    }
    if(e.keyCode == 40){
        keyboard.down = true;
    }
    if(e.keyCode == 32){
        keyboard.space = true;
    }
});

window.addEventListener("keyup", (e) => {
    if(e.keyCode == 39){
        keyboard.right = false;
    }
    if(e.keyCode == 37){
        keyboard.left = false;
    }
    if(e.keyCode == 38){
        keyboard.up = false;
    }
    if(e.keyCode == 40){
        keyboard.down = false;
    }
    if(e.keyCode == 32){
        keyboard.space = false;
    }
});