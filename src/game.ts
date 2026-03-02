import { invoke } from "@tauri-apps/api/core";
import { GameScene } from "./scene";
import { CarModel, CameraController } from "./car";
import { InputManager } from "./input";
import { HUD } from "./hud";
import {
  CarType,
  CourseType,
  VehicleState,
  InputState,
  PhysicsResult,
  CAR_SPECS,
  COURSE_SPECS,
} from "./types";

export class Game {
  private scene: GameScene;
  private car: CarModel;
  private cameraCtrl: CameraController;
  private input: InputManager;
  private hud: HUD;
  private container: HTMLElement;

  private carType: CarType;
  private courseType: CourseType;
  private vehicleState: VehicleState;
  private running = false;
  private lastTime = 0;
  private onExit: () => void;

  constructor(
    container: HTMLElement,
    carType: CarType,
    courseType: CourseType,
    onExit: () => void
  ) {
    this.container = container;
    this.carType = carType;
    this.courseType = courseType;
    this.onExit = onExit;

    // Initialize scene
    this.scene = new GameScene(container);
    this.scene.loadCourse(courseType);

    // Initialize car
    this.car = new CarModel(carType);
    this.scene.scene.add(this.car.mesh);

    // Camera
    this.cameraCtrl = new CameraController();

    // Input
    this.input = new InputManager();

    // HUD
    const trackPoints = this.scene.getTrackPoints();
    this.hud = new HUD(container, trackPoints);

    // Initial vehicle state
    this.vehicleState = {
      x: trackPoints[0].x,
      y: trackPoints[0].z,
      angle: 0,
      speed: 0,
      steering: 0,
      angular_velocity: 0,
    };
  }

  async start(): Promise<void> {
    // Initialize physics on Rust side
    await invoke("init_vehicle", {
      carType: this.carType,
      courseType: this.courseType,
      x: this.vehicleState.x,
      y: this.vehicleState.y,
    });

    this.running = true;
    this.lastTime = performance.now();
    this.loop();
  }

  private loop = (): void => {
    if (!this.running) return;

    requestAnimationFrame(this.loop);

    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05); // cap at 50ms
    this.lastTime = now;

    // Check escape
    if (this.input.isEscapePressed()) {
      this.stop();
      return;
    }

    // Get input
    const input = this.input.getInput();

    // Call physics tick
    this.physicsTick(input, dt);

    // Update 3D
    this.car.updatePosition(
      this.vehicleState.x,
      this.vehicleState.y,
      this.vehicleState.angle
    );

    // Update camera
    this.cameraCtrl.update(
      this.scene.camera,
      this.car.mesh.position,
      this.vehicleState.angle
    );

    // Update HUD
    this.hud.update(this.vehicleState);

    // Render
    this.scene.render();
  };

  private async physicsTick(input: InputState, dt: number): Promise<void> {
    try {
      const result: PhysicsResult = await invoke("physics_tick", {
        input,
        dt,
      });
      this.vehicleState.x = result.x;
      this.vehicleState.y = result.y;
      this.vehicleState.angle = result.angle;
      this.vehicleState.speed = result.speed;
      this.vehicleState.steering = result.steering;
      this.vehicleState.angular_velocity = result.angular_velocity;
    } catch (e) {
      console.error("Physics tick error:", e);
    }
  }

  stop(): void {
    this.running = false;
    this.hud.destroy();
    // Remove renderer
    this.scene.renderer.domElement.remove();
    this.scene.renderer.dispose();
    this.onExit();
  }
}
