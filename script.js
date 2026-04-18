const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const statusSpan = document.getElementById("status");
const resetBtn = document.getElementById("resetBtn");

let firstPoint = null;
let animationId = null;

// Linear interpolation function
function lerp(start, end, t) {
  return start * (1 - t) + end * t;
}

// Set canvas dimensions to match display
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const displayWidth = rect.width;
  const displayHeight = rect.height;
  
  if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
    canvas.width = displayWidth;
    canvas.height = displayHeight;
    return true;
  }
  return false;
}

// Draw a point on the canvas
function drawPoint(x, y, color, radius = 5) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 1, y - 1, radius * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fill();
}

// Clear canvas with light reference grid
function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw subtle grid for spatial reference
  ctx.save();
  ctx.strokeStyle = "#e9ecef";
  ctx.lineWidth = 0.5;
  
  const step = 40;
  for (let x = 0; x < canvas.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

// Redraw current state
function redraw() {
  clearCanvas();
  if (firstPoint) {
    drawPoint(firstPoint.x, firstPoint.y, "#3b82f6", 6);
  }
}

// Handle window resize
window.addEventListener("resize", function() {
  const wasAnimating = animationId !== null;
  const oldFirst = firstPoint ? { ...firstPoint } : null;
  
  resizeCanvas();
  clearCanvas();
  
  if (oldFirst) {
    firstPoint = {
      x: Math.min(oldFirst.x, canvas.width),
      y: Math.min(oldFirst.y, canvas.height)
    };
    drawPoint(firstPoint.x, firstPoint.y, "#3b82f6", 6);
    statusSpan.textContent = "First point set. Click for destination.";
  } else {
    statusSpan.textContent = "Ready. Click to place first point.";
  }
  
  if (wasAnimating) {
    statusSpan.textContent = "Animation interrupted. Click to start over.";
    animationId = null;
  }
});

// Main click handler
canvas.addEventListener("click", function(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  
  let x = (event.clientX - rect.left) * scaleX;
  let y = (event.clientY - rect.top) * scaleY;
  
  x = Math.min(Math.max(0, x), canvas.width);
  y = Math.min(Math.max(0, y), canvas.height);
  
  // First click: store starting point
  if (!firstPoint) {
    firstPoint = { x, y };
    clearCanvas();
    drawPoint(firstPoint.x, firstPoint.y, "#3b82f6", 6);
    statusSpan.textContent = "First point set. Click for destination.";
    return;
  }
  
  // Second click: begin animation
  const secondPoint = { x, y };
  
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  
  let t = 0;
  const speed = 0.02;
  
  function animateLine() {
    if (t >= 1) {
      // Animation complete
      clearCanvas();
      ctx.beginPath();
      ctx.moveTo(firstPoint.x, firstPoint.y);
      ctx.lineTo(secondPoint.x, secondPoint.y);
      ctx.strokeStyle = "#2c8c5a";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      drawPoint(firstPoint.x, firstPoint.y, "#3b82f6", 6);
      drawPoint(secondPoint.x, secondPoint.y, "#2c8c5a", 6);
      statusSpan.textContent = "Line complete. Click anywhere to start new.";
      firstPoint = null;
      animationId = null;
      return;
    }
    
    // Clear and redraw frame
    clearCanvas();
    
    const currentX = lerp(firstPoint.x, secondPoint.x, t);
    const currentY = lerp(firstPoint.y, secondPoint.y, t);
    
    // Draw starting point
    drawPoint(firstPoint.x, firstPoint.y, "#3b82f6", 6);
    
    // Draw destination hint (light dashed line)
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    ctx.lineTo(secondPoint.x, secondPoint.y);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw animated segment
    ctx.beginPath();
    ctx.moveTo(firstPoint.x, firstPoint.y);
    ctx.lineTo(currentX, currentY);
    ctx.strokeStyle = "#e67e22";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Draw moving point
    drawPoint(currentX, currentY, "#e67e22", 7);
    
    // Display interpolation progress
    ctx.font = "10px monospace";
    ctx.fillStyle = "#6c757d";
    ctx.fillText(`t = ${t.toFixed(3)}`, currentX + 8, currentY - 6);
    
    t += speed;
    animationId = requestAnimationFrame(animateLine);
  }
  
  statusSpan.textContent = "Animating line...";
  animateLine();
});

// Reset button handler
resetBtn.addEventListener("click", function() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  firstPoint = null;
  clearCanvas();
  statusSpan.textContent = "Ready. Click to place first point.";
});

// Initialize canvas
resizeCanvas();
clearCanvas();
statusSpan.textContent = "Ready. Click to place first point.";