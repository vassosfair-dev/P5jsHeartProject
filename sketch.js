let capture;
let prevPixels = [];
// Lowered sample rate to prevent the p5 editor's loop protection from triggering
const SAMPLES_PER_FRAME = 4000; 
const THRESHOLD = 30; // Sensitivity to movement

// STRICT ADDITION: Variable declaration
let lovePercentage;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1); // Keep pixels 1:1 for speed
  
  capture = createCapture(VIDEO);
  capture.size(windowWidth, windowHeight);
  capture.hide();
  
  background(255); // Start with a clean white canvas
  
  // STRICT ADDITION: Initialize in setup
  lovePercentage = 0;
}

function draw() {
  capture.loadPixels();
  
  // Track how many pixels were deleted (turned white) this frame
  let whitePixelCount = 0;
  
  // Only run if the webcam stream is active
  if (capture.pixels.length > 0) {
    
    // If we have a past frame to compare to, look for changes
    if (prevPixels.length > 0) {
      noStroke();
      
      for (let i = 0; i < SAMPLES_PER_FRAME; i++) {
        // Pick a random pixel coordinate
        let x = int(random(width));
        let y = int(random(height));
        
        // Find its array position
        let index = 4 * (x + y * width);
        
        // Current camera colors
        let r = capture.pixels[index];
        let g = capture.pixels[index + 1];
        let b = capture.pixels[index + 2];
        
        // Previous frame colors
        let pr = prevPixels[index];
        let pg = prevPixels[index + 1];
        let pb = prevPixels[index + 2];
        
        // Check if the pixel changed noticeably
        if (abs(r - pr) > THRESHOLD || abs(g - pg) > THRESHOLD || abs(b - pb) > THRESHOLD) {
          // IF CHANGED: Delete it (paint it white)
          fill(255);
          whitePixelCount++; // Increment our deleted pixel counter
        } else {
          // IF SAME: Draw the camera color
          fill(r, g, b);
        }
        
        // Draw a tiny square at that spot
        rect(x, y, 2, 2);
      }
    }
    
    // Save the current frame to compare against on the next frame
    prevPixels = new Uint8ClampedArray(capture.pixels);
    
    // STRICT ADDITION: Update based on pink-triggering pixels * 0.1
   lovePercentage = int((whitePixelCount / SAMPLES_PER_FRAME) * 100);
    
    // --- DRAW THE GROWING HEART IN THE CENTER ---
    if (whitePixelCount > 0) {
      push();
      translate(width / 2, height / 2); 
      
      // Adjusted the multiplier (0.01) to compensate for fewer total sampled pixels
      let heartScale = 1 + (whitePixelCount * 0.03); 
      
      fill(255, 100, 130, 200); 
      noStroke();
      
      beginShape();
      for (let a = 0; a < TWO_PI; a += 0.05) {
        let hx = heartScale * 16 * pow(sin(a), 3);
        let hy = -heartScale * (13 * cos(a) - 5 * cos(2*a) - 2 * cos(3*a) - cos(4*a));
        vertex(hx, hy);
      }
      endShape(CLOSE);
      pop();
    }
    
    // STRICT ADDITION: Add the phrase at the center of the canvas
    push();
    textAlign(CENTER, CENTER);
    textSize(24);
    textStyle(BOLD);
    
    // Drop shadow for legibility against changing background pixels
    fill(0, 0, 0, 150);
    text(`You are loved ${lovePercentage}%`, width / 2 + 1, height / 2 + 1);
    
    // Main white text
    fill(255);
    text(`You are loved ${lovePercentage}%`, width / 2, height / 2);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  capture.size(windowWidth, windowHeight);
  prevPixels = []; // Reset array buffer
  background(255);
}