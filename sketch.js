// Flocking
// Daniel Shiffman
// https://thecodingtrain.com/CodingChallenges/124-flocking-simulation.html
//
// Homestuck Quadrant Logic - Combined Implementation

let flock = [];
const MAX_BOIDS = 200;

// --- SLIDER VARIABLES ---
let queernessSlider, clinginessSlider, confidenceSlider, extraversionSlider, rageSlider, boidCountSlider;

// --- INTERACTION ---
let gravityPoints = [];
let impulsePoints = [];

// --- BOID TYPES & COLORS ---
const QUADRANT_COLORS = {
  MATESPRIT: null, // Red
  MOIRAIL: null,   // Pink
  KISMESIS: null,  // Black
  AUSPISTICE: null // Gray
};
const BOID_TYPES = {};

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // --- DEFINE COLORS ---
  QUADRANT_COLORS.MATESPRIT = color(255, 0, 102, 220);   // ♥
  QUADRANT_COLORS.MOIRAIL = color(0, 255, 204, 220); // ♦
  QUADRANT_COLORS.KISMESIS = color(51, 51, 51, 220);    // ♠
  QUADRANT_COLORS.AUSPISTICE = color(255, 204, 0, 220); // ♣

  // --- MAP STRINGS TO COLORS FOR TYPE CHECKING ---
  BOID_TYPES.MATESPRIT = 'Matesprit';
  BOID_TYPES.MOIRAIL = 'Moirail';
  BOID_TYPES.KISMESIS = 'Kismesis';
  BOID_TYPES.AUSPISTICE = 'Auspistice';

  // --- SLIDER SETUP ---
  queernessSlider = select('#queerness');
  clinginessSlider = select('#clinginess');
  confidenceSlider = select('#confidence');
  extraversionSlider = select('#extraversion');
  rageSlider = select('#rage');
  boidCountSlider = select('#boidCount');

  // --- CREATE BOIDS ---
  const types = Object.keys(BOID_TYPES);
  const initialCount = boidCountSlider ? parseInt(boidCountSlider.value()) : 100;
  for (let i = 0; i < initialCount; i++) {
    const randomType = random(types);
    flock.push(new Boid(BOID_TYPES[randomType]));
  }
  
  // Prevent right-click context menu
  document.addEventListener('contextmenu', event => event.preventDefault());
}

function draw() {
  background(20, 20, 30, 25);

  // --- UPDATE SLIDER LABELS ---
  select('#queerness-value').html(queernessSlider.value());
  select('#clinginess-value').html(clinginessSlider.value());
  select('#confidence-value').html(confidenceSlider.value());
  select('#extraversion-value').html(extraversionSlider.value());
  select('#rage-value').html(rageSlider.value());
  if (boidCountSlider) {
    select('#boidCount-value').html(boidCountSlider.value());
  }

  // --- RUN THE FLOCK ---
  for (let i = flock.length - 1; i >= 0; i--) {
    let boid = flock[i];
    boid.run(flock);
  }

  handleInteraction();

  // --- REPRODUCTION ---
  if (frameCount % 60 === 0) { // Check every second
    attemptReproduction();
  }
}

function attemptReproduction() {
  if (flock.length >= MAX_BOIDS) return;

  const matesprits = flock.filter(b => b.type === BOID_TYPES.MATESPRIT);
  for (let i = 0; i < matesprits.length; i++) {
    for (let j = i + 1; j < matesprits.length; j++) {
      const boidA = matesprits[i];
      const boidB = matesprits[j];
      const d = dist(boidA.position.x, boidA.position.y, boidB.position.x, boidB.position.y);
      if (d < 30) { // If they are very close
        boidA.matespritTimer++;
        boidB.matespritTimer++;
        if (boidA.matespritTimer > 180 && boidB.matespritTimer > 180) { // ~3 seconds of closeness
          const types = Object.keys(BOID_TYPES);
          const randomType = random(types);
          const newBoidPos = p5.Vector.add(boidA.position, boidB.position).div(2);
          const newBoid = new Boid(BOID_TYPES[randomType]);
          newBoid.position = newBoidPos;
          flock.push(newBoid);
          boidA.matespritTimer = 0; // Reset timer
          boidB.matespritTimer = 0;
          if (flock.length >= MAX_BOIDS) return;
        }
      } else {
        boidA.matespritTimer = 0;
        boidB.matespritTimer = 0;
      }
    }
  }
}

function mousePressed() {
  if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
    if (mouseButton === LEFT) {
      impulsePoints.push({ pos: createVector(mouseX, mouseY), time: millis() });
    } else if (mouseButton === RIGHT) {
      // Toggle gravity point if clicking near existing one
      let foundNearby = false;
      for (let i = gravityPoints.length - 1; i >= 0; i--) {
        if (p5.Vector.dist(createVector(mouseX, mouseY), gravityPoints[i]) < 20) {
          gravityPoints.splice(i, 1);
          foundNearby = true;
          break;
        }
      }
      if (!foundNearby) {
        gravityPoints.push(createVector(mouseX, mouseY));
      }
    }
  }
}

function keyPressed() {
  if (key === ' ') {
    // Reset simulation
    flock = [];
    gravityPoints = [];
    impulsePoints = [];
    const types = Object.keys(BOID_TYPES);
    const count = boidCountSlider ? parseInt(boidCountSlider.value()) : 100;
    for (let i = 0; i < count; i++) {
      const randomType = random(types);
      flock.push(new Boid(BOID_TYPES[randomType]));
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function handleInteraction() {
  // Gravity points
  for (const p of gravityPoints) {
    // Visual feedback
    push();
    noFill();
    stroke(100, 255, 100, 100);
    strokeWeight(2);
    circle(p.x, p.y, 20);
    for (let i = 1; i <= 3; i++) {
      stroke(100, 255, 100, 50 - i * 10);
      circle(p.x, p.y, 20 + i * 15);
    }
    pop();
    
    // Apply force
    for (let boid of flock) {
      let force = p5.Vector.sub(p, boid.position);
      let distSq = force.magSq();
      if (distSq > 1 && distSq < 90000) { // limit range
        let strength = 150 / distSq;
        force.setMag(strength);
        boid.applyForce(force);
      }
    }
  }
  
  // Impulse points
  let now = millis();
  for (let i = impulsePoints.length - 1; i >= 0; i--) {
    const p = impulsePoints[i];
    let age = now - p.time;
    if (age > 500) {
      impulsePoints.splice(i, 1);
      continue;
    }
    let alpha = map(age, 0, 500, 255, 0);
    push();
    noFill();
    stroke(255, 100, 100, alpha);
    strokeWeight(3);
    let size = map(age, 0, 500, 20, 150);
    circle(p.pos.x, p.pos.y, size);
    pop();
    
    for (let boid of flock) {
      let force = p5.Vector.sub(boid.position, p.pos);
      let distSq = force.magSq();
      if (distSq < 150 * 150) {
        let strength = map(distSq, 0, 150*150, 10, 0) * (1 - age/500);
        force.setMag(strength);
        boid.applyForce(force);
      }
    }
  }
}

// Update boid count when slider changes
document.addEventListener('DOMContentLoaded', () => {
  const boidCountSlider = document.getElementById('boidCount');
  if (boidCountSlider) {
    boidCountSlider.addEventListener('input', function(e) {
      const newCount = parseInt(e.target.value);
      const currentCount = flock.length;
      
      if (newCount > currentCount) {
        // Add boids
        const types = Object.keys(BOID_TYPES);
        for (let i = currentCount; i < newCount && i < MAX_BOIDS; i++) {
          const randomType = random(types);
          flock.push(new Boid(BOID_TYPES[randomType]));
        }
      } else if (newCount < currentCount) {
        // Remove boids
        flock = flock.slice(0, newCount);
      }
    });
  }
});

class Boid {
  constructor(type) {
    this.position = createVector(random(width), random(height));
    this.velocity = p5.Vector.random2D();
    this.velocity.setMag(random(2, 4));
    this.acceleration = createVector();
    this.maxForce = 0.2;
    this.maxSpeed = 4;
    this.r = 6;

    this.type = type;
    this.matespritTimer = 0; // For reproduction
    this.color = this.getTypeColor();
    
    this.relationships = new Map();
    this.relationshipCooldown = 0;
  }

  getTypeColor() {
    if (this.type === BOID_TYPES.MATESPRIT) return QUADRANT_COLORS.MATESPRIT;
    if (this.type === BOID_TYPES.MOIRAIL) return QUADRANT_COLORS.MOIRAIL;
    if (this.type === BOID_TYPES.KISMESIS) return QUADRANT_COLORS.KISMESIS;
    if (this.type === BOID_TYPES.AUSPISTICE) return QUADRANT_COLORS.AUSPISTICE;
  }

  edges() {
    if (this.position.x > width) this.position.x = 0;
    else if (this.position.x < 0) this.position.x = width;
    if (this.position.y > height) this.position.y = 0;
    else if (this.position.y < 0) this.position.y = height;
  }
  
  getWrappedDistance(pos1, pos2) {
    let dx = abs(pos1.x - pos2.x);
    let dy = abs(pos1.y - pos2.y);
    
    if (dx > width / 2) dx = width - dx;
    if (dy > height / 2) dy = height - dy;
    
    return sqrt(dx * dx + dy * dy);
  }
  
  getWrappedVector(from, to) {
    let dx = to.x - from.x;
    let dy = to.y - from.y;
    
    if (abs(dx) > width / 2) {
      if (dx > 0) dx -= width;
      else dx += width;
    }
    
    if (abs(dy) > height / 2) {
      if (dy > 0) dy -= height;
      else dy += height;
    }
    
    return createVector(dx, dy);
  }

  applyForce(force) {
    this.acceleration.add(force);
  }

  run(boids) {
    this.flock(boids);
    this.update();
    this.show();
  }

  update() {
    this.position.add(this.velocity);
    this.velocity.add(this.acceleration);
    this.velocity.limit(this.maxSpeed);
    this.acceleration.mult(0);
    this.edges();
    
    if (this.relationshipCooldown > 0) {
      this.relationshipCooldown--;
    }
  }

  show() {
    push();
    translate(this.position.x, this.position.y);
    rotate(this.velocity.heading());
    
    let c = this.color;
    let confidence = confidenceSlider ? confidenceSlider.value() : 0.5;
    let size = map(confidence, 0, 1, 6, 14);
    
    strokeWeight(1);
    stroke(c);
    fill(c);
    
    // Draw boid as triangle
    beginShape();
    vertex(this.r * 2, 0);
    vertex(-this.r, this.r);
    vertex(-this.r * 0.5, 0);
    vertex(-this.r, -this.r);
    endShape(CLOSE);
    
    pop();
  }

  flock(boids) {
    const queerness = queernessSlider.value();
    const clinginess = clinginessSlider.value();
    const confidence = confidenceSlider.value();
    const extraversion = extraversionSlider.value();
    const rage = rageSlider.value();
    const perceptionRadius = map(extraversion, 0, 1, 20, 200);

    let separation = createVector();
    let alignment = createVector();
    let cohesion = createVector();
    let quadrantForces = createVector();
    let neighbors = 0;

    for (let other of boids) {
      const d = this.getWrappedDistance(this.position, other.position);
      if (other === this || d === 0 || d > perceptionRadius) continue;

      neighbors++;
      
      // Standard Flocking
      let diff = this.getWrappedVector(other.position, this.position);
      diff.div(d * d);
      separation.add(diff);
      
      alignment.add(other.velocity);
      
      let cohesionTarget = this.getWrappedVector(this.position, other.position);
      cohesionTarget.add(this.position);
      cohesion.add(cohesionTarget);

      // --- QUADRANT RULES ---
      const queerFactor = 1 + queerness * 2;

      // MATESPRIT (♥)
      if (this.type === BOID_TYPES.MATESPRIT && other.type === BOID_TYPES.MATESPRIT) {
        const force = this.getWrappedVector(this.position, other.position);
        const strength = 0.3 * clinginess * queerFactor;
        force.setMag(strength);
        quadrantForces.add(force);
        
        // Visual connection
        if (d < perceptionRadius * 0.5) {
          push();
          stroke(255, 0, 102, 30);
          strokeWeight(0.5);
          line(this.position.x, this.position.y, 
               this.position.x + force.x * 10, 
               this.position.y + force.y * 10);
          pop();
        }
      }

      // KISMESIS (♠)
      if (this.type === BOID_TYPES.KISMESIS && other.type === BOID_TYPES.KISMESIS) {
        const force = this.getWrappedVector(this.position, other.position);
        const rageStrength = 0.8 * rage * queerFactor;
        
        if (d < perceptionRadius * 0.3) {
          // Strong repulsion when close
          force.mult(-1);
          force.setMag(rageStrength * 2 / (d + 1));
        } else {
          // Attraction-repulsion cycle at medium distance
          force.setMag(rageStrength * 0.5 / (d + 1));
        }
        quadrantForces.add(force);
        
        // Add perpendicular force for chaotic orbiting
        const orbitalForce = force.copy().rotate(HALF_PI).setMag(rageStrength * 0.2 / (d + 1));
        quadrantForces.add(orbitalForce);
        
        if (d < perceptionRadius * 0.5) {
          push();
          stroke(51, 51, 51, 60 * rage);
          strokeWeight(0.5);
          line(this.position.x, this.position.y, 
               this.position.x + force.x * 10, 
               this.position.y + force.y * 10);
          pop();
        }
      }

      // MOIRAIL (♦)
      if (this.type === BOID_TYPES.MOIRAIL && other.type === BOID_TYPES.MOIRAIL) {
        const force = this.getWrappedVector(this.position, other.position);
        const strength = 0.2 * clinginess * queerFactor;
        force.setMag(strength);
        quadrantForces.add(force);
        
        // Calming effect: reduce velocity
        this.velocity.mult(0.995);
        
        if (d < perceptionRadius * 0.5) {
          push();
          stroke(0, 255, 204, 30);
          strokeWeight(0.5);
          line(this.position.x, this.position.y, 
               this.position.x + force.x * 10, 
               this.position.y + force.y * 10);
          pop();
        }
      }

      // AUSPISTICE (♣) - Mediates between kismesis pairs
      if (this.type === BOID_TYPES.AUSPISTICE) {
        // Find kismesis boids to mediate
        for (let i = 0; i < boids.length; i++) {
          for (let j = i + 1; j < boids.length; j++) {
            const boidA = boids[i];
            const boidB = boids[j];
            if (boidA.type === BOID_TYPES.KISMESIS && boidB.type === BOID_TYPES.KISMESIS) {
              const distAB = this.getWrappedDistance(boidA.position, boidB.position);
              if (distAB < perceptionRadius * 0.8 && distAB > 10) {
                // Calculate midpoint with wrapping
                const vecAB = this.getWrappedVector(boidA.position, boidB.position);
                const midpoint = p5.Vector.add(boidA.position, vecAB.mult(0.5));
                const distToMidpoint = this.getWrappedDistance(this.position, midpoint);
                
                if (distToMidpoint < perceptionRadius) {
                  // Move towards the midpoint
                  const force = this.getWrappedVector(this.position, midpoint);
                  force.setMag(0.4 * queerFactor);
                  quadrantForces.add(force);
                  
                  // Apply calming force to the kismesis pair
                  const sepA = this.getWrappedVector(boidA.position, this.position).setMag(0.2);
                  const sepB = this.getWrappedVector(boidB.position, this.position).setMag(0.2);
                  boidA.applyForce(sepA);
                  boidB.applyForce(sepB);
                  
                  if (distToMidpoint < perceptionRadius * 0.5) {
                    push();
                    stroke(255, 204, 0, 20);
                    strokeWeight(0.5);
                    line(this.position.x, this.position.y, 
                         this.position.x + force.x * 10, 
                         this.position.y + force.y * 10);
                    pop();
                  }
                }
              }
            }
          }
        }
      }
    }

    if (neighbors > 0) {
      separation.div(neighbors);
      separation.setMag(this.maxSpeed);
      separation.sub(this.velocity);
      separation.limit(this.maxForce);
      
      alignment.div(neighbors);
      alignment.setMag(this.maxSpeed);
      alignment.sub(this.velocity);
      alignment.limit(this.maxForce);
      
      cohesion.div(neighbors);
      cohesion.sub(this.position);
      cohesion.setMag(this.maxSpeed);
      cohesion.sub(this.velocity);
      cohesion.limit(this.maxForce);
    }

    // Apply forces with weights
    this.applyForce(separation.mult(1.5 + confidence * 2));
    this.applyForce(cohesion.mult(clinginess));
    this.applyForce(alignment.mult(0.8));
    this.applyForce(quadrantForces.mult(1.2));
  }
}