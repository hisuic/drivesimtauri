import { showMenu } from "./menu";
import { Game } from "./game";

async function main() {
  const app = document.getElementById("app")!;

  const startGame = async () => {
    const selection = await showMenu(app);

    const game = new Game(app, selection.car, selection.course, () => {
      // On exit, show menu again
      startGame();
    });

    await game.start();
  };

  await startGame();
}

main().catch(console.error);
