let flock = [];
let gravityPoint = null;
let impulsePoint = null;
let impulseFrame = 0;

let params = {
    queerness: 50,
    clinginess: 50,
    confidence: 50,
    extraversion: 50,
    rage: 20,
    boidCount: 100
};

function setup() {
    createCanvas(windowWidth, windowHeight);
    
    createBoids(params.boidCount);
    
    setupSliders();
}

function createBoids(count) {
    flock = [];
    for (let i = 0; i < count; i++) {
        let type = floor(random(4));
        flock.push(new Boid(random(width), random(height), type));
    }
}

function setupSliders() {
    document.getElementById('queerness').addEventListener('input', function(e) {
        params.queerness = parseFloat(e.target.value);
        document.getElementById('queerness-value').textContent = e.target.value;
    });
    
    document.getElementById('clinginess').addEventListener('input', function(e) {
        params.clinginess = parseFloat(e.target.value);
        document.getElementById('clinginess-value').textContent = e.target.value;
    });
    
    document.getElementById('confidence').addEventListener('input', function(e) {
        params.confidence = parseFloat(e.target.value);
        document.getElementById('confidence-value').textContent = e.target.value;
    });
    
    document.getElementById('extraversion').addEventListener('input', function(e) {
        params.extraversion = parseFloat(e.target.value);
        document.getElementById('extraversion-value').textContent = e.target.value;
    });
    
    document.getElementById('rage').addEventListener('input', function(e) {
        params.rage = parseFloat(e.target.value);
        document.getElementById('rage-value').textContent = e.target.value;
    });
    
    document.getElementById('boidCount').addEventListener('input', function(e) {
        params.boidCount = parseInt(e.target.value);
        document.getElementById('boidCount-value').textContent = e.target.value;
        createBoids(params.boidCount);
    });
}

function draw() {
    background(20, 20, 30, 25);
    
    for (let boid of flock) {
        boid.edges();
        boid.flock(flock, params);
        
        if (gravityPoint) {
            boid.applyGravity(gravityPoint, 5);
        }
        
        if (impulsePoint && frameCount - impulseFrame < 10) {
            boid.applyImpulse(impulsePoint, 150, 10);
        }
        
        boid.update();
        boid.show();
    }
    
    if (gravityPoint) {
        push();
        noFill();
        stroke(100, 255, 100, 100);
        strokeWeight(2);
        circle(gravityPoint.x, gravityPoint.y, 20);
        
        for (let i = 1; i <= 3; i++) {
            stroke(100, 255, 100, 50 - i * 10);
            circle(gravityPoint.x, gravityPoint.y, 20 + i * 15);
        }
        pop();
    }
    
    if (impulsePoint && frameCount - impulseFrame < 10) {
        push();
        noFill();
        let alpha = map(frameCount - impulseFrame, 0, 10, 255, 0);
        stroke(255, 100, 100, alpha);
        strokeWeight(3);
        let size = map(frameCount - impulseFrame, 0, 10, 20, 150);
        circle(impulsePoint.x, impulsePoint.y, size);
        pop();
    }
    
    if (frameCount - impulseFrame > 10) {
        impulsePoint = null;
    }
}

function mousePressed() {
    if (mouseButton === LEFT) {
        impulsePoint = createVector(mouseX, mouseY);
        impulseFrame = frameCount;
    } else if (mouseButton === RIGHT) {
        if (gravityPoint && p5.Vector.dist(createVector(mouseX, mouseY), gravityPoint) < 20) {
            gravityPoint = null;
        } else {
            gravityPoint = createVector(mouseX, mouseY);
        }
        return false;
    }
}

function keyPressed() {
    if (key === ' ') {
        createBoids(params.boidCount);
        gravityPoint = null;
        impulsePoint = null;
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

document.addEventListener('contextmenu', event => event.preventDefault());