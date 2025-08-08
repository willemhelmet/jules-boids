class Boid {
    constructor(x, y, type) {
        this.position = createVector(x, y);
        this.velocity = p5.Vector.random2D();
        this.velocity.setMag(random(2, 4));
        this.acceleration = createVector();
        this.maxForce = 0.2;
        this.maxSpeed = 4;
        this.r = 6;
        this.type = type;
        
        this.perception = 50;
        this.alignPerception = 50;
        this.cohesionPerception = 50;
        this.separationPerception = 25;
        
        this.relationships = new Map();
        this.relationshipCooldown = 0;
        
        this.energy = 100;
        this.mood = random(0.5, 1);
    }
    
    edges() {
        if (this.position.x > width) {
            this.position.x = 0;
        } else if (this.position.x < 0) {
            this.position.x = width;
        }
        
        if (this.position.y > height) {
            this.position.y = 0;
        } else if (this.position.y < 0) {
            this.position.y = height;
        }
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
    
    align(boids) {
        let steering = createVector();
        let total = 0;
        
        for (let other of boids) {
            let d = this.getWrappedDistance(this.position, other.position);
            if (other != this && d < this.alignPerception) {
                steering.add(other.velocity);
                total++;
            }
        }
        
        if (total > 0) {
            steering.div(total);
            steering.setMag(this.maxSpeed);
            steering.sub(this.velocity);
            steering.limit(this.maxForce);
        }
        
        return steering;
    }
    
    separation(boids) {
        let steering = createVector();
        let total = 0;
        
        for (let other of boids) {
            let d = this.getWrappedDistance(this.position, other.position);
            if (other != this && d < this.separationPerception) {
                let diff = this.getWrappedVector(other.position, this.position);
                diff.div(d * d);
                steering.add(diff);
                total++;
            }
        }
        
        if (total > 0) {
            steering.div(total);
            steering.setMag(this.maxSpeed);
            steering.sub(this.velocity);
            steering.limit(this.maxForce);
        }
        
        return steering;
    }
    
    cohesion(boids) {
        let steering = createVector();
        let total = 0;
        
        for (let other of boids) {
            let d = this.getWrappedDistance(this.position, other.position);
            if (other != this && d < this.cohesionPerception) {
                let targetPos = this.getWrappedVector(this.position, other.position);
                targetPos.add(this.position);
                steering.add(targetPos);
                total++;
            }
        }
        
        if (total > 0) {
            steering.div(total);
            steering.sub(this.position);
            steering.setMag(this.maxSpeed);
            steering.sub(this.velocity);
            steering.limit(this.maxForce);
        }
        
        return steering;
    }
    
    applyRelationshipForces(boids, params) {
        let steering = createVector();
        
        for (let other of boids) {
            if (other === this) continue;
            
            let d = this.getWrappedDistance(this.position, other.position);
            if (d < this.perception * 2) {
                let relationshipType = this.getRelationshipType(other, params);
                let force = this.getWrappedVector(this.position, other.position);
                
                switch(relationshipType) {
                    case 'matesprit':
                        force.mult(1.5 * (params.clinginess / 50));
                        steering.add(force);
                        break;
                    case 'moirail':
                        if (d < this.perception) {
                            force.mult(0.8 * (params.extraversion / 50));
                            steering.add(force);
                        }
                        break;
                    case 'kismesis':
                        if (d < this.perception * 0.7) {
                            force.mult(-1 * (params.rage / 50));
                            steering.add(force);
                        } else {
                            force.mult(0.3 * (params.rage / 100));
                            steering.add(force);
                        }
                        break;
                    case 'auspistice':
                        let mediation = sin(frameCount * 0.05 + this.position.x * 0.01);
                        force.mult(mediation * 0.5);
                        steering.add(force);
                        break;
                }
            }
        }
        
        steering.limit(this.maxForce * 2);
        return steering;
    }
    
    getRelationshipType(other, params) {
        let key = `${this.type}-${other.type}`;
        
        if (!this.relationships.has(other)) {
            if (this.relationshipCooldown <= 0) {
                let chance = params.queerness / 100;
                if (random() < chance) {
                    let types = ['matesprit', 'moirail', 'kismesis', 'auspistice'];
                    let weights = [
                        params.clinginess,
                        params.extraversion,
                        params.rage,
                        params.confidence
                    ];
                    
                    let totalWeight = weights.reduce((a, b) => a + b, 0);
                    let r = random(totalWeight);
                    let sum = 0;
                    
                    for (let i = 0; i < types.length; i++) {
                        sum += weights[i];
                        if (r < sum) {
                            this.relationships.set(other, types[i]);
                            this.relationshipCooldown = 60;
                            return types[i];
                        }
                    }
                }
            }
            return null;
        }
        
        return this.relationships.get(other);
    }
    
    applyImpulse(center, radius, strength) {
        let d = this.getWrappedDistance(this.position, center);
        if (d < radius) {
            let force = this.getWrappedVector(center, this.position);
            force.setMag(strength * (1 - d / radius));
            this.velocity.add(force);
        }
    }
    
    applyGravity(center, strength) {
        let force = this.getWrappedVector(this.position, center);
        let d = force.mag();
        if (d > 5 && d < 300) {
            force.setMag(strength / (d * 0.1));
            this.acceleration.add(force);
        }
    }
    
    flock(boids, params) {
        let alignment = this.align(boids);
        let cohesion = this.cohesion(boids);
        let separation = this.separation(boids);
        let relationships = this.applyRelationshipForces(boids, params);
        
        alignment.mult(1.5);
        cohesion.mult(1.0);
        separation.mult(2.0);
        relationships.mult(1.2);
        
        this.acceleration.add(alignment);
        this.acceleration.add(cohesion);
        this.acceleration.add(separation);
        this.acceleration.add(relationships);
    }
    
    update() {
        this.position.add(this.velocity);
        this.velocity.add(this.acceleration);
        this.velocity.limit(this.maxSpeed);
        this.acceleration.mult(0);
        
        if (this.relationshipCooldown > 0) {
            this.relationshipCooldown--;
        }
        
        this.energy = constrain(this.energy + 0.1, 0, 100);
        this.mood = constrain(this.mood + random(-0.01, 0.01), 0, 1);
    }
    
    show() {
        push();
        translate(this.position.x, this.position.y);
        rotate(this.velocity.heading());
        
        let colors = {
            0: color(255, 0, 102),
            1: color(0, 255, 204),
            2: color(51, 51, 51),
            3: color(255, 204, 0)
        };
        
        let c = colors[this.type];
        c.setAlpha(200 + this.mood * 55);
        
        strokeWeight(1);
        stroke(c);
        fill(c);
        
        beginShape();
        vertex(this.r * 2, 0);
        vertex(-this.r, this.r);
        vertex(-this.r * 0.5, 0);
        vertex(-this.r, -this.r);
        endShape(CLOSE);
        
        for (let [other, relType] of this.relationships) {
            let relColors = {
                'matesprit': color(255, 0, 102, 50),
                'moirail': color(0, 255, 204, 50),
                'kismesis': color(51, 51, 51, 50),
                'auspistice': color(255, 204, 0, 50)
            };
            
            stroke(relColors[relType]);
            strokeWeight(0.5);
            let vec = this.getWrappedVector(this.position, other.position);
            if (vec.mag() < this.perception * 2) {
                line(0, 0, vec.x * 0.2, vec.y * 0.2);
            }
        }
        
        pop();
    }
}