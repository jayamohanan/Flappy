// Ball Collection Game Configuration
var CONFIG = {
    // ========== GAME DIMENSIONS ==========
    GROUND_HEIGHT_PERCENT: 20,      // Ground at 20% from bottom (configurable)
    GROUND_SLOPE_ANGLE: 5,          // Floor tilt angle in degrees (positive = slopes down-right)
    
    // ========== PIPE SETTINGS ==========
    PIPE_WIDTH: 50,                 // Width of each pipe (increased from 100)
    PIPE_SECTIONS: 2,                // Number of NUMBERED divisions in each pipe
    PIPE_HEIGHT_PERCENT: 80,         // Pipe height as % of available space (100 = full height)
    PIPE_SPEED: 200,                 // Horizontal speed of pipes
    PIPE_SPAWN_DELAY: 2.5,          // Seconds between pipe spawns
    MAX_PIPES: 10,                   // Maximum number of pipes on screen
    PIPE_GAP_TOP: 80,               // Gap from top of screen
    PIPE_GAP_BOTTOM: 50,            // Gap from ground
    OBSTACLE_HEIGHT_PERCENT: 15,     // Height of obstacle section as % of pipe height
    OBSTACLE_COLOR: 0x666666,        // Gray color for obstacle
    OBSTACLE_ALPHA: 0.8,             // Obstacle opacity
    
    // ========== BALL SETTINGS ==========
    BALL_SIZE: 8,                   // Radius of each ball
    BALL_GRAVITY: 800,              // Gravity for falling balls
    MAX_BALLS: 100,                 // Maximum balls in pool
    BALL_COLOR: 0xFFD700,           // Gold color for balls
    BALL_BOUNCE: 0.2,               // Ball bounciness (0-1)
    BALL_FRICTION: 0.1,             // Ball friction/drag
    BALL_ANGULAR_DRAG: 0.05,        // Rotational drag for rolling
    BALL_MASS: 1,                   // Ball mass
    
    // ========== PLAYER SETTINGS ==========
    BIRD_GRAVITY: 1800,             // Player gravity
    BIRD_FLAP_VELOCITY: -10,        // Jump velocity (negative = upward) - TWEAK THIS for jump height
    BIRD_SIZE: 15,                  // Player radius
    BIRD_MAX_FALL_SPEED: 600,       // Maximum falling speed
    BIRD_ROTATION_UP: -20,          // Rotation angle when moving up
    BIRD_ROTATION_DOWN_MAX: 90,     // Maximum rotation angle when falling
    BIRD_DRAG: 0,                   // Air resistance (0 = no drag)
    BIRD_BOUNCE: 0,                 // Bounciness (0 = no bounce)
    
    // ========== VISUAL SETTINGS ==========
    PIPE_COLOR: 0xFFFFFF,           // White color for pipes
    PIPE_ALPHA: 0.3,                // Transparency for pipes
    TEXT_COLOR: '#000000',          // Black text for numbers
    SECTION_BORDER_COLOR: 0x888888, // Gray border for sections
    
    // ========== NUMBER GENERATION ==========
    MIN_NUMBER: 1,                  // Minimum number value
    MAX_NUMBER: 100,                // Maximum number value
    HIGH_VALUE_THRESHOLD: 40,       // At least one number > this value
};
