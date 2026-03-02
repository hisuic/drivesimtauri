import * as THREE from "three";
import { CourseSpec, CourseType, COURSE_SPECS } from "./types";

export class GameScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  private groundMesh: THREE.Mesh | null = null;
  private roadMeshes: THREE.Group | null = null;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      2000
    );
    this.camera.position.set(0, 10, 15);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(50, 100, 50);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 500;
    dirLight.shadow.camera.left = -150;
    dirLight.shadow.camera.right = 150;
    dirLight.shadow.camera.top = 150;
    dirLight.shadow.camera.bottom = -150;
    this.scene.add(dirLight);

    // Handle resize
    window.addEventListener("resize", () => {
      this.camera.aspect = container.clientWidth / container.clientHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }

  loadCourse(courseType: CourseType): void {
    const spec = COURSE_SPECS[courseType];

    // Remove old course
    if (this.groundMesh) {
      this.scene.remove(this.groundMesh);
      this.groundMesh = null;
    }
    if (this.roadMeshes) {
      this.scene.remove(this.roadMeshes);
      this.roadMeshes = null;
    }

    // Set sky color
    this.scene.background = this.getSkyColor(courseType);
    if (courseType === "snow") {
      this.scene.fog = new THREE.Fog(0xd0d0e0, 100, 400);
    } else if (courseType === "desert") {
      this.scene.fog = new THREE.Fog(0xf0e8c8, 150, 500);
    } else {
      this.scene.fog = new THREE.Fog(0x87ceeb, 150, 500);
    }

    // Ground
    const groundGeo = new THREE.PlaneGeometry(spec.width, spec.height);
    const groundMat = new THREE.MeshLambertMaterial({ color: spec.groundColor });
    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.receiveShadow = true;
    this.scene.add(this.groundMesh);

    // Road
    this.roadMeshes = this.createRoad(spec);
    this.scene.add(this.roadMeshes);
  }

  private getSkyColor(courseType: CourseType): THREE.Color {
    switch (courseType) {
      case "meadow":
        return new THREE.Color(0x87ceeb);
      case "desert":
        return new THREE.Color(0xf0e8c8);
      case "snow":
        return new THREE.Color(0xd0d0e0);
    }
  }

  private createRoad(spec: CourseSpec): THREE.Group {
    const group = new THREE.Group();
    const roadWidth = 12;
    const roadMat = new THREE.MeshLambertMaterial({ color: spec.roadColor });

    // Create a figure-8-like track using straight segments and curves
    const points = this.getTrackPoints();

    for (let i = 0; i < points.length; i++) {
      const curr = points[i];
      const next = points[(i + 1) % points.length];
      const dx = next.x - curr.x;
      const dz = next.z - curr.z;
      const length = Math.sqrt(dx * dx + dz * dz);
      const angle = Math.atan2(dx, dz);

      const segGeo = new THREE.PlaneGeometry(roadWidth, length);
      const segMesh = new THREE.Mesh(segGeo, roadMat);
      segMesh.rotation.x = -Math.PI / 2;
      segMesh.rotation.z = -angle;
      segMesh.position.set(
        (curr.x + next.x) / 2,
        0.01,
        (curr.z + next.z) / 2
      );
      segMesh.receiveShadow = true;
      group.add(segMesh);
    }

    // Add white dashed center line
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < points.length; i++) {
      const curr = points[i];
      const next = points[(i + 1) % points.length];
      const dx = next.x - curr.x;
      const dz = next.z - curr.z;
      const length = Math.sqrt(dx * dx + dz * dz);
      const angle = Math.atan2(dx, dz);
      const dashCount = Math.floor(length / 4);

      for (let d = 0; d < dashCount; d += 2) {
        const t = (d + 0.5) / dashCount;
        const dashGeo = new THREE.PlaneGeometry(0.3, length / dashCount * 0.6);
        const dashMesh = new THREE.Mesh(dashGeo, lineMat);
        dashMesh.rotation.x = -Math.PI / 2;
        dashMesh.rotation.z = -angle;
        dashMesh.position.set(
          curr.x + dx * t,
          0.02,
          curr.z + dz * t
        );
        group.add(dashMesh);
      }
    }

    return group;
  }

  getTrackPoints(): { x: number; z: number }[] {
    // Oval-ish track with some curves
    const points: { x: number; z: number }[] = [];
    const segments = 40;
    const rx = 120;
    const rz = 80;

    for (let i = 0; i < segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      // Add some variation for interest
      const wobble = Math.sin(t * 3) * 15;
      points.push({
        x: Math.cos(t) * (rx + wobble),
        z: Math.sin(t) * (rz + wobble),
      });
    }
    return points;
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
