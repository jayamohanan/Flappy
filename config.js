// Shared config for dimensions and layout
var CONFIG = {
    // ========== GAME BEHAVIOR ==========
    HIDE_TARGET_IMAGE: true,        // true = show black silhouette until correct answer
                                     // false = show full color image from start
    
    // ========== LAYOUT PERCENTAGES (Portrait Mode) ==========
    // Vertical layout percentages (must sum to 100)
    HEADER_HEIGHT_PERCENT: 10,      // Header "Level X"
    ANSWER_HEIGHT_PERCENT: 40,      // Target image + letter cells
    TOGGLE_HEIGHT_PERCENT: 10,      // Toggle buttons (FIRST/SECOND/THIRD)
    OPTIONS_HEIGHT_PERCENT: 40,     // Option images grid

    // ========== IMAGE SIZES ==========
    TARGET_IMAGE_SIZE: 128,         // Target image (answer) size in pixels
    ANSWER_CELL_SIZE: 48,           // Letter input cell size
    OPTION_IMAGE_SIZE: 80,          // Option image size in grid

    // ========== BORDERS & STYLING ==========
    BORDER_RADIUS: 12,              // Rounded corner radius
    BORDER_COLOR: 0x4a90e2,         // Border color (hex)
    BORDER_THICKNESS: 3,            // Border thickness in pixels
    
    // ========== COLORS ==========
    BACKGROUND_COLOR: 0xf5f5f5,     // Main background
    PANEL_COLOR: 0xffffff,          // Panel backgrounds
    PANEL_ALPHA: 0.9,               // Panel transparency
    
    FILLED_CELL_COLOR: 0xe8e8e8,    // Filled letter cell background
    EMPTY_CELL_COLOR: 0xffffff,     // Empty letter cell background
    ACTIVE_CELL_COLOR: 0xffd700,    // Next empty cell (cursor pulse)
    
    TOGGLE_ACTIVE_COLOR: 0x4a90e2,  // Active toggle button
    TOGGLE_INACTIVE_COLOR: 0xcccccc,// Inactive toggle button
    
    // ========== TEXT STYLING ==========
    HEADER_FONT_SIZE: 32,
    LETTER_FONT_SIZE: 28,
    TOGGLE_FONT_SIZE: 18,
    MESSAGE_FONT_SIZE: 24,
    
    FONT_FAMILY: 'Arial',
    TEXT_COLOR: '#333333',
    
    // ========== SPACING ==========
    CELL_SPACING: 8,                // Space between letter cells
    OPTION_SPACING: 15,             // Space between option images
    OPTION_COLUMNS: 3,              // Fixed 3-column grid
    
    // ========== ANIMATION ==========
    PULSE_DURATION: 800,            // Cursor pulse duration in ms
    BOUNCE_DURATION: 500,           // Image bounce duration
    
    // ========== UNDO BUTTON ==========
    UNDO_BUTTON_SIZE: 40,
    UNDO_BUTTON_COLOR: 0xff6b6b,
    
    // Color palette (kept for potential future use)
    SASHA_PALETTE: [
        { name: 'Red', hex: '#e6194b', tint: '#fad1da' },
        { name: 'Green', hex: '#3cb44b', tint: '#d8f0db' },
        { name: 'Blue', hex: '#4363d8', tint: '#d9e0f7' },
        { name: 'Orange', hex: '#f58231', tint: '#fde6d6' },
        { name: 'Purple', hex: '#911eb4', tint: '#e9d2f0' },
        { name: 'Teal', hex: '#469990', tint: '#daebe9' },
        { name: 'Olive', hex: '#808000', tint: '#e6e6cc' },
        { name: 'Magenta', hex: '#f032e6', tint: '#fcd6f6' },
        { name: 'Pink', hex: '#fabed4', tint: '#fef2f6' },
        { name: 'Lavender', hex: '#dcbeff', tint: '#f8f2ff' },
        { name: 'Beige', hex: '#fffac8', tint: '#fffef4' },
        { name: 'Maroon', hex: '#800000', tint: '#e6cccc' },
        { name: 'Mint', hex: '#aaffc3', tint: '#eefff3' },
        { name: 'Apricot', hex: '#ffd8b1', tint: '#fff7ef' },
        { name: 'Navy', hex: '#000075', tint: '#ccccdf' },
        { name: 'Grey', hex: '#a9a9a9', tint: '#eeeeee' },
        { name: 'Brown', hex: '#9a6324', tint: '#ebe0d3' },
        { name: 'Yellow', hex: '#ffe119', tint: '#fff9d1' },
        { name: 'Cyan', hex: '#42d4f4', tint: '#d9f6fd' },
        { name: 'Lime', hex: '#bfef45', tint: '#f2fccd' }
    ]
};
