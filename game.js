// Ball Collection Game
class BallCollectionGame extends Phaser.Scene {
    constructor() {
        super('BallCollectionGame');
    }

    init() {
        // Ensure CONFIG is loaded
        if (typeof CONFIG === 'undefined') {
            console.error('CONFIG is not defined! Make sure config.js is loaded before game.js');
        }
        
        this.ballsCollected = 0;
        this.gameOver = false;
        this.pipeSpawnTimer = 0;
        this.pipes = [];
        this.ballPool = [];
        this.activeBalls = [];
    }

    preload() {
        // Create placeholder graphics
        this.createPlaceholders();
    }

    createPlaceholders() {
        // Create player (bird) placeholder
        const playerGraphics = this.add.graphics();
        playerGraphics.fillStyle(0xFFFF00, 1);
        playerGraphics.fillCircle(CONFIG.BIRD_SIZE, CONFIG.BIRD_SIZE, CONFIG.BIRD_SIZE);
        playerGraphics.generateTexture('player', CONFIG.BIRD_SIZE * 2, CONFIG.BIRD_SIZE * 2);
        playerGraphics.destroy();

        // Create ball placeholder
        const ballGraphics = this.add.graphics();
        ballGraphics.fillStyle(CONFIG.BALL_COLOR, 1);
        ballGraphics.fillCircle(CONFIG.BALL_SIZE, CONFIG.BALL_SIZE, CONFIG.BALL_SIZE);
        ballGraphics.generateTexture('ball', CONFIG.BALL_SIZE * 2, CONFIG.BALL_SIZE * 2);
        ballGraphics.destroy();
    }

    create() {
        const { width, height } = this.cameras.main;
        
        // Calculate ground position
        this.groundY = height - (height * CONFIG.GROUND_HEIGHT_PERCENT / 100);

        // Add background
        this.add.rectangle(width / 2, height / 2, width, height, 0x87CEEB);

        // Create ground
        this.groundGraphics = this.add.graphics();
        this.groundGraphics.fillStyle(0x8B4513, 1);
        this.groundGraphics.fillRect(0, this.groundY, width, height - this.groundY);

        // Create player
        this.player = this.physics.add.sprite(150, height / 2, 'player');
        this.player.setGravityY(CONFIG.BIRD_GRAVITY);
        this.player.body.setMaxVelocity(0, 600);
        this.player.setCollideWorldBounds(true);

        // Initialize ball pool
        this.initBallPool();

        // Input
        this.input.on('pointerdown', () => this.flap());
        this.input.keyboard.on('keydown-SPACE', () => this.flap());

        // Ball count text
        this.ballCountText = this.add.text(width / 2, 50, 'Balls: 0', {
            fontSize: '36px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(100);

        // Instructions
        this.add.text(width / 2, 120, 'Click or Space to Flap', {
            fontSize: '20px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5);
        
        // Spawn first pipe immediately for testing
        this.spawnPipe();
    }

    initBallPool() {
        // Create pool of balls
        for (let i = 0; i < CONFIG.MAX_BALLS; i++) {
            const ball = this.physics.add.sprite(-100, -100, 'ball');
            ball.setGravityY(CONFIG.BALL_GRAVITY);
            ball.setActive(false);
            ball.setVisible(false);
            this.ballPool.push(ball);
        }
    }

    update(time, delta) {
        if (this.gameOver) return;

        // Check if player hit ground or ceiling
        if (this.player.y >= this.groundY - CONFIG.BIRD_SIZE || this.player.y <= CONFIG.BIRD_SIZE) {
            // Just keep player in bounds, no game over
            if (this.player.y >= this.groundY - CONFIG.BIRD_SIZE) {
                this.player.y = this.groundY - CONFIG.BIRD_SIZE;
                this.player.setVelocityY(0);
            }
            if (this.player.y <= CONFIG.BIRD_SIZE) {
                this.player.y = CONFIG.BIRD_SIZE;
                this.player.setVelocityY(0);
            }
        }

        // Spawn pipes
        this.pipeSpawnTimer += delta / 1000;
        if (this.pipeSpawnTimer > CONFIG.PIPE_SPAWN_DELAY) {
            this.spawnPipe();
            this.pipeSpawnTimer = 0;
        }

        // Update pipes and check collision
        for (let i = this.pipes.length - 1; i >= 0; i--) {
            const pipe = this.pipes[i];
            pipe.x -= CONFIG.PIPE_SPEED * delta / 1000;
            
            // Update graphics position
            pipe.graphics.x = pipe.x;
            
            // Update text positions (they stay in their Y positions relative to sections)
            for (let j = 0; j < pipe.textObjects.length; j++) {
                pipe.textObjects[j].x = pipe.x;
            }
            
            // Update section positions
            for (let section of pipe.sections) {
                section.x = pipe.x;
            }

            // Remove off-screen pipes
            if (pipe.x < -CONFIG.PIPE_WIDTH) {
                this.destroyPipe(pipe);
                this.pipes.splice(i, 1);
            } else {
                // Check collision with sections
                this.checkPipeCollision(pipe);
            }
        }

        // Update active balls and collect them when they reach ground
        for (let i = this.activeBalls.length - 1; i >= 0; i--) {
            const ball = this.activeBalls[i];
            if (ball.y >= this.groundY - CONFIG.BALL_SIZE) {
                this.collectBall(ball);
                this.activeBalls.splice(i, 1);
            }
        }

        // Rotate player based on velocity
        if (this.player.body.velocity.y < 0) {
            this.player.angle = -20;
        } else {
            this.player.angle = Phaser.Math.Clamp(this.player.body.velocity.y / 10, -20, 90);
        }
    }

    flap() {
        if (this.gameOver) {
            this.scene.restart();
            return;
        }
        this.player.setVelocityY(CONFIG.BIRD_FLAP_VELOCITY);
    }

    spawnPipe() {
        const { width } = this.cameras.main;
        
        // Calculate available height for pipe
        const availableHeight = this.groundY - CONFIG.PIPE_GAP_TOP - CONFIG.PIPE_GAP_BOTTOM;
        const sectionHeight = availableHeight / CONFIG.PIPE_SECTIONS;
        
        // Generate random numbers for sections
        const numbers = this.generateSectionNumbers();
        
        // Create pipe object
        const pipe = {
            x: width + CONFIG.PIPE_WIDTH / 2,
            y: CONFIG.PIPE_GAP_TOP,
            width: CONFIG.PIPE_WIDTH,
            height: availableHeight,
            sectionHeight: sectionHeight,
            numbers: numbers,
            graphics: this.add.graphics(),
            textObjects: [],
            sections: [],
            triggeredSection: null
        };

        // Draw pipe
        this.drawPipe(pipe);
        
        // Create collision rectangles for each section
        for (let i = 0; i < CONFIG.PIPE_SECTIONS; i++) {
            const sectionY = pipe.y + (i * sectionHeight) + (sectionHeight / 2);
            pipe.sections.push({
                index: i,
                number: numbers[i],
                x: pipe.x,
                y: sectionY,
                width: CONFIG.PIPE_WIDTH,
                height: sectionHeight
            });
        }

        this.pipes.push(pipe);
    }

    generateSectionNumbers() {
        const numbers = [];
        
        // Generate 5 random numbers
        for (let i = 0; i < CONFIG.PIPE_SECTIONS; i++) {
            numbers.push(Phaser.Math.Between(CONFIG.MIN_NUMBER, CONFIG.MAX_NUMBER));
        }
        
        // Ensure at least one number is greater than threshold
        const hasHighValue = numbers.some(n => n > CONFIG.HIGH_VALUE_THRESHOLD);
        if (!hasHighValue) {
            const randomIndex = Phaser.Math.Between(0, CONFIG.PIPE_SECTIONS - 1);
            numbers[randomIndex] = Phaser.Math.Between(CONFIG.HIGH_VALUE_THRESHOLD + 1, CONFIG.MAX_NUMBER);
        }
        
        return numbers;
    }

    drawPipe(pipe) {
        const graphics = pipe.graphics;
        
        // Draw transparent white rectangle for pipe (relative to 0,0)
        graphics.fillStyle(CONFIG.PIPE_COLOR, CONFIG.PIPE_ALPHA);
        graphics.fillRect(
            -pipe.width / 2,
            0,
            pipe.width,
            pipe.height
        );
        
        // Draw outer border for the entire pipe
        graphics.lineStyle(3, CONFIG.SECTION_BORDER_COLOR, 0.8);
        graphics.strokeRect(
            -pipe.width / 2,
            0,
            pipe.width,
            pipe.height
        );
        
        // Draw section borders
        for (let i = 1; i < CONFIG.PIPE_SECTIONS; i++) {
            const sectionY = i * pipe.sectionHeight;
            graphics.lineStyle(2, CONFIG.SECTION_BORDER_COLOR, 0.6);
            graphics.beginPath();
            graphics.moveTo(-pipe.width / 2, sectionY);
            graphics.lineTo(pipe.width / 2, sectionY);
            graphics.strokePath();
        }
        
        // Set graphics position
        graphics.x = pipe.x;
        graphics.y = pipe.y;
        
        // Add number text for each section
        for (let i = 0; i < CONFIG.PIPE_SECTIONS; i++) {
            const sectionY = pipe.y + (i * pipe.sectionHeight) + pipe.sectionHeight / 2;
            
            const text = this.add.text(
                pipe.x,
                sectionY,
                pipe.numbers[i].toString(),
                {
                    fontSize: '28px',
                    color: CONFIG.TEXT_COLOR,
                    fontStyle: 'bold',
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    padding: { x: 8, y: 5 }
                }
            ).setOrigin(0.5);
            
            pipe.textObjects.push(text);
        }
    }

    checkPipeCollision(pipe) {
        // Only check if section hasn't been triggered yet
        if (pipe.triggeredSection !== null) return;
        
        const playerBounds = this.player.getBounds();
        
        for (let section of pipe.sections) {
            // Check if player overlaps with section
            if (Phaser.Geom.Intersects.RectangleToRectangle(
                playerBounds,
                new Phaser.Geom.Rectangle(
                    section.x - section.width / 2,
                    section.y - section.height / 2,
                    section.width,
                    section.height
                )
            )) {
                // Trigger this section
                pipe.triggeredSection = section.index;
                this.spawnBalls(section.number, section.x, section.y);
                break;
            }
        }
    }

    spawnBalls(count, x, y) {
        // Get balls from pool and spawn them
        for (let i = 0; i < count && i < CONFIG.MAX_BALLS; i++) {
            const ball = this.getBallFromPool();
            if (ball) {
                ball.setPosition(x, y);
                ball.setActive(true);
                ball.setVisible(true);
                
                // Add random horizontal velocity for spread
                const vx = Phaser.Math.Between(-100, 100);
                ball.setVelocity(vx, Phaser.Math.Between(-50, 50));
                
                this.activeBalls.push(ball);
            }
        }
    }

    getBallFromPool() {
        return this.ballPool.find(ball => !ball.active);
    }

    collectBall(ball) {
        ball.setActive(false);
        ball.setVisible(false);
        ball.setPosition(-100, -100);
        ball.setVelocity(0, 0);
        
        this.ballsCollected++;
        this.ballCountText.setText('Balls: ' + this.ballsCollected);
    }

    destroyPipe(pipe) {
        pipe.graphics.destroy();
        pipe.textObjects.forEach(text => text.destroy());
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
    scene: [BallCollectionGame],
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
