import { VehicleState } from "./types";

export class HUD {
  private container: HTMLElement;
  private speedEl: HTMLElement;
  private minimap: HTMLCanvasElement;
  private minimapCtx: CanvasRenderingContext2D;
  private trackPoints: { x: number; z: number }[];

  constructor(container: HTMLElement, trackPoints: { x: number; z: number }[]) {
    this.container = container;
    this.trackPoints = trackPoints;

    // HUD overlay
    const hud = document.createElement("div");
    hud.id = "hud";
    hud.innerHTML = `
      <div id="speed-display">
        <span id="speed-value">0</span>
        <span id="speed-unit">km/h</span>
      </div>
      <canvas id="minimap" width="160" height="160"></canvas>
      <div id="controls-hint">
        WASD / 矢印キー: 操作　ESC: メニュー
      </div>
    `;
    container.appendChild(hud);

    const style = document.createElement("style");
    style.textContent = `
      #hud {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        pointer-events: none;
        font-family: 'Segoe UI', sans-serif;
      }
      #speed-display {
        position: absolute;
        bottom: 30px;
        right: 30px;
        background: rgba(0,0,0,0.6);
        border-radius: 12px;
        padding: 12px 20px;
        color: white;
        text-align: center;
      }
      #speed-value {
        font-size: 48px;
        font-weight: bold;
        display: block;
      }
      #speed-unit {
        font-size: 14px;
        opacity: 0.7;
      }
      #minimap {
        position: absolute;
        bottom: 30px;
        left: 30px;
        background: rgba(0,0,0,0.5);
        border-radius: 8px;
        border: 2px solid rgba(255,255,255,0.3);
      }
      #controls-hint {
        position: absolute;
        top: 15px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0,0,0,0.4);
        color: white;
        padding: 6px 16px;
        border-radius: 6px;
        font-size: 13px;
        opacity: 0.7;
      }
    `;
    container.appendChild(style);

    this.speedEl = document.getElementById("speed-value")!;
    this.minimap = document.getElementById("minimap") as HTMLCanvasElement;
    this.minimapCtx = this.minimap.getContext("2d")!;
  }

  update(state: VehicleState): void {
    // Speed display (convert internal speed to km/h-like display)
    const displaySpeed = Math.abs(Math.round(state.speed * 3.6));
    this.speedEl.textContent = String(displaySpeed);

    // Minimap
    this.drawMinimap(state);
  }

  private drawMinimap(state: VehicleState): void {
    const ctx = this.minimapCtx;
    const w = this.minimap.width;
    const h = this.minimap.height;
    const scale = 0.55;

    ctx.clearRect(0, 0, w, h);

    // Draw track
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= this.trackPoints.length; i++) {
      const p = this.trackPoints[i % this.trackPoints.length];
      const mx = w / 2 + p.x * scale;
      const my = h / 2 + p.z * scale;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();

    // Draw car position
    const cx = w / 2 + state.x * scale;
    const cy = h / 2 + state.y * scale;
    ctx.fillStyle = "#ff4444";
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Direction indicator
    ctx.strokeStyle = "#ff4444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.sin(state.angle) * 8,
      cy - Math.cos(state.angle) * 8
    );
    ctx.stroke();
  }

  destroy(): void {
    const hud = document.getElementById("hud");
    if (hud) hud.remove();
  }
}
