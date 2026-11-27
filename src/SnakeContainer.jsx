"use client";

import { useScreen } from "./context/ScreenContext";
import { useSnakeGame, SnakeDesktop, SnakeMobile } from "./Snake";

export default function SnakeContainer() {
  const isMobile = useScreen();
  const game = useSnakeGame();

  return isMobile ? (
    <div className="h-dvh w-full overflow-hidden">
      <SnakeMobile game={game} />
    </div>
  ) : (
    <div className="h-dvh w-full overflow-hidden">
      <SnakeDesktop game={game} />
    </div>
  );
}
