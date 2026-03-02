use serde::{Deserialize, Serialize};
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VehicleState {
    pub x: f64,
    pub y: f64,
    pub angle: f64,
    pub speed: f64,
    pub steering: f64,
    pub angular_velocity: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct InputState {
    pub accelerate: bool,
    pub brake: bool,
    pub steer_left: bool,
    pub steer_right: bool,
}

#[derive(Debug, Clone)]
pub struct CarParams {
    pub max_speed: f64,
    pub acceleration: f64,
    pub brake_force: f64,
    pub grip: f64,
    pub steering_speed: f64,
    pub max_steering: f64,
}

#[derive(Debug, Clone)]
pub struct CourseParams {
    pub friction: f64,
    pub boundary_radius: f64,
}

pub struct PhysicsEngine {
    pub state: VehicleState,
    pub car: CarParams,
    pub course: CourseParams,
}

impl PhysicsEngine {
    pub fn new(car: CarParams, course: CourseParams, x: f64, y: f64) -> Self {
        Self {
            state: VehicleState {
                x,
                y,
                angle: 0.0,
                speed: 0.0,
                steering: 0.0,
                angular_velocity: 0.0,
            },
            car,
            course,
        }
    }

    pub fn tick(&mut self, input: &InputState, dt: f64) -> VehicleState {
        let dt = dt.min(0.05); // Safety cap

        // Steering
        let steer_input = if input.steer_left {
            1.0
        } else if input.steer_right {
            -1.0
        } else {
            0.0
        };

        // Steer towards target
        let target_steering = steer_input * self.car.max_steering;
        let steer_diff = target_steering - self.state.steering;
        let steer_change = steer_diff.signum() * self.car.steering_speed * dt;
        if steer_diff.abs() < steer_change.abs() {
            self.state.steering = target_steering;
        } else {
            self.state.steering += steer_change;
        }

        // Return steering to center when no input
        if steer_input == 0.0 {
            let return_speed = self.car.steering_speed * 1.5 * dt;
            if self.state.steering.abs() < return_speed {
                self.state.steering = 0.0;
            } else {
                self.state.steering -= self.state.steering.signum() * return_speed;
            }
        }

        // Acceleration / braking
        if input.accelerate {
            self.state.speed += self.car.acceleration * 30.0 * dt;
        }
        if input.brake {
            if self.state.speed > 0.5 {
                self.state.speed -= self.car.brake_force * 40.0 * dt;
            } else {
                // Allow reverse
                self.state.speed -= self.car.acceleration * 15.0 * dt;
            }
        }

        // Speed limits
        let max_speed = self.car.max_speed / 3.6; // km/h to m/s
        let min_speed = -max_speed * 0.3;
        self.state.speed = self.state.speed.clamp(min_speed, max_speed);

        // Friction (deceleration when not accelerating)
        if !input.accelerate && !input.brake {
            let friction_decel = self.course.friction * 8.0 * dt;
            if self.state.speed.abs() < friction_decel {
                self.state.speed = 0.0;
            } else {
                self.state.speed -= self.state.speed.signum() * friction_decel;
            }
        }

        // Turning - based on speed and steering
        let speed_factor = (self.state.speed.abs() / 5.0).min(1.0);
        let turn_rate = self.state.steering * speed_factor * 2.5;

        // Grip affects how well the car follows steering
        let effective_grip = self.car.grip * self.course.friction;
        let target_angular = turn_rate * effective_grip;

        // Angular velocity with inertia (drift effect)
        let angular_diff = target_angular - self.state.angular_velocity;
        let angular_lerp = (effective_grip * 5.0 * dt).min(1.0);
        self.state.angular_velocity += angular_diff * angular_lerp;

        // When grip is low, add some drift
        if effective_grip < 0.6 && self.state.speed.abs() > 10.0 {
            // Drift: angular velocity persists more
            let drift_factor = 1.0 - effective_grip;
            self.state.angular_velocity *= 1.0 - (drift_factor * 0.3 * dt);
        }

        // Update angle
        self.state.angle += self.state.angular_velocity * dt;

        // Update position
        self.state.x += self.state.angle.sin() * self.state.speed * dt;
        self.state.y += self.state.angle.cos() * self.state.speed * dt;

        // Boundary enforcement (soft)
        let dist = (self.state.x * self.state.x + self.state.y * self.state.y).sqrt();
        let boundary = self.course.boundary_radius;
        if dist > boundary {
            let push = (dist - boundary) * 0.1;
            let nx = self.state.x / dist;
            let ny = self.state.y / dist;
            self.state.x -= nx * push;
            self.state.y -= ny * push;
            // Slow down when hitting boundary
            self.state.speed *= 0.95;
        }

        self.state.clone()
    }
}

pub fn get_car_params(car_type: &str) -> CarParams {
    match car_type {
        "sedan" => CarParams {
            max_speed: 180.0,
            acceleration: 0.6,
            brake_force: 0.7,
            grip: 0.9,
            steering_speed: 3.0,
            max_steering: 0.8,
        },
        "sports" => CarParams {
            max_speed: 240.0,
            acceleration: 0.9,
            brake_force: 0.85,
            grip: 0.65,
            steering_speed: 3.5,
            max_steering: 0.9,
        },
        "suv" => CarParams {
            max_speed: 140.0,
            acceleration: 0.4,
            brake_force: 0.6,
            grip: 0.95,
            steering_speed: 2.5,
            max_steering: 0.7,
        },
        _ => get_car_params("sedan"),
    }
}

pub fn get_course_params(course_type: &str) -> CourseParams {
    match course_type {
        "meadow" => CourseParams {
            friction: 0.95,
            boundary_radius: 200.0,
        },
        "desert" => CourseParams {
            friction: 0.7,
            boundary_radius: 200.0,
        },
        "snow" => CourseParams {
            friction: 0.45,
            boundary_radius: 200.0,
        },
        _ => get_course_params("meadow"),
    }
}

// Global physics engine state
pub static ENGINE: Mutex<Option<PhysicsEngine>> = Mutex::new(None);
