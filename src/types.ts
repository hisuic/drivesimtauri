export type CarType = "sedan" | "sports" | "suv";
export type CourseType = "meadow" | "desert" | "snow";

export interface CarSpec {
  type: CarType;
  name: string;
  nameJa: string;
  maxSpeed: number;
  acceleration: number;
  grip: number;
  color: number;
  width: number;
  height: number;
  length: number;
  description: string;
}

export interface CourseSpec {
  type: CourseType;
  name: string;
  nameJa: string;
  friction: number;
  groundColor: number;
  roadColor: number;
  description: string;
  width: number;
  height: number;
}

export interface VehicleState {
  x: number;
  y: number;
  angle: number;
  speed: number;
  steering: number;
  angular_velocity: number;
}

export interface InputState {
  accelerate: boolean;
  brake: boolean;
  steer_left: boolean;
  steer_right: boolean;
}

export interface PhysicsResult {
  x: number;
  y: number;
  angle: number;
  speed: number;
  steering: number;
  angular_velocity: number;
}

export const CAR_SPECS: Record<CarType, CarSpec> = {
  sedan: {
    type: "sedan",
    name: "Sedan",
    nameJa: "セダン",
    maxSpeed: 180,
    acceleration: 0.6,
    grip: 0.9,
    color: 0x3366cc,
    width: 1.8,
    height: 1.4,
    length: 4.5,
    description: "バランス型 - 安定した走行",
  },
  sports: {
    type: "sports",
    name: "Sports Car",
    nameJa: "スポーツカー",
    maxSpeed: 240,
    acceleration: 0.9,
    grip: 0.65,
    color: 0xcc3333,
    width: 1.9,
    height: 1.2,
    length: 4.2,
    description: "高速型 - ドリフトしやすい",
  },
  suv: {
    type: "suv",
    name: "SUV",
    nameJa: "SUV",
    maxSpeed: 140,
    acceleration: 0.4,
    grip: 0.95,
    color: 0x339933,
    width: 2.0,
    height: 1.8,
    length: 4.8,
    description: "安定型 - 遅いが安定",
  },
};

export const COURSE_SPECS: Record<CourseType, CourseSpec> = {
  meadow: {
    type: "meadow",
    name: "Meadow",
    nameJa: "草原",
    friction: 0.95,
    groundColor: 0x4a8c3f,
    roadColor: 0x666666,
    description: "緑の平原、グリップ良好",
    width: 500,
    height: 500,
  },
  desert: {
    type: "desert",
    name: "Desert",
    nameJa: "砂漠",
    friction: 0.7,
    groundColor: 0xc4a35a,
    roadColor: 0x8b7355,
    description: "砂地、滑りやすい",
    width: 500,
    height: 500,
  },
  snow: {
    type: "snow",
    name: "Snow",
    nameJa: "雪原",
    friction: 0.45,
    groundColor: 0xe8e8f0,
    roadColor: 0xaaaabc,
    description: "氷、非常に滑る",
    width: 500,
    height: 500,
  },
};
