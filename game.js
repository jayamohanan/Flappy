// Flappy Bird Clone Game
class FlappyBirdGame extends Phaser.Scene {
    constructor() {
        super('FlappyBirdGame');
    }

    init() {
        this.score = 0;
        this.gameOver = false;
        this.pipeSpeed = 300;
        this.pipeGap = 180;
        this.pipeSpawnTimer = 0;
        this.pipeSpawnDelay = 1.8; // seconds
    }

    preload() {
        // Create placeholder graphics
        this.createPlaceholders();
    }

    createPlaceholders() {
        // Create bird placeholder - smaller, bird-sized
        const birdGraphics = this.add.graphics();
        birdGraphics.fillStyle(0xFFFF00, 1);
        birdGraphics.fillCircle(15, 15, 15);
        birdGraphics.generateTexture('bird', 30, 30);
        birdGraphics.destroy();

        // Create pipe placeholder
        const pipeGraphics = this.add.graphics();
        pipeGraphics.fillStyle(0x00FF00, 1);
        pipeGraphics.fillRect(0, 0, 80, 500);
        pipeGraphics.generateTexture('pipe', 80, 500);
        pipeGraphics.destroy();
    }

    create() {
        const { width, height } = this.cameras.main;

        // Add background
        this.add.rectangle(width / 2, height / 2, width, height, 0x87CEEB);

        // Create physics groups
        this.pipes = this.physics.add.group();

        // Create bird - smaller and with much stronger gravity
        this.bird = this.physics.add.sprite(150, height / 2, 'bird');
        this.bird.setGravityY(1800);
        this.bird.setCollideWorldBounds(true);
        this.bird.body.setMaxVelocity(0, 600);

        // Input
        this.input.on('pointerdown', () => this.flap());
        this.input.keyboard.on('keydown-SPACE', () => this.flap());

        // Score text
        this.scoreText = this.add.text(width / 2, 50, '0', {
            fontSize: '48px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Game over text (hidden initially)
        this.gameOverText = this.add.text(width / 2, height / 2, 'GAME OVER\nClick to Restart', {
            fontSize: '48px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        }).setOrigin(0.5).setVisible(false);

        // Collisions
        this.physics.add.overlap(this.bird, this.pipes, () => this.hitPipe(), null, this);

        // Instructions
        this.add.text(width / 2, 150, 'Click or Space to Flap', {
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
    }

    update(time, delta) {
        if (this.gameOver) return;

        // Check if bird fell or hit ceiling
        if (this.bird.y > this.cameras.main.height - 20 || this.bird.y < 20) {
            this.endGame();
        }

        // Spawn pipes
        this.pipeSpawnTimer += delta / 1000;
        if (this.pipeSpawnTimer > this.pipeSpawnDelay) {
            this.spawnPipe();
            this.pipeSpawnTimer = 0;
        }

        // Remove off-screen pipes and update score
        this.pipes.children.entries.forEach(pipe => {
            if (pipe.x < -100) {
                if (pipe.scored === false) {
                    pipe.scored = true;
                    this.score += 0.5; // 0.5 for each pipe (top and bottom = 1 point)
                    this.scoreText.setText(Math.floor(this.score));
                }
                pipe.destroy();
            }
        });

        // Rotate bird based on velocity
        if (this.bird.body.velocity.y < 0) {
            this.bird.angle = -20;
        } else {
            this.bird.angle = Phaser.Math.Clamp(this.bird.body.velocity.y / 10, -20, 90);
        }
    }

    flap() {
        if (this.gameOver) {
            this.scene.restart();
            return;
        }50
        this.bird.setVelocityY(-350);
    }

    spawnPipe() {
        const { height } = this.cameras.main;
        const minY = 100;
        const maxY = height - 100 - this.pipeGap;
        const gapY = Phaser.Math.Between(minY, maxY);

        // Top pipe
        const topPipe = this.pipes.create(this.cameras.main.width + 50, gapY - 250, 'pipe');
        topPipe.body.setVelocityX(-this.pipeSpeed);
        topPipe.body.allowGravity = false;
        topPipe.setOrigin(0.5, 1);
        topPipe.scored = false;

        // Bottom pipe
        const bottomPipe = this.pipes.create(this.cameras.main.width + 50, gapY + this.pipeGap + 250, 'pipe');
        bottomPipe.body.setVelocityX(-this.pipeSpeed);
        bottomPipe.body.allowGravity = false;
        bottomPipe.setOrigin(0.5, 0);
        bottomPipe.setFlipY(true);
        bottomPipe.scored = false;
    }

    hitPipe() {
        this.endGame();
    }

    endGame() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.physics.pause();
        this.bird.setTint(0xff0000);
        this.gameOverText.setVisible(true);
    }
}

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    transparent: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [FlappyBirdGame],
    roundPixels: true,
    antialias: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 720,
        height: 1280,
        resolution: window.devicePixelRatio || 1,
    },
    render: {
        antialiasGL: true,
        pixelArt: false,
    },
};

// Create game instance
if (typeof window !== 'undefined') {
    const game = new Phaser.Game(config);
}
