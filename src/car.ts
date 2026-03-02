import * as THREE from "three";
import { CarSpec, CarType, CAR_SPECS } from "./types";

export class CarModel {
  mesh: THREE.Group;
  private spec: CarSpec;

  constructor(carType: CarType) {
    this.spec = CAR_SPECS[carType];
    this.mesh = this.createCarMesh();
  }

  private createCarMesh(): THREE.Group {
    const group = new THREE.Group();
    const { width, height, length, color } = this.spec;

    // Body
    const bodyGeo = new THREE.BoxGeometry(width, height * 0.5, length);
    const bodyMat = new THREE.MeshPhongMaterial({ color });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = height * 0.35;
    body.castShadow = true;
    group.add(body);

    // Cabin (top part)
    const cabinWidth = width * 0.85;
    const cabinHeight = height * 0.4;
    const cabinLength = length * 0.5;
    const cabinGeo = new THREE.BoxGeometry(cabinWidth, cabinHeight, cabinLength);
    const cabinMat = new THREE.MeshPhongMaterial({
      color: 0x222222,
      transparent: true,
      opacity: 0.8,
    });
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.y = height * 0.5 + cabinHeight * 0.3;
    cabin.position.z = -length * 0.05;
    cabin.castShadow = true;
    group.add(cabin);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12);
    const wheelMat = new THREE.MeshPhongMaterial({ color: 0x111111 });
    const wheelPositions = [
      { x: -width / 2 - 0.1, z: length * 0.3 },
      { x: width / 2 + 0.1, z: length * 0.3 },
      { x: -width / 2 - 0.1, z: -length * 0.3 },
      { x: width / 2 + 0.1, z: -length * 0.3 },
    ];
    for (const pos of wheelPositions) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(pos.x, 0.3, pos.z);
      wheel.castShadow = true;
      group.add(wheel);
    }

    // Headlights
    const lightGeo = new THREE.BoxGeometry(0.3, 0.2, 0.1);
    const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
    for (const side of [-1, 1]) {
      const headlight = new THREE.Mesh(lightGeo, lightMat);
      headlight.position.set(side * width * 0.35, height * 0.35, length * 0.5);
      group.add(headlight);
    }

    // Taillights
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    for (const side of [-1, 1]) {
      const taillight = new THREE.Mesh(lightGeo, tailMat);
      taillight.position.set(side * width * 0.35, height * 0.35, -length * 0.5);
      group.add(taillight);
    }

    return group;
  }

  updatePosition(x: number, z: number, angle: number): void {
    this.mesh.position.set(x, 0, z);
    this.mesh.rotation.y = angle;
  }
}

export class CameraController {
  private offset = new THREE.Vector3(0, 8, -15);
  private lookOffset = new THREE.Vector3(0, 2, 10);
  private smoothFactor = 0.05;

  update(camera: THREE.PerspectiveCamera, carPosition: THREE.Vector3, carAngle: number): void {
    // Compute desired camera position behind the car
    const rotatedOffset = this.offset.clone().applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      carAngle
    );
    const desiredPos = carPosition.clone().add(rotatedOffset);

    // Smooth follow
    camera.position.lerp(desiredPos, this.smoothFactor);

    // Look ahead of the car
    const lookTarget = carPosition.clone().add(
      this.lookOffset.clone().applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        carAngle
      )
    );
    camera.lookAt(lookTarget);
  }
}
