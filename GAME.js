// --- CORE GAME STATE & CONSTANTS ---
const GAME_WIDTH = 800;
const GAME_HEIGHT = 450;
const PLAYER_WIDTH = 15;
const PLAYER_HEIGHT = 30;

let gameState = {
    tapCount: 0,
    currentLevel: 1,
    unlockedLevels: 1, 
    player: { x: 50, y: 0, dx: 0, dy: 0, width: PLAYER_WIDTH, height: PLAYER_HEIGHT, onGround: false },
    gravity: 0.7,
    jumpPower: -13,
    moveSpeed: 6,
    isDead: false,
    keys: {}
};

// --- DOM ELEMENTS ---
const introScreen = document.getElementById('intro-screen');
const glowingDoor = document.getElementById('glowing-door');
const levelSelect = document.getElementById('level-select');
const levelGrid = document.getElementById('level-grid');
const gameScreen = document.getElementById('game-screen');
const gameCanvas = document.getElementById('game-canvas');
const playerElement = document.getElementById('player');
const textOverlay = document.getElementById('text-overlay');
const backToLevelsButton = document.getElementById('back-to-levels');


// --- INPUT HANDLERS ---
document.addEventListener('keydown', (e) => {
    gameState.keys[e.code] = true;
    if (e.code === 'KeyR') restartLevel();
});
document.addEventListener('keyup', (e) => {
    gameState.keys[e.code] = false;
});


// --- LEVEL DEFINITIONS (10 LEVELS) ---

// Blocks are defined as: [x, y_bottom, width, height, isTrap (0 or 1)]
// Spawn is defined as: [x, y_bottom] (The point where the player's feet rest)
// Exit is defined as: [x, y_bottom, width, height]
const levels = {
    // --- LEVEL 1: Introduction to the basics ---
    1: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], // Floor
            [300, 100, 200, 20, 0], // Middle platform
        ],
        exit: [730, 50, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="block" style="width: 200px; height: 20px; bottom: 100px; left: 300px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; right: 50px; bottom: 50px;"></div>
        `
    },
    // --- LEVEL 2: Introduction to Spikes and precise jumps ---
    2: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 100, 50, 0], // Start platform
            [100, 50, 60, 20, 1], // Spikes (Trap)
            [300, 0, 200, 50, 0], // Middle platform
            [500, 50, 60, 20, 1], // Spikes (Trap)
            [700, 0, 100, 50, 0], // End platform
        ],
        exit: [730, 50, 20, 40],
        levelMap: `
            <div class="block" style="width: 100px; height: 50px; bottom: 0; left: 0;"></div>
            <div class="trap block" style="width: 60px; height: 20px; bottom: 50px; left: 100px;"></div>
            <div class="block" style="width: 200px; height: 50px; bottom: 0; left: 300px;"></div>
            <div class="trap block" style="width: 60px; height: 20px; bottom: 50px; left: 500px;"></div>
            <div class="block" style="width: 100px; height: 50px; bottom: 0; left: 700px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; right: 50px; bottom: 50px;"></div>
        `
    },
    // --- LEVEL 3: Vertical Challenge and ceiling traps ---
    3: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], 
            [200, 100, 100, 20, 0],
            [400, 180, 100, 20, 0],
            [600, 260, 100, 20, 0],
            [100, 340, 600, 20, 1], // Long ceiling trap
        ],
        exit: [630, 280, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="block" style="width: 100px; height: 20px; bottom: 100px; left: 200px;"></div>
            <div class="block" style="width: 100px; height: 20px; bottom: 180px; left: 400px;"></div>
            <div class="block" style="width: 100px; height: 20px; bottom: 260px; left: 600px;"></div>
            <div class="trap block" style="width: 600px; height: 20px; top: 0px; left: 100px; clip-path: polygon(0% 0%, 10% 100%, 20% 0%, 30% 100%, 40% 0%, 50% 100%, 60% 0%, 70% 100%, 80% 0%, 90% 100%, 100% 0%);"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; bottom: 280px; left: 630px;"></div>
        `
    },
    // --- LEVEL 4: The Invisible "Loophole" (Hidden Block) ---
    4: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], 
            [150, 50, 50, 20, 1], // Initial Trap
            [250, 50, 50, 20, 0], // Safe Platform
            [400, 50, 200, 20, 1], // Long Trap
            [500, 150, 50, 20, 0], // High Platform
            [650, 50, 50, 20, 0], // Final Jump
            [700, 20, 20, 20, 0], // The Invisible block (The loophole to skip)
        ],
        exit: [730, 50, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="trap block" style="width: 50px; height: 20px; bottom: 50px; left: 150px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 50px; left: 250px;"></div>
            <div class="trap block" style="width: 200px; height: 20px; bottom: 50px; left: 400px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 150px; left: 500px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 50px; left: 650px;"></div>
            <div class="trick-block block" style="width: 20px; height: 20px; bottom: 20px; left: 700px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; right: 50px; bottom: 50px;"></div>
        `
    },
    // --- LEVEL 5: Pit of despair (Large jump and high spike density) ---
    5: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 100, 50, 0], 
            [100, 50, 500, 20, 1], // Trap line
            [700, 0, 100, 50, 0], // End platform
            [700, 50, 100, 300, 0], // Wall to prevent early jump
        ],
        exit: [730, 50, 20, 40],
        levelMap: `
            <div class="block" style="width: 100px; height: 50px; bottom: 0; left: 0;"></div>
            <div class="trap block" style="width: 500px; height: 20px; bottom: 50px; left: 100px;"></div>
            <div class="block" style="width: 100px; height: 50px; bottom: 0; left: 700px;"></div>
            <div class="block" style="width: 100px; height: 300px; bottom: 50px; left: 700px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; right: 50px; bottom: 50px;"></div>
        `
    },
    // --- LEVEL 6: Staircase of lies (Most are spikes) ---
    6: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], 
            [100, 50, 50, 20, 1],
            [150, 100, 50, 20, 1],
            [200, 150, 50, 20, 0], // The one safe step
            [250, 200, 50, 20, 1],
            [300, 250, 50, 20, 1],
            [350, 300, 50, 20, 0], // Final Safe step
        ],
        exit: [360, 320, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="trap block" style="width: 50px; height: 20px; bottom: 50px; left: 100px;"></div>
            <div class="trap block" style="width: 50px; height: 20px; bottom: 100px; left: 150px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 150px; left: 200px;"></div>
            <div class="trap block" style="width: 50px; height: 20px; bottom: 200px; left: 250px;"></div>
            <div class="trap block" style="width: 50px; height: 20px; bottom: 250px; left: 300px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 300px; left: 350px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; bottom: 320px; left: 360px;"></div>
        `
    },
    // --- LEVEL 7: The Teleport Jump (Hidden block above the jump point) ---
    7: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], 
            [150, 50, 400, 20, 0],
            [150, 150, 10, 300, 0], // Wall
            [550, 50, 10, 300, 0], // Wall
            [300, 250, 200, 20, 1], // Ceiling Trap (invisible from below)
            [240, 400, 320, 10, 0], // Upper path
            [200, 200, 20, 20, 0], // Hidden Jump Platform
        ],
        exit: [540, 410, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="block" style="width: 400px; height: 20px; bottom: 50px; left: 150px;"></div>
            <div class="block" style="width: 10px; height: 300px; bottom: 50px; left: 150px;"></div>
            <div class="block" style="width: 10px; height: 300px; bottom: 50px; left: 550px;"></div>
            <div class="trap block" style="width: 200px; height: 20px; bottom: 250px; left: 300px;"></div>
            <div class="block" style="width: 320px; height: 10px; bottom: 400px; left: 240px;"></div>
            <div class="trick-block block" style="width: 20px; height: 20px; bottom: 200px; left: 240px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; bottom: 410px; left: 540px;"></div>
        `
    },
    // --- LEVEL 8: Precision Wall Climb (Tight vertical spaces) ---
    8: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0],
            [100, 50, 10, 300, 0], 
            [690, 50, 10, 300, 0],
            [100, 350, 600, 10, 0], // Top Platform
            [200, 50, 50, 20, 0],
            [250, 150, 50, 20, 0],
            [300, 250, 50, 20, 0],
            [350, 50, 50, 20, 1], // Trap jump back to start
        ],
        exit: [375, 360, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="block" style="width: 10px; height: 300px; bottom: 50px; left: 100px;"></div>
            <div class="block" style="width: 10px; height: 300px; bottom: 50px; left: 690px;"></div>
            <div class="block" style="width: 600px; height: 10px; bottom: 350px; left: 100px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 50px; left: 200px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 150px; left: 250px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 250px; left: 300px;"></div>
            <div class="trap block" style="width: 50px; height: 20px; bottom: 50px; left: 350px;"></div>
            <div class="exit-door block" style="width: 20px; height: 40px; bottom: 360px; left: 375px;"></div>
        `
    },
    // --- LEVEL 9: The Double Bluff (Two invisible platforms, only one is safe) ---
    9: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], 
            [150, 50, 50, 20, 0],
            [400, 50, 50, 20, 0],
            [225, 150, 50, 20, 0], 
            [475, 150, 50, 20, 0], 
            [350, 250, 100, 20, 0], 
            [280, 250, 10, 100, 0], // Wall
            [510, 250, 10, 100, 0], // Wall
            [350, 350, 100, 10, 0], // Top platform
            [200, 300, 10, 10, 1], // Hidden Trap 1 (Left)
            [590, 300, 10, 10, 0], // Hidden Platform 2 (Right)
        ],
        exit: [570, 310, 20, 40],
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 50px; left: 150px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 50px; left: 400px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 150px; left: 225px;"></div>
            <div class="block" style="width: 50px; height: 20px; bottom: 150px; left: 475px;"></div>
            <div class="block" style="width: 100px; height: 20px; bottom: 250px; left: 350px;"></div>
            <div class="block" style="width: 10px; height: 100px; bottom: 250px; left: 280px;"></div>
            <div class="block" style="width: 10px; height: 100px; bottom: 250px; left: 510px;"></div>
            <div class="block" style="width: 100px; height: 10px; bottom: 350px; left: 350px;"></div>
            
            <div class="trick-block block" style="width: 10px; height: 10px; bottom: 300px; left: 200px; background-color: red; opacity: 0.1;"></div>
            <div class="trick-block block" style="width: 10px; height: 10px; bottom: 300px; left: 590px;"></div>

            <div class="exit-door block" style="width: 20px; height: 40px; bottom: 310px; left: 570px;"></div>
        `
    },
    // --- LEVEL 10: The True Pain (Max difficulty, all tricks combined) ---
    10: {
        spawn: [50, 50],
        blocks: [
            [0, 0, 800, 50, 0], 
            [150, 100, 500, 20, 1], // Long Trap floor 1
            [50, 200, 700, 20, 0], // Floor 2
            [250, 220, 10, 100, 1], // Wall Trap 1
            [540, 220, 10, 100, 1], // Wall Trap 2
            [300, 320, 200, 20, 0], // Final Platform
            [200, 340, 50, 20, 1], // Hidden Jump Trap
            [550, 340, 50, 20, 0], // Hidden Jump Platform (The real path)
        ],
        exit: [400, 340, 20, 40], // Exit is in the center, directly above the final platform
        levelMap: `
            <div class="block" style="width: 100%; height: 50px; bottom: 0; left: 0;"></div>
            <div class="trap block" style="width: 500px; height: 20px; bottom: 100px; left: 150px;"></div>
            <div class="block" style="width: 700px; height: 20px; bottom: 200px; left: 50px;"></div>
            
            <div class="trap block" style="width: 10px; height: 100px; bottom: 220px; left: 250px;"></div>
            <div class="trap block" style="width: 10px; height: 100px; bottom: 220px; left: 540px;"></div>

            <div class="block" style="width: 200px; height: 20px; bottom: 320px; left: 300px;"></div>
            
            <div class="trick-block block" style="width: 50px; height: 20px; bottom: 340px; left: 200px; background-color: red; opacity: 0.1;"></div>
            <div class="trick-block block" style="width: 50px; height: 20px; bottom: 340px; left: 550px;"></div>

            <div class="exit-door block" style="width: 20px; height: 40px; bottom: 340px; left: 400px;"></div>
        `
    }
};


// --- INITIALIZATION & FLOW ---

/**
 * Handles the Intro Screen Door Tap
 */
function initIntro() {
    gameState.player.y = GAME_HEIGHT - PLAYER_HEIGHT; 
    playerElement.style.top = `${gameState.player.y}px`;

    glowingDoor.addEventListener('click', () => {
        gameState.tapCount++;
        textOverlay.style.opacity = 0; 
        document.getElementById('tap-text').textContent = `Tap ${3 - gameState.tapCount} more times...`;

        if (gameState.tapCount >= 3) {
            introScreen.style.opacity = 0;
            setTimeout(() => {
                introScreen.classList.add('hidden');
                levelSelect.classList.remove('hidden');
                generateLevelSelect();
            }, 1000);
        }
    });

    backToLevelsButton.addEventListener('click', () => {
        gameScreen.classList.add('hidden');
        levelSelect.classList.remove('hidden');
        generateLevelSelect();
        textOverlay.style.opacity = 0; 
    });
}

/**
 * Generates the level selection boxes based on unlocked levels
 */
function generateLevelSelect() {
    levelGrid.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
        const levelBox = document.createElement('div');
        levelBox.classList.add('level-box');
        levelBox.setAttribute('data-level', i);
        levelBox.innerHTML = `<span class="level-number">LEVEL ${i}</span>`;

        if (i <= gameState.unlockedLevels) {
            levelBox.classList.add('unlocked');
            levelBox.addEventListener('click', () => startLevel(i));
        } else {
            levelBox.classList.add('locked');
        }

        levelGrid.appendChild(levelBox);
    }
}

/**
 * Starts a specific level.
 * @param {number} levelId
 */
function startLevel(levelId) {
    if (levelId > gameState.unlockedLevels) return;

    levelSelect.classList.add('hidden');
    gameScreen.classList.remove('hidden');

    gameState.currentLevel = levelId;
    document.getElementById('current-level').textContent = levelId;

    // Load Level Map
    gameCanvas.innerHTML = levels[levelId].levelMap;
    gameCanvas.appendChild(playerElement); 

    // Set initial player position
    const [spawnX, spawnY_bottom] = levels[levelId].spawn;
    gameState.player.x = spawnX;
    // Y position is calculated from the top of the canvas
    gameState.player.y = GAME_HEIGHT - spawnY_bottom - PLAYER_HEIGHT; 
    gameState.player.dx = 0;
    gameState.player.dy = 0;
    gameState.isDead = false;

    // Reset overlay and player
    playerElement.style.backgroundColor = '#000';
    textOverlay.style.opacity = 0;
    textOverlay.textContent = 'pain.';

    gameLoop();
}

/**
 * Player dies and restarts the level.
 */
function restartLevel() {
    if (gameState.isDead) return;
    gameState.isDead = true;
    playerElement.style.backgroundColor = 'red';
    textOverlay.style.opacity = 1; 

    setTimeout(() => {
        startLevel(gameState.currentLevel); 
    }, 1500);
}

/**
 * Player completes the level.
 */
function winLevel() {
    gameState.isDead = true;
    playerElement.style.backgroundColor = '#00ff00'; 
    textOverlay.textContent = gameState.currentLevel === 10 ? 'VICTORY!' : 'EASE.';
    textOverlay.style.opacity = 1;

    // Unlock next level
    if (gameState.currentLevel === gameState.unlockedLevels && gameState.currentLevel < 10) {
        gameState.unlockedLevels++;
    }

    setTimeout(() => {
        // Go back to the level select screen
        gameScreen.classList.add('hidden');
        levelSelect.classList.remove('hidden');
        generateLevelSelect();
    }, 2000);
}


// --- GAME PHYSICS & COLLISION ---

/**
 * Axis-Aligned Bounding Box (AABB) collision check
 */
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.w &&
           rect1.x + rect1.w > rect2.x &&
           rect1.y < rect2.y + rect2.h &&
           rect1.y + rect1.h > rect2.y;
}

/**
 * Handles all physics, collisions, and state checks for the player.
 */
function handlePhysics() {
    const p = gameState.player;
    const currentLevel = levels[gameState.currentLevel];
    p.onGround = false;

    // 1. HORIZONTAL MOVEMENT
    p.x += p.dx;
    // Horizontal Collision check
    p.onGround = checkPlatformCollisions(p, currentLevel.blocks);

    // 2. VERTICAL MOVEMENT (Gravity)
    p.dy += gameState.gravity;
    if (p.dy > 20) p.dy = 20; 
    p.y += p.dy;
    
    // Vertical Collision check
    p.onGround = checkPlatformCollisions(p, currentLevel.blocks) || p.onGround;
    
    // 3. JUMP
    if ((gameState.keys['KeyW'] || gameState.keys['Space']) && p.onGround) {
        p.dy = gameState.jumpPower;
        p.onGround = false;
        gameState.keys['Space'] = false; 
    }
}


/**
 * Advanced collision function to handle all platform interactions and resolution.
 */
function checkPlatformCollisions(p, blocks) {
    let grounded = false;
    const playerRect = { x: p.x, y: p.y, w: p.width, h: p.height };

    for (const block of blocks) {
        // Block is defined as [x, y_bottom, w, h, isTrap]
        const [bx, by_bottom, bw, bh, isTrap] = block;
        // Convert y_bottom (from bottom) to y_top (from top)
        const by_top = GAME_HEIGHT - by_bottom - bh;
        const blockRect = { x: bx, y: by_top, w: bw, h: bh };

        if (checkCollision(playerRect, blockRect)) {
            // TRAP CHECK: If it's a trap, the player dies instantly
            if (isTrap === 1) {
                restartLevel();
                return false; 
            }

            // Standard Platform Collision Resolution
            const dx_overlap = Math.min(playerRect.x + playerRect.w - blockRect.x, blockRect.x + blockRect.w - playerRect.x);
            const dy_overlap = Math.min(playerRect.y + playerRect.h - blockRect.y, blockRect.y + blockRect.h - playerRect.y);

            if (dx_overlap < dy_overlap) {
                // Horizontal collision
                if (p.x < blockRect.x) {
                    p.x = blockRect.x - p.width; 
                } else {
                    p.x = blockRect.x + blockRect.w; 
                }
                p.dx = 0; 
            } else {
                // Vertical collision
                if (p.y + p.height > blockRect.y + blockRect.h / 2) {
                    // Collision from bottom (hitting head)
                    p.y = blockRect.y + blockRect.h;
                    p.dy = 0; 
                } else {
                    // Collision from top (landing on platform)
                    p.y = blockRect.y - p.height;
                    p.dy = 0;
                    grounded = true;
                }
            }
        }
    }
    return grounded;
}


// --- MAIN GAME LOOP ---

function gameLoop() {
    if (gameState.isDead) return;

    // 1. INPUT & MOVEMENT
    gameState.player.dx = 0;
    if (gameState.keys['KeyA'] || gameState.keys['ArrowLeft']) {
        gameState.player.dx = -gameState.moveSpeed;
    }
    if (gameState.keys['KeyD'] || gameState.keys['ArrowRight']) {
        gameState.player.dx = gameState.moveSpeed;
    }

    // 2. PHYSICS & COLLISION
    handlePhysics();
    
    // 3. BOUNDARY CHECKS
    // Keep player within horizontal bounds
    if (gameState.player.x < 0) gameState.player.x = 0;
    if (gameState.player.x + PLAYER_WIDTH > GAME_WIDTH) gameState.player.x = GAME_WIDTH - PLAYER_WIDTH;
    
    // Falling out of the level
    if (gameState.player.y > GAME_HEIGHT) {
        restartLevel();
        return;
    }
    
    // 4. WIN CONDITION CHECK
    const currentLevel = levels[gameState.currentLevel];
    const [exitX, exitY_bottom, exitW, exitH] = currentLevel.exit;
    const exitY_top = GAME_HEIGHT - exitY_bottom - exitH;
    const exitRect = { x: exitX, y: exitY_top, w: exitW, h: exitH };
    const playerRect = { x: gameState.player.x, y: gameState.player.y, w: gameState.player.width, h: gameState.player.height };

    if (checkCollision(playerRect, exitRect)) {
        winLevel();
        return;
    }

    // 5. RENDER
    playerElement.style.left = `${gameState.player.x}px`;
    playerElement.style.top = `${gameState.player.y}px`;

    requestAnimationFrame(gameLoop);
}


// --- INITIAL CALL ---
initIntro();