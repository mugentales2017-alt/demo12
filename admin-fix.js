// ============================================
// ADMIN FIX - Ensure all buttons work properly
// Add this script AFTER admin.js loads
// ============================================

console.log('🔧 Admin Fix Script Loaded');

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM Content Loaded');
    
    // Check if all required functions exist
    const requiredFunctions = [
        'addSeasonItem',
        'addCastMember',
        'addCrewMember',
        'addPlatformItem',
        'addTrailerItem',
        'showPostForm',
        'hidePostForm',
        'savePost',
        'showArtistForm',
        'hideArtistForm',
        'saveArtist'
    ];
    
    console.log('=== Function Availability Check ===');
    requiredFunctions.forEach(funcName => {
        const exists = typeof window[funcName] === 'function';
        console.log(`${exists ? '✅' : '❌'} ${funcName}: ${typeof window[funcName]}`);
        
        if (!exists) {
            console.error(`❌ MISSING FUNCTION: ${funcName}`);
        }
    });
    
    // Check if all required containers exist
    const requiredContainers = [
        'seasonsContainer',
        'castContainer',
        'crewContainer',
        'platformsContainer',
        'trailersContainer',
        'postForm',
        'artistForm'
    ];
    
    console.log('=== Container Availability Check ===');
    requiredContainers.forEach(containerId => {
        const element = document.getElementById(containerId);
        console.log(`${element ? '✅' : '❌'} ${containerId}: ${element ? 'Found' : 'NOT FOUND'}`);
        
        if (!element) {
            console.error(`❌ MISSING CONTAINER: ${containerId}`);
        }
    });
    
    // Add click event listeners to all buttons as backup
    console.log('=== Adding Backup Event Listeners ===');
    
    // Find all buttons with onclick attributes
    const buttons = document.querySelectorAll('button[onclick]');
    console.log(`Found ${buttons.length} buttons with onclick attributes`);
    
    buttons.forEach((button, index) => {
        const onclickAttr = button.getAttribute('onclick');
        console.log(`Button ${index + 1}: ${onclickAttr}`);
        
        // Add a backup event listener
        button.addEventListener('click', function(e) {
            console.log(`🔘 Button clicked: ${onclickAttr}`);
            
            // Check if the function exists
            const funcMatch = onclickAttr.match(/^(\w+)\(/);
            if (funcMatch) {
                const funcName = funcMatch[1];
                if (typeof window[funcName] !== 'function') {
                    console.error(`❌ Function ${funcName} is not defined!`);
                    alert(`Error: Function ${funcName} is not defined. Please check the console for details.`);
                    e.preventDefault();
                    e.stopPropagation();
                }
            }
        });
    });
    
    console.log('✅ Admin Fix Script Initialization Complete');
});

// Add global error handler
window.addEventListener('error', function(e) {
    console.error('❌ JavaScript Error:', e.message);
    console.error('File:', e.filename);
    console.error('Line:', e.lineno);
    console.error('Column:', e.colno);
});

// Add unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(e) {
    console.error('❌ Unhandled Promise Rejection:', e.reason);
});

console.log('🔧 Admin Fix Script Loaded Successfully');
