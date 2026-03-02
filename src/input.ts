import { InputState } from "./types";

export class InputManager {
  private keys: Set<string> = new Set();

  constructor() {
    window.addEventListener("keydown", (e) => {
      this.keys.add(e.key.toLowerCase());
      // Prevent arrow keys from scrolling
      if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
    // Clear keys on focus loss
    window.addEventListener("blur", () => {
      this.keys.clear();
    });
  }

  getInput(): InputState {
    return {
      accelerate: this.keys.has("w") || this.keys.has("arrowup"),
      brake: this.keys.has("s") || this.keys.has("arrowdown"),
      steer_left: this.keys.has("a") || this.keys.has("arrowleft"),
      steer_right: this.keys.has("d") || this.keys.has("arrowright"),
    };
  }

  isEscapePressed(): boolean {
    return this.keys.has("escape");
  }
}
