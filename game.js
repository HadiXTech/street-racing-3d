
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// ELEMENTS
const game = document.getElementById("game");

const startScreen = document.getElementById("startScreen");
const pauseMenu = document.getElementById("pauseMenu");
const gameOverScreen = document.getElementById("gameOverScreen");
const hud = document.getElementById("hud");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const playBtn = document.getElementById("playBtn");
const topRestartBtn = document.getElementById("topRestartBtn");
const resumeBtn = document.getElementById("resumeBtn");
const restartBtn = document.getElementById("restartBtn");
const pauseRestartBtn = document.getElementById("pauseRestartBtn");

const timeText = document.getElementById("time");
const distanceText = document.getElementById("distance");
const levelText = document.getElementById("level");
const speedText = document.getElementById("speed");

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b9dc);
scene.fog = new THREE.Fog(0x91b9dc, 45, 180);

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

camera.position.set(0, 7, 13);
camera.lookAt(0, 0, -25);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

game.prepend(renderer.domElement);

// LIGHTS
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-30, 60, 30);
sun.castShadow = true;
scene.add(sun);

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x426b3b })
);

ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.2, -150);
ground.receiveShadow = true;
scene.add(ground);

// ROAD
const road = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 400),
    new THREE.MeshStandardMaterial({
        color: 0x292d35,
        roughness: 1
    })
);

road.rotation.x = -Math.PI / 2;
road.position.set(0, 0, -150);
road.receiveShadow = true;
scene.add(road);

// ROAD EDGES
const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
});

for (const x of [-7.3, 7.3]) {
    const edge = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.12, 400),
        whiteMaterial
    );

    edge.position.set(x, 0.05, -150);
    scene.add(edge);
}

// ROAD LINES
const laneLines = [];

const LINE_SPACING = 12;
const LINE_COUNT = 32;
const LINE_LOOP_LENGTH = LINE_SPACING * LINE_COUNT;

for (const x of [-2.5, 2.5]) {
    for (let i = 0; i < LINE_COUNT; i++) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.04, 5),
            whiteMaterial
        );

        line.position.set(x, 0.04, -345 + i * LINE_SPACING);
        scene.add(line);
        laneLines.push(line);
    }
}

// BUILDINGS
const buildings = [];

function createBuilding(x, z) {
    const height = 12 + Math.random() * 22;
    const width = 7 + Math.random() * 5;
    const depth = 8 + Math.random() * 5;

    const building = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        new THREE.MeshStandardMaterial({
            color: Math.random() > 0.5 ? 0x596d82 : 0x687887
        })
    );

    body.position.y = height / 2;
    body.castShadow = true;
    building.add(body);

    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x8bd5f0,
        emissive: 0x24475a
    });

    for (let y = 3; y < height - 1; y += 4) {
        for (let wx = -width / 2 + 1.3; wx < width / 2 - 0.5; wx += 2.5) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 1.4, 0.08),
                windowMaterial
            );

            windowMesh.position.set(wx, y, depth / 2 + 0.05);
            building.add(windowMesh);
        }
    }

    building.position.set(x, 0, z);
    scene.add(building);
    buildings.push(building);
}

for (let z = -350; z < 30; z += 25) {
    createBuilding(-13 - Math.random() * 4, z);
    createBuilding(13 + Math.random() * 4, z - 8);
}

// CAR CREATION
function createCar(color, isTruck = false) {
    const car = new THREE.Group();

    const bodyLength = isTruck ? 7 : 4.2;
    const bodyWidth = isTruck ? 2.5 : 2;
    const bodyHeight = isTruck ? 1.2 : 0.9;

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(bodyWidth, bodyHeight, bodyLength),
        new THREE.MeshStandardMaterial({ color })
    );

    body.position.y = 0.75;
    body.castShadow = true;
    car.add(body);

    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(
            isTruck ? 2.2 : 1.65,
            isTruck ? 0.8 : 0.75,
            isTruck ? 2 : 1.9
        ),
        new THREE.MeshStandardMaterial({ color: 0x152536 })
    );

    cabin.position.set(0, isTruck ? 1.65 : 1.45, isTruck ? 0.8 : -0.1);
    car.add(cabin);

    const wheelMaterial = new THREE.MeshStandardMaterial({
        color: 0x090909
    });

    const wheelGeometry = new THREE.CylinderGeometry(0.38, 0.38, 0.25, 12);

    for (const x of [-bodyWidth / 2, bodyWidth / 2]) {
        for (const z of [-bodyLength / 3, bodyLength / 3]) {
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(x, 0.4, z);
            car.add(wheel);
        }
    }

    return car;
}

// PLAYER
const player = createCar(0xc90016);
player.position.set(0, 0, 5);
scene.add(player);

// TRAFFIC
const LANES = [-5, 0, 5];
let traffic = [];

function createTrafficVehicle(lane, z, isTruck = false) {
    const colors = [
        0xffa500,
        0x1685d1,
        0xdddddd,
        0x252525,
        0x20a060,
        0xb52c2c
    ];

    const color = colors[Math.floor(Math.random() * colors.length)];
    const vehicle = createCar(color, isTruck);

    vehicle.position.set(lane, 0, z);
    scene.add(vehicle);

    traffic.push({
        mesh: vehicle,
        isTruck
    });
}

function createInitialTraffic() {
    traffic.forEach(item => scene.remove(item.mesh));
    traffic = [];

    for (let i = 0; i < 8; i++) {
        const lane = LANES[Math.floor(Math.random() * LANES.length)];
        const z = -45 - i * 22 - Math.random() * 10;
        const isTruck = Math.random() < 0.2;

        createTrafficVehicle(lane, z, isTruck);
    }
}

// GAME VARIABLES
let playing = false;
let paused = false;

let timeLeft = 60;
let distance = 0;
let speed = 44;
let level = 1;

let lastTrafficLevel = 1;
let lastDifficultyLevel = 1;

let lastTime = 0;
let animationId = null;

const keys = {
    w: false,
    s: false,
    a: false,
    d: false
};

// MUSIC
let audioContext = null;
let musicInterval = null;
let musicStarted = false;

function startMusic() {
    if (musicStarted) return;

    try {
        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();

        musicStarted = true;

        const notes = [110, 130.81, 146.83, 164.81, 146.83, 130.81];
        let noteIndex = 0;

        musicInterval = setInterval(() => {
            if (!playing || paused || !audioContext) return;

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sawtooth";
            oscillator.frequency.value = notes[noteIndex % notes.length];

            gain.gain.setValueAtTime(0.035, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(
                0.001,
                audioContext.currentTime + 0.22
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.23);

            noteIndex++;
        }, 240);

    } catch (error) {
        console.log("Audio could not start:", error);
    }
}

// HUD
function updateHUD() {
    timeText.textContent = Math.max(0, Math.ceil(timeLeft));
    distanceText.textContent = Math.floor(distance);
    levelText.textContent = level;
    speedText.textContent = Math.round(speed);
}

// RESET
function resetKeys() {
    keys.w = false;
    keys.s = false;
    keys.a = false;
    keys.d = false;
}

function resetGame() {
    timeLeft = 60;
    distance = 0;
    speed = 44;
    level = 1;

    lastTrafficLevel = 1;
    lastDifficultyLevel = 1;

    player.position.set(0, 0, 5);
    resetKeys();

    createInitialTraffic();
    updateHUD();
}

// START
function startGame() {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }

    resetGame();

    playing = true;
    paused = false;

    startScreen.classList.add("hidden");
    pauseMenu.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    hud.classList.remove("hidden");

    startMusic();

    lastTime = 0;
    animationId = requestAnimationFrame(gameLoop);
}

// PAUSE
function pauseGame() {
    if (!playing || paused) return;

    paused = true;
    resetKeys();

    pauseMenu.classList.remove("hidden");
}

// PLAY / RESUME
function resumeGame() {
    if (!playing || !paused) return;

    paused = false;
    pauseMenu.classList.add("hidden");

    lastTime = 0;
}

// RESTART
function restartGame() {
    startGame();
}

// GAME OVER
function endGame(message) {
    playing = false;
    paused = false;

    resetKeys();

    hud.classList.add("hidden");
    pauseMenu.classList.add("hidden");
    gameOverScreen.classList.remove("hidden");

    document.getElementById("gameOverMessage").textContent = message;
}

// DIFFICULTY
function updateDifficulty() {
    const newLevel = Math.floor(distance / 500) + 1;

    if (newLevel > lastDifficultyLevel) {
        lastDifficultyLevel = newLevel;
        level = newLevel;
        speed += 5;
    }
}

// TRAFFIC INCREASE
function increaseTraffic() {
    const newTrafficLevel = Math.floor(distance / 200) + 1;

    if (newTrafficLevel > lastTrafficLevel) {
        lastTrafficLevel = newTrafficLevel;

        if (traffic.length < 30) {
            const lane = LANES[Math.floor(Math.random() * LANES.length)];
            const truckChance = Math.min(0.2 + level * 0.04, 0.7);
            const isTruck = Math.random() < truckChance;

            createTrafficVehicle(
                lane,
                -220 - Math.random() * 100,
                isTruck
            );
        }
    }
}

// COLLISION
function checkCollision() {
    for (const item of traffic) {
        const car = item.mesh;

        const distanceX = Math.abs(player.position.x - car.position.x);
        const distanceZ = Math.abs(player.position.z - car.position.z);

        if (distanceX < 2.1 && distanceZ < 4) {
            endGame("You crashed! Try again.");
            return true;
        }
    }

    return false;
}

// MAIN GAME LOOP
function gameLoop(currentTime) {
    animationId = requestAnimationFrame(gameLoop);

    if (!playing || paused) {
        renderer.render(scene, camera);
        return;
    }

    if (!lastTime) lastTime = currentTime;

    const delta = Math.min((currentTime - lastTime) / 1000, 0.05);
    lastTime = currentTime;

    timeLeft -= delta;

    if (timeLeft <= 0) {
        timeLeft = 0;
        updateHUD();
        endGame("Time is up! Race finished.");
        return;
    }

    // SPEED
    if (keys.w) speed += 35 * delta;
    if (keys.s) speed -= 45 * delta;

    speed = THREE.MathUtils.clamp(speed, 15, 100);

    // DISTANCE
    distance += speed * delta * 0.35;

    updateDifficulty();
    increaseTraffic();

    const worldSpeed = speed * delta * 0.8;

    // ROAD LINES
    laneLines.forEach(line => {
        line.position.z += worldSpeed;

        if (line.position.z > 15) {
            line.position.z -= LINE_LOOP_LENGTH;
        }
    });

    // BUILDINGS
    buildings.forEach(building => {
        building.position.z += worldSpeed;

        if (building.position.z > 30) {
            building.position.z -= 380;
        }
    });

    // PLAYER MOVEMENT
    if (keys.a) player.position.x -= 9 * delta;
    if (keys.d) player.position.x += 9 * delta;

    player.position.x = THREE.MathUtils.clamp(
        player.position.x,
        -5.5,
        5.5
    );

    // TRAFFIC MOVEMENT
    traffic.forEach(item => {
        const trafficSpeed = item.isTruck ? 0.55 : 0.7;

        item.mesh.position.z += worldSpeed * trafficSpeed;

        if (item.mesh.position.z > 18) {
            item.mesh.position.z = -230 - Math.random() * 80;

            item.mesh.position.x =
                LANES[Math.floor(Math.random() * LANES.length)];
        }
    });

    if (checkCollision()) return;

    updateHUD();
    renderer.render(scene, camera);
}

// KEYBOARD
window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
    ) {
        event.preventDefault();
    }

    if (key === "w" || key === "arrowup") keys.w = true;
    if (key === "s" || key === "arrowdown") keys.s = true;
    if (key === "a" || key === "arrowleft") keys.a = true;
    if (key === "d" || key === "arrowright") keys.d = true;

    if (key === "escape") {
        if (paused) {
            resumeGame();
        } else {
            pauseGame();
        }
    }
});

window.addEventListener("keyup", event => {
    const key = event.key.toLowerCase();

    if (key === "w" || key === "arrowup") keys.w = false;
    if (key === "s" || key === "arrowdown") keys.s = false;
    if (key === "a" || key === "arrowleft") keys.a = false;
    if (key === "d" || key === "arrowright") keys.d = false;
});

window.addEventListener("blur", resetKeys);

// BUTTON EVENTS
startBtn.addEventListener("click", startGame);

pauseBtn.addEventListener("click", pauseGame);
playBtn.addEventListener("click", resumeGame);
topRestartBtn.addEventListener("click", restartGame);

resumeBtn.addEventListener("click", resumeGame);
restartBtn.addEventListener("click", restartGame);
pauseRestartBtn.addEventListener("click", restartGame);

// RESIZE
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// INITIAL RENDER
renderer.render(scene, camera);

