import { CarType, CourseType, CAR_SPECS, COURSE_SPECS } from "./types";

export interface MenuSelection {
  car: CarType;
  course: CourseType;
}

export function showMenu(container: HTMLElement): Promise<MenuSelection> {
  return new Promise((resolve) => {
    let selectedCar: CarType = "sedan";
    let selectedCourse: CourseType = "meadow";

    const overlay = document.createElement("div");
    overlay.id = "menu-overlay";
    overlay.innerHTML = `
      <div id="menu">
        <h1 id="menu-title">DRIVING SIMULATOR</h1>

        <div id="menu-sections">
          <div class="menu-section">
            <h2>車を選択</h2>
            <div id="car-options" class="option-grid">
              ${Object.values(CAR_SPECS)
                .map(
                  (spec) => `
                <div class="option-card ${spec.type === selectedCar ? "selected" : ""}" data-car="${spec.type}">
                  <div class="option-color" style="background:${cssColor(spec.color)}"></div>
                  <div class="option-name">${spec.nameJa}</div>
                  <div class="option-desc">${spec.description}</div>
                  <div class="option-stats">
                    <div>速度: ${"★".repeat(statStars(spec.maxSpeed, 240))}${"☆".repeat(3 - statStars(spec.maxSpeed, 240))}</div>
                    <div>加速: ${"★".repeat(statStars(spec.acceleration, 0.9))}${"☆".repeat(3 - statStars(spec.acceleration, 0.9))}</div>
                    <div>安定: ${"★".repeat(statStars(spec.grip, 0.95))}${"☆".repeat(3 - statStars(spec.grip, 0.95))}</div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>

          <div class="menu-section">
            <h2>コースを選択</h2>
            <div id="course-options" class="option-grid">
              ${Object.values(COURSE_SPECS)
                .map(
                  (spec) => `
                <div class="option-card ${spec.type === selectedCourse ? "selected" : ""}" data-course="${spec.type}">
                  <div class="option-color" style="background:${cssColor(spec.groundColor)}"></div>
                  <div class="option-name">${spec.nameJa} (${spec.name})</div>
                  <div class="option-desc">${spec.description}</div>
                  <div class="option-stats">
                    <div>摩擦: ${"★".repeat(statStars(spec.friction, 0.95))}${"☆".repeat(3 - statStars(spec.friction, 0.95))}</div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>

        <button id="start-btn">START</button>
      </div>
    `;
    container.appendChild(overlay);

    const style = document.createElement("style");
    style.id = "menu-style";
    style.textContent = `
      #menu-overlay {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100;
        font-family: 'Segoe UI', sans-serif;
        color: white;
        overflow-y: auto;
      }
      #menu {
        text-align: center;
        padding: 30px;
        max-width: 800px;
        width: 100%;
      }
      #menu-title {
        font-size: 42px;
        margin-bottom: 30px;
        letter-spacing: 4px;
        text-shadow: 0 0 20px rgba(100,150,255,0.5);
      }
      .menu-section {
        margin-bottom: 25px;
      }
      .menu-section h2 {
        font-size: 18px;
        margin-bottom: 12px;
        opacity: 0.8;
      }
      .option-grid {
        display: flex;
        gap: 12px;
        justify-content: center;
        flex-wrap: wrap;
      }
      .option-card {
        background: rgba(255,255,255,0.08);
        border: 2px solid rgba(255,255,255,0.15);
        border-radius: 10px;
        padding: 15px;
        width: 180px;
        cursor: pointer;
        transition: all 0.2s;
        text-align: left;
      }
      .option-card:hover {
        background: rgba(255,255,255,0.15);
        border-color: rgba(255,255,255,0.4);
      }
      .option-card.selected {
        background: rgba(100,150,255,0.2);
        border-color: #6496ff;
        box-shadow: 0 0 15px rgba(100,150,255,0.3);
      }
      .option-color {
        width: 100%;
        height: 40px;
        border-radius: 6px;
        margin-bottom: 8px;
      }
      .option-name {
        font-size: 16px;
        font-weight: bold;
        margin-bottom: 4px;
      }
      .option-desc {
        font-size: 12px;
        opacity: 0.6;
        margin-bottom: 6px;
      }
      .option-stats {
        font-size: 12px;
        opacity: 0.8;
      }
      #start-btn {
        margin-top: 25px;
        padding: 14px 60px;
        font-size: 22px;
        font-weight: bold;
        letter-spacing: 3px;
        background: linear-gradient(135deg, #3366cc, #6496ff);
        border: none;
        border-radius: 8px;
        color: white;
        cursor: pointer;
        transition: all 0.2s;
      }
      #start-btn:hover {
        transform: scale(1.05);
        box-shadow: 0 0 20px rgba(100,150,255,0.5);
      }
    `;
    container.appendChild(style);

    // Event handlers
    overlay.querySelectorAll("[data-car]").forEach((el) => {
      el.addEventListener("click", () => {
        selectedCar = (el as HTMLElement).dataset.car as CarType;
        overlay.querySelectorAll("[data-car]").forEach((e) => e.classList.remove("selected"));
        el.classList.add("selected");
      });
    });

    overlay.querySelectorAll("[data-course]").forEach((el) => {
      el.addEventListener("click", () => {
        selectedCourse = (el as HTMLElement).dataset.course as CourseType;
        overlay.querySelectorAll("[data-course]").forEach((e) => e.classList.remove("selected"));
        el.classList.add("selected");
      });
    });

    document.getElementById("start-btn")!.addEventListener("click", () => {
      overlay.remove();
      document.getElementById("menu-style")?.remove();
      resolve({ car: selectedCar, course: selectedCourse });
    });
  });
}

function cssColor(hex: number): string {
  return "#" + hex.toString(16).padStart(6, "0");
}

function statStars(value: number, max: number): number {
  const ratio = value / max;
  if (ratio > 0.8) return 3;
  if (ratio > 0.5) return 2;
  return 1;
}
