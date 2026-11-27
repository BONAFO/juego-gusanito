
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./Snake.css";

const GRID_SIZE = 20;
const BOARD_SIZE = 400;
const GAME_SPEED = 115;

const INITIAL_SNAKE = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];

const INITIAL_DIRECTION = { x: 1, y: 0 };

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

const MONSTERS = [
  {
    id: 1,
    name: "Nombre del virus",
    image: "/enemy/test/1.png",
    objective: 20,
  },
  {
    id: 2,
    name: "Nombre del virus",
    image: "/enemy/test/2.png",
    objective: 50,
  },
];

function createFood(snake) {
  let food;

  do {
    food = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (
    snake.some((segment) => segment.x === food.x && segment.y === food.y)
  );

  return food;
}

function drawVirus(context, x, y, cellSize) {
  const centerX = x * cellSize + cellSize / 2;
  const centerY = y * cellSize + cellSize / 2;
  const radius = cellSize * 0.23;
  const spikeCount = 10;

  context.save();
  context.translate(centerX, centerY);

  context.strokeStyle = "#a9c3d0";
  context.lineWidth = 1.8;
  context.lineCap = "round";

  for (let i = 0; i < spikeCount; i++) {
    const angle = (Math.PI * 2 * i) / spikeCount;

    context.beginPath();
    context.moveTo(
      Math.cos(angle) * radius * 0.82,
      Math.sin(angle) * radius * 0.82,
    );
    context.lineTo(
      Math.cos(angle) * radius * 1.45,
      Math.sin(angle) * radius * 1.45,
    );
    context.stroke();

    context.beginPath();
    context.arc(
      Math.cos(angle) * radius * 1.45,
      Math.sin(angle) * radius * 1.45,
      1.4,
      0,
      Math.PI * 2,
    );
    context.fillStyle = "#d7e8ee";
    context.fill();
  }

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fillStyle = "#91adbb";
  context.shadowColor = "rgba(174, 213, 229, 0.55)";
  context.shadowBlur = 10;
  context.fill();

  context.shadowBlur = 0;
  context.fillStyle = "rgba(231, 243, 247, 0.8)";

  context.beginPath();
  context.arc(-radius * 0.25, -radius * 0.18, 1.5, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.arc(radius * 0.3, radius * 0.2, 1.2, 0, Math.PI * 2);
  context.fill();

  context.restore();
}

function drawOrganism(context, snake, cellSize, direction) {
  if (!snake.length) return;

  const time = Date.now() / 180;
  const points = snake.map((segment, index) => {
    const previous = snake[Math.max(0, index - 1)];
    const next = snake[Math.min(snake.length - 1, index + 1)];

    const dx = previous.x - next.x;
    const dy = previous.y - next.y;
    const length = Math.hypot(dx, dy) || 1;

    const normalX = -dy / length;
    const normalY = dx / length;
    const sway = Math.sin(time - index * 0.72) * Math.min(2.4, index * 0.12);

    return {
      x: segment.x * cellSize + cellSize / 2 + normalX * sway,
      y: segment.y * cellSize + cellSize / 2 + normalY * sway,
    };
  });

  if (points.length > 1) {
    context.save();

    context.beginPath();
    context.moveTo(points[points.length - 1].x, points[points.length - 1].y);

    for (let i = points.length - 2; i >= 0; i--) {
      const current = points[i];
      const previous = points[i + 1];

      const midX = (current.x + previous.x) / 2;
      const midY = (current.y + previous.y) / 2;

      context.quadraticCurveTo(
        previous.x,
        previous.y,
        midX,
        midY,
      );
    }

    context.lineTo(points[0].x, points[0].y);

    const tailGradient = context.createLinearGradient(
      points[points.length - 1].x,
      points[points.length - 1].y,
      points[0].x,
      points[0].y,
    );

    tailGradient.addColorStop(0, "rgba(222, 237, 243, 0.28)");
    tailGradient.addColorStop(0.45, "rgba(239, 247, 250, 0.72)");
    tailGradient.addColorStop(1, "#ffffff");

    context.strokeStyle = tailGradient;
    context.lineWidth = Math.max(1.2, cellSize * 0.13);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.shadowColor = "rgba(219, 240, 248, 0.5)";
    context.shadowBlur = 5;
    context.stroke();

    context.restore();
  }

  const head = points[0];
  const angle = Math.atan2(direction.y, direction.x);

  context.save();
  context.translate(head.x, head.y);
  context.rotate(angle);

  context.shadowColor = "rgba(235, 248, 252, 0.65)";
  context.shadowBlur = 9;

  const headGradient = context.createLinearGradient(
    -cellSize * 0.2,
    0,
    cellSize * 0.2,
    0,
  );

  headGradient.addColorStop(0, "#dceaf0");
  headGradient.addColorStop(0.45, "#ffffff");
  headGradient.addColorStop(1, "#edf6f9");

  context.fillStyle = headGradient;
  context.beginPath();
  context.ellipse(
    0,
    0,
    cellSize * 0.34,
    cellSize * 0.25,
    0,
    0,
    Math.PI * 2,
  );
  context.fill();

  context.shadowBlur = 0;

  context.fillStyle = "rgba(178, 205, 216, 0.75)";
  context.beginPath();
  context.ellipse(
    cellSize * 0.13,
    -cellSize * 0.07,
    cellSize * 0.045,
    cellSize * 0.035,
    0,
    0,
    Math.PI * 2,
  );
  context.fill();

  context.restore();
}

function useSnakeGame({ mobile = false } = {}) {
  const canvasRef = useRef(null);
  const snakeRef = useRef(INITIAL_SNAKE);
  const foodRef = useRef({ x: 14, y: 10 });
  const directionRef = useRef(INITIAL_DIRECTION);
  const nextDirectionRef = useRef(INITIAL_DIRECTION);
  const swipeStartRef = useRef(null);

  const scoreRef = useRef(0);
  const monsterIndexRef = useRef(0);
  const monsterDefeatedRef = useRef(false);
  const monsterTimeoutRef = useRef(null);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 14, y: 10 });
  const [score, setScore] = useState(0);
  const [monsterIndex, setMonsterIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState("");

  const monster = MONSTERS[monsterIndex] || null;

  const progress = monster
    ? Math.min(100, (score / monster.objective) * 100)
    : 100;

  const resetGame = useCallback(() => {
    if (monsterTimeoutRef.current) {
      window.clearTimeout(monsterTimeoutRef.current);
      monsterTimeoutRef.current = null;
    }

    scoreRef.current = 0;
    monsterDefeatedRef.current = false;
    monsterIndexRef.current = 0;

    const initialSnake = INITIAL_SNAKE.map((segment) => ({ ...segment }));
    const initialFood = createFood(initialSnake);

    snakeRef.current = initialSnake;
    foodRef.current = initialFood;
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;

    setSnake(initialSnake);
    setFood(initialFood);
    setScore(0);
    setMonsterIndex(0);
    setGameOver(false);
    setMessage("");
  }, []);

  const startGame = useCallback(async () => {
    resetGame();
    setStarted(true);

    if (mobile) {
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }

        if (screen.orientation?.lock) {
          await screen.orientation.lock("landscape");
        }
      } catch {}
    }
  }, [mobile, resetGame]);

  const changeDirection = useCallback((direction) => {
    const current = directionRef.current;

    if (current.x + direction.x === 0 && current.y + direction.y === 0) {
      return;
    }

    nextDirectionRef.current = direction;
  }, []);

  const handleSwipeStart = useCallback((event) => {
    const touch = event.touches?.[0];

    if (!touch) return;

    swipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
    };
  }, []);

  const handleSwipeEnd = useCallback(
    (event) => {
      if (!swipeStartRef.current) return;

      const touch = event.changedTouches?.[0];

      if (!touch) return;

      const deltaX = touch.clientX - swipeStartRef.current.x;
      const deltaY = touch.clientY - swipeStartRef.current.y;

      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 20) {
        swipeStartRef.current = null;
        return;
      }

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        changeDirection(
          deltaX > 0 ? DIRECTIONS.ArrowRight : DIRECTIONS.ArrowLeft,
        );
      } else {
        changeDirection(
          deltaY > 0 ? DIRECTIONS.ArrowDown : DIRECTIONS.ArrowUp,
        );
      }

      swipeStartRef.current = null;
    },
    [changeDirection],
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      const direction = DIRECTIONS[event.key] || DIRECTIONS[key];

      if (direction) {
        event.preventDefault();
        changeDirection(direction);
      }

      if (gameOver && key === "enter") {
        startGame();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [changeDirection, gameOver, startGame]);

  useEffect(() => {
    if (!started || gameOver) return;

    const interval = window.setInterval(() => {
      const currentSnake = snakeRef.current;
      const direction = nextDirectionRef.current;

      directionRef.current = direction;

      const head = {
        x: currentSnake[0].x + direction.x,
        y: currentSnake[0].y + direction.y,
      };

      const hitWall =
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE;

      const hitBody = currentSnake
        .slice(0, -1)
        .some((segment) => segment.x === head.x && segment.y === head.y);

      if (hitWall || hitBody) {
        setGameOver(true);
        setStarted(false);
        return;
      }

      const ateFood =
        head.x === foodRef.current.x && head.y === foodRef.current.y;

      const nextSnake = [head, ...currentSnake];

      if (!ateFood) {
        nextSnake.pop();
      } else {
        const nextFood = createFood(nextSnake);

        foodRef.current = nextFood;
        setFood(nextFood);

        if (!monsterDefeatedRef.current && MONSTERS[monsterIndexRef.current]) {
          const nextScore = scoreRef.current + 10;
          const currentMonster = MONSTERS[monsterIndexRef.current];

          scoreRef.current = nextScore;
          setScore(nextScore);

          if (nextScore >= currentMonster.objective) {
            monsterDefeatedRef.current = true;
            setMessage("¡OBJETIVO COMPLETADO!");

            monsterTimeoutRef.current = window.setTimeout(() => {
              const nextMonsterIndex = monsterIndexRef.current + 1;

              monsterIndexRef.current = nextMonsterIndex;

              setMonsterIndex(nextMonsterIndex);
              setMessage("");

              if (nextMonsterIndex < MONSTERS.length) {
                monsterDefeatedRef.current = false;
              }

              monsterTimeoutRef.current = null;
            }, 900);
          }
        }
      }

      snakeRef.current = nextSnake;
      setSnake(nextSnake);
    }, GAME_SPEED);

    return () => window.clearInterval(interval);
  }, [started, gameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const context = canvas.getContext("2d");
    const cellSize = BOARD_SIZE / GRID_SIZE;

    context.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    context.fillStyle = "#101a22";
    context.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    context.strokeStyle = "rgba(153, 185, 201, 0.09)";
    context.lineWidth = 1;

    for (let i = 0; i <= GRID_SIZE; i++) {
      const position = i * cellSize;

      context.beginPath();
      context.moveTo(position, 0);
      context.lineTo(position, BOARD_SIZE);
      context.stroke();

      context.beginPath();
      context.moveTo(0, position);
      context.lineTo(BOARD_SIZE, position);
      context.stroke();
    }

    drawVirus(context, food.x, food.y, cellSize);
    drawOrganism(context, snake, cellSize, directionRef.current);
  }, [snake, food]);

  useEffect(() => {
    return () => {
      if (monsterTimeoutRef.current) {
        window.clearTimeout(monsterTimeoutRef.current);
      }
    };
  }, []);

  return {
    canvasRef,
    score,
    monster,
    monsterIndex,
    totalMonsters: MONSTERS.length,
    progress,
    started,
    gameOver,
    message,
    startGame,
    changeDirection,
    handleSwipeStart,
    handleSwipeEnd,
  };
}

export function SnakeDesktop() {
  const game = useSnakeGame();
  const [fullscreenPrompt, setFullscreenPrompt] = useState(false);

  const handleStart = async () => {
    try {
      if (!document.fullscreenElement) {
        if (!document.documentElement.requestFullscreen) {
          throw new Error("Fullscreen no disponible");
        }

        await document.documentElement.requestFullscreen();
      }

      setFullscreenPrompt(false);
      game.startGame();
    } catch {
      setFullscreenPrompt(true);
    }
  };

  return (
    <section className="snake-page snake-desktop">
      <div className="snake-desktop-layout">
        <div className="snake-game-column">
          <div className="snake-stats-panel">
            <div className="snake-stats-row">
              <div className="snake-stat">
                <span className="snake-stat-label">OBJETIVO</span>
                <strong>
                  {game.score} / {game.monster?.objective ?? "—"}
                </strong>
              </div>

              <div className="snake-stat-divider" />

              <div className="snake-stat">
                <span className="snake-stat-label">OBJETIVOS</span>
                <strong>
                  {Math.min(game.monsterIndex + 1, game.totalMonsters)} /{" "}
                  {game.totalMonsters}
                </strong>
              </div>
            </div>

            <div
              className="snake-vial"
              role="progressbar"
              aria-label="Progreso del objetivo"
              aria-valuenow={game.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="snake-vial-liquid"
                style={{ width: `${game.progress}%` }}
              />
              <span className="snake-vial-neck" />
            </div>
          </div>

          <div className="snake-board-frame">
            <div className="snake-canvas-wrap">
              <canvas
                ref={game.canvasRef}
                width={BOARD_SIZE}
                height={BOARD_SIZE}
                className="snake-canvas"
              />

              {!game.started && (
                <div className="snake-board-overlay">
                  {fullscreenPrompt ? (
                    <>
                      <h2>PANTALLA COMPLETA</h2>
                      <p>
                        Para disfrutar correctamente del juego, activá la
                        pantalla completa del navegador.
                      </p>
                      <button
                        className="snake-primary-button"
                        onClick={handleStart}
                      >
                        INTENTAR DE NUEVO
                      </button>
                      <button
                        className="snake-fullscreen-secondary"
                        onClick={() => {
                          setFullscreenPrompt(false);
                          game.startGame();
                        }}
                      >
                        CONTINUAR SIN PANTALLA COMPLETA
                      </button>
                    </>
                  ) : (
                    <>
                      <h2>{game.gameOver ? "GAME OVER" : "VIRUS HUNT"}</h2>
                      <button
                        className="snake-primary-button"
                        onClick={handleStart}
                      >
                        {game.gameOver ? "VOLVER A JUGAR" : "COMENZAR"}
                      </button>
                    </>
                  )}
                </div>
              )}

              {game.message && (
                <div className="snake-game-message">{game.message}</div>
              )}
            </div>
          </div>

          <div className="snake-desktop-controls">
            <span className="snake-control-label">MOVIMIENTO</span>
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd>
            <span className="snake-control-separator">/</span>
            <kbd>↑</kbd>
            <kbd>←</kbd>
            <kbd>↓</kbd>
            <kbd>→</kbd>
          </div>
        </div>

        <aside className="snake-monster-column">
          <div className="snake-monster-display">
            {game.monster ? (
              <img
                key={game.monster.id}
                src={game.monster.image}
                alt={game.monster.name}
                className="snake-monster-image snake-desktop-monster-image"
              />
            ) : (
              <div className="snake-empty-monster">
                <span className="snake-empty-symbol">+</span>
                <h2>COMING SOON</h2>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

export function SnakeMobile() {
  const game = useSnakeGame({ mobile: true });

  const isPortrait =
    typeof window !== "undefined" &&
    window.matchMedia("(orientation: portrait)").matches;

  return (
    <section className="snake-page snake-mobile">
      <div className="snake-mobile-frame">
        <div className="snake-mobile-game-column">
          <header className="snake-mobile-header">
            <span className="snake-brand-mark">+</span>
            <div>
              <span className="snake-eyebrow">CLINICAL WING</span>
              <h1>VIRUS HUNT</h1>
            </div>
          </header>

          <div className="snake-mobile-stats">
            <div className="snake-stats-row">
              <div className="snake-stat">
                <span className="snake-stat-label">OBJETIVO</span>
                <strong>
                  {game.score} / {game.monster?.objective ?? "—"}
                </strong>
              </div>

              <div className="snake-stat-divider" />

              <div className="snake-stat">
                <span className="snake-stat-label">OBJETIVOS</span>
                <strong>
                  {Math.min(game.monsterIndex + 1, game.totalMonsters)} /{" "}
                  {game.totalMonsters}
                </strong>
              </div>
            </div>

            <div
              className="snake-vial"
              role="progressbar"
              aria-label="Progreso del objetivo"
              aria-valuenow={game.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="snake-vial-liquid"
                style={{ width: `${game.progress}%` }}
              />
              <span className="snake-vial-neck" />
            </div>
          </div>

          <div className="snake-board-frame snake-mobile-board">
            <div className="snake-canvas-wrap">
              <canvas
                ref={game.canvasRef}
                width={BOARD_SIZE}
                height={BOARD_SIZE}
                className="snake-canvas"
                onTouchStart={game.handleSwipeStart}
                onTouchEnd={game.handleSwipeEnd}
              />

              {!game.started && (
                <div className="snake-board-overlay">
                  <span className="snake-overlay-ornament">+</span>
                  <p className="snake-overlay-kicker">
                    {game.gameOver ? "SESSION ENDED" : "CLINICAL SESSION"}
                  </p>
                  <h2>{game.gameOver ? "GAME OVER" : "VIRUS HUNT"}</h2>
                  <button
                    className="snake-primary-button"
                    onClick={game.startGame}
                  >
                    {game.gameOver ? "VOLVER A JUGAR" : "COMENZAR"}
                  </button>
                </div>
              )}

              {game.message && (
                <div className="snake-game-message">{game.message}</div>
              )}
            </div>
          </div>

          <div className="snake-mobile-dpad">
            <button
              aria-label="Arriba"
              onClick={() => game.changeDirection(DIRECTIONS.ArrowUp)}
            >
              ↑
            </button>
            <div className="snake-dpad-middle">
              <button
                aria-label="Izquierda"
                onClick={() => game.changeDirection(DIRECTIONS.ArrowLeft)}
              >
                ←
              </button>
              <span className="snake-dpad-center">+</span>
              <button
                aria-label="Derecha"
                onClick={() => game.changeDirection(DIRECTIONS.ArrowRight)}
              >
                →
              </button>
            </div>
            <button
              aria-label="Abajo"
              onClick={() => game.changeDirection(DIRECTIONS.ArrowDown)}
            >
              ↓
            </button>
          </div>
        </div>

        <aside className="snake-mobile-monster-column">
          <div className="snake-monster-heading">
            <span>VIRUS DETECTED</span>
            <i />
          </div>

          <div className="snake-monster-display">
            {game.monster ? (
              <>
                <img
                  key={game.monster.id}
                  src={game.monster.image}
                  alt={game.monster.name}
                  className="snake-monster-image"
                />
                <div className="snake-monster-caption">
                  <span>ACTIVE TARGET</span>
                  <h2>{game.monster.name}</h2>
                </div>
              </>
            ) : (
              <div className="snake-empty-monster">
                <span className="snake-empty-symbol">+</span>
                <span className="snake-empty-overline">NEXT TARGET</span>
                <h2>
                  COMING
                  <br />
                  SOON
                </h2>
                <span className="snake-empty-line" />
                <p>New viruses are being prepared.</p>
                <span className="snake-empty-room">CLINICAL RESEARCH</span>
              </div>
            )}
          </div>

          <div className="snake-mobile-room-footer">
            CLINICAL UNIT · 020
          </div>
        </aside>

        {isPortrait && (
          <div className="snake-rotate-overlay">
            <span>+</span>
            <h2>GIRÁ TU DISPOSITIVO</h2>
            <p>Este juego está diseñado para jugarse en posición horizontal.</p>
          </div>
        )}
      </div>
    </section>
  );
}
