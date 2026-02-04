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
        this.player.setMaxVelocity(10000, CONFIG.BIRD_MAX_FALL_SPEED); // No horizontal limit
        this.player.setCollideWorldBounds(true);
        this.player.setBounce(CONFIG.BIRD_BOUNCE);
        this.player.setDrag(CONFIG.BIRD_DRAG);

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
            
            // Update numbered section positions
            for (let section of pipe.numberedSections) {
                section.x = pipe.x;
            }
            
            // Update obstacle section position
            if (pipe.obstacleSection) {
                pipe.obstacleSection.x = pipe.x;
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
            this.player.angle = CONFIG.BIRD_ROTATION_UP;
        } else {
            this.player.angle = Phaser.Math.Clamp(
                this.player.body.velocity.y / 10, 
                CONFIG.BIRD_ROTATION_UP, 
                CONFIG.BIRD_ROTATION_DOWN_MAX
            );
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
        const maxAvailableHeight = this.groundY - CONFIG.PIPE_GAP_TOP - CONFIG.PIPE_GAP_BOTTOM;
        const availableHeight = maxAvailableHeight * (CONFIG.PIPE_HEIGHT_PERCENT / 100);
        
        // Calculate heights: obstacle takes percentage, rest divided between 2 numbered sections
        const obstacleHeight = availableHeight * (CONFIG.OBSTACLE_HEIGHT_PERCENT / 100);
        const numberedSectionHeight = (availableHeight - obstacleHeight) / 2;
        
        // Generate random numbers for numbered sections only
        const numbers = this.generateSectionNumbers();
        
        // Create pipe object
        const pipe = {
            x: width + CONFIG.PIPE_WIDTH / 2,
            y: CONFIG.PIPE_GAP_TOP,
            width: CONFIG.PIPE_WIDTH,
            height: availableHeight,
            numberedSectionHeight: numberedSectionHeight,
            obstacleHeight: obstacleHeight,
            numbers: numbers,
            graphics: this.add.graphics(),
            textObjects: [],
            numberedSections: [],
            obstacleSection: null,
            triggeredSection: null
        };

        // Draw pipe
        this.drawPipe(pipe);
        
        // Create collision rectangles for numbered sections (top and bottom)
        // Top numbered section
        pipe.numberedSections.push({
            index: 0,
            number: numbers[0],
            x: pipe.x,
            y: pipe.y + numberedSectionHeight / 2,
            width: CONFIG.PIPE_WIDTH,
            height: numberedSectionHeight
        });
        
        // Bottom numbered section
        pipe.numberedSections.push({
            index: 1,
            number: numbers[1],
            x: pipe.x,
            y: pipe.y + numberedSectionHeight + obstacleHeight + numberedSectionHeight / 2,
            width: CONFIG.PIPE_WIDTH,
            height: numberedSectionHeight
        });
        
        // Create obstacle section (middle)
        pipe.obstacleSection = {
            x: pipe.x,
            y: pipe.y + numberedSectionHeight + obstacleHeight / 2,
            width: CONFIG.PIPE_WIDTH,
            height: obstacleHeight
        };

        this.pipes.push(pipe);
    }

    generateSectionNumbers() {
        const numbers = [];
        
        // Generate 2 random numbers (for top and bottom sections)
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
        
        // Draw TOP numbered section (transparent white)
        graphics.fillStyle(CONFIG.PIPE_COLOR, CONFIG.PIPE_ALPHA);
        graphics.fillRect(
            -pipe.width / 2,
            0,
            pipe.width,
            pipe.numberedSectionHeight
        );
        graphics.lineStyle(3, CONFIG.SECTION_BORDER_COLOR, 0.8);
        graphics.strokeRect(
            -pipe.width / 2,
            0,
            pipe.width,
            pipe.numberedSectionHeight
        );
        
        // Draw MIDDLE obstacle section (solid gray)
        graphics.fillStyle(CONFIG.OBSTACLE_COLOR, CONFIG.OBSTACLE_ALPHA);
        graphics.fillRect(
            -pipe.width / 2,
            pipe.numberedSectionHeight,
            pipe.width,
            pipe.obstacleHeight
        );
        graphics.lineStyle(3, CONFIG.SECTION_BORDER_COLOR, 1);
        graphics.strokeRect(
            -pipe.width / 2,
            pipe.numberedSectionHeight,
            pipe.width,
            pipe.obstacleHeight
        );
        
        // Draw BOTTOM numbered section (transparent white)
        graphics.fillStyle(CONFIG.PIPE_COLOR, CONFIG.PIPE_ALPHA);
        graphics.fillRect(
            -pipe.width / 2,
            pipe.numberedSectionHeight + pipe.obstacleHeight,
            pipe.width,
            pipe.numberedSectionHeight
        );
        graphics.lineStyle(3, CONFIG.SECTION_BORDER_COLOR, 0.8);
        graphics.strokeRect(
            -pipe.width / 2,
            pipe.numberedSectionHeight + pipe.obstacleHeight,
            pipe.width,
            pipe.numberedSectionHeight
        );
        
        // Set graphics position
        graphics.x = pipe.x;
        graphics.y = pipe.y;
        
        // Add number text for top section
        const topText = this.add.text(
            pipe.x,
            pipe.y + pipe.numberedSectionHeight / 2,
            pipe.numbers[0].toString(),
            {
                fontSize: '28px',
                color: CONFIG.TEXT_COLOR,
                fontStyle: 'bold',
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                padding: { x: 8, y: 5 }
            }
        ).setOrigin(0.5);
        pipe.textObjects.push(topText);
        
        // Add number text for bottom section
        const bottomText = this.add.text(
            pipe.x,
            pipe.y + pipe.numberedSectionHeight + pipe.obstacleHeight + pipe.numberedSectionHeight / 2,
            pipe.numbers[1].toString(),
            {
                fontSize: '28px',
                color: CONFIG.TEXT_COLOR,
                fontStyle: 'bold',
                backgroundColor: 'rgba(255, 255, 255, 0.7)',
                padding: { x: 8, y: 5 }
            }
        ).setOrigin(0.5);
        pipe.textObjects.push(bottomText);
    }

    checkPipeCollision(pipe) {
        const playerBounds = this.player.getBounds();
        
        // Check collision with obstacle (game over)
        const obstacleRect = new Phaser.Geom.Rectangle(
            pipe.obstacleSection.x - pipe.obstacleSection.width / 2,
            pipe.obstacleSection.y - pipe.obstacleSection.height / 2,
            pipe.obstacleSection.width,
            pipe.obstacleSection.height
        );
        
        if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, obstacleRect)) {
            this.endGame();
            return;
        }
        
        // Only check numbered sections if none has been triggered yet
        if (pipe.triggeredSection !== null) return;
        
        for (let section of pipe.numberedSections) {
            // Check if player overlaps with numbered section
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
    
    endGame() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.physics.pause();
        this.player.setTint(0xff0000);
        
        // Show game over message
        const { width, height } = this.cameras.main;
        this.add.text(width / 2, height / 2, 'GAME OVER\nClick to Restart', {
            fontSize: '48px',
            color: '#ffffff',
            fontStyle: 'bold',
            stroke: '#000000',
            strokeThickness: 6,
            align: 'center'
        }).setOrigin(0.5).setDepth(200);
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
