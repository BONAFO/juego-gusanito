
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

function drawFood(context, x, y, cellSize) {
  const centerX = x * cellSize + cellSize / 2;
  const centerY = y * cellSize + cellSize / 2;
  const radius = cellSize * 0.25;

  context.save();

  context.shadowColor = "rgba(196, 155, 98, 0.4)";
  context.shadowBlur = 5;

  const gradient = context.createRadialGradient(
    centerX - radius * 0.3,
    centerY - radius * 0.35,
    1,
    centerX,
    centerY,
    radius,
  );

  gradient.addColorStop(0, "#e0c18e");
  gradient.addColorStop(1, "#c49b62");

  context.fillStyle = gradient;
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.fill();

  context.shadowBlur = 0;

  context.fillStyle = "#65704f";
  context.beginPath();
  context.ellipse(
    centerX + radius * 0.55,
    centerY - radius * 0.95,
    radius * 0.65,
    radius * 0.3,
    -0.6,
    0,
    Math.PI * 2,
  );
  context.fill();

  context.restore();
}

function drawOrganism(context, snake, cellSize, direction) {
  if (!snake.length) return;

  const inset = cellSize * 0.09;
  const size = cellSize - inset * 2;

  snake.forEach((segment, index) => {
    const isHead = index === 0;
    const x = segment.x * cellSize + inset;
    const y = segment.y * cellSize + inset;

    context.save();

    const gradient = context.createLinearGradient(
      x,
      y,
      x + size,
      y + size,
    );

    if (isHead) {
      gradient.addColorStop(0, "#a34b57");
      gradient.addColorStop(1, "#762e3c");
    } else {
      gradient.addColorStop(0, "#762e3c");
      gradient.addColorStop(1, "#54212d");
    }

    context.fillStyle = gradient;
    context.fillRect(x, y, size, size);

    context.strokeStyle = "#c49b62";
    context.lineWidth = isHead ? 1.5 : 0.8;
    context.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);

    if (isHead) {
      const centerX = segment.x * cellSize + cellSize / 2;
      const centerY = segment.y * cellSize + cellSize / 2;

      const forwardX = direction.x;
      const forwardY = direction.y;
      const perpendicularX = -direction.y;
      const perpendicularY = direction.x;

      const eyeForward = cellSize * 0.13;
      const eyeSide = cellSize * 0.15;
      const eyeRadius = cellSize * 0.065;

      context.fillStyle = "#e9ddc7";

      [-1, 1].forEach((side) => {
        const eyeX =
          centerX +
          forwardX * eyeForward +
          perpendicularX * eyeSide * side;

        const eyeY =
          centerY +
          forwardY * eyeForward +
          perpendicularY * eyeSide * side;

        context.beginPath();
        context.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
        context.fill();
      });
    }

    context.restore();
  });
}

export function useSnakeGame() {
  const [canvasNode, setCanvasNode] = useState(null);

  const snakeRef = useRef(INITIAL_SNAKE);
  const foodRef = useRef({ x: 14, y: 10 });
  const directionRef = useRef(INITIAL_DIRECTION);
  const nextDirectionRef = useRef(INITIAL_DIRECTION);
  const swipeStartRef = useRef(null);

  const scoreRef = useRef(0);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 14, y: 10 });
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const attachCanvas = useCallback((node) => {
    setCanvasNode(node);
  }, []);

  const resetGame = useCallback(() => {
    scoreRef.current = 0;

    const initialSnake = INITIAL_SNAKE.map((segment) => ({ ...segment }));
    const initialFood = createFood(initialSnake);

    snakeRef.current = initialSnake;
    foodRef.current = initialFood;
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;

    setSnake(initialSnake);
    setFood(initialFood);
    setScore(0);
    setGameOver(false);
  }, []);

  const startGame = useCallback(() => {
    resetGame();
    setStarted(true);
  }, [resetGame]);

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

      const ateFood =
        head.x === foodRef.current.x && head.y === foodRef.current.y;

      const bodyToCheck = ateFood
        ? currentSnake
        : currentSnake.slice(0, -1);

      const hitBody = bodyToCheck.some(
        (segment) => segment.x === head.x && segment.y === head.y,
      );

      if (hitWall || hitBody) {
        setGameOver(true);
        setStarted(false);
        return;
      }

      const nextSnake = [head, ...currentSnake];

      if (!ateFood) {
        nextSnake.pop();
      } else {
        const nextFood = createFood(nextSnake);

        foodRef.current = nextFood;
        setFood(nextFood);

        scoreRef.current += 10;
        setScore(scoreRef.current);
      }

      snakeRef.current = nextSnake;
      setSnake(nextSnake);
    }, GAME_SPEED);

    return () => window.clearInterval(interval);
  }, [started, gameOver]);

  useEffect(() => {
    const canvas = canvasNode;

    if (!canvas) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();

      if (!rect.width || !rect.height) return;

      const pixelRatio = window.devicePixelRatio || 1;

      const pixelWidth = Math.round(rect.width * pixelRatio);
      const pixelHeight = Math.round(rect.height * pixelRatio);

      if (
        canvas.width !== pixelWidth ||
        canvas.height !== pixelHeight
      ) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      const context = canvas.getContext("2d");

      const scaleX = pixelWidth / BOARD_SIZE;
      const scaleY = pixelHeight / BOARD_SIZE;

      context.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      context.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

      context.fillStyle = "#211a16";
      context.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

      const cellSize = BOARD_SIZE / GRID_SIZE;

      context.strokeStyle = "rgba(196, 155, 98, 0.09)";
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

      drawFood(context, food.x, food.y, cellSize);
      drawOrganism(context, snake, cellSize, directionRef.current);
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [snake, food, canvasNode]);

  return {
    canvasRef: attachCanvas,
    score,
    started,
    gameOver,
    startGame,
    changeDirection,
    handleSwipeStart,
    handleSwipeEnd,
  };
}

export function SnakeDesktop({ game }) {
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
                <span className="snake-stat-label">PUNTUACIÓN</span>
                <strong>{game.score}</strong>
              </div>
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
                      <h2>{game.gameOver ? "GAME OVER" : "COMENZAR JUEGO"}</h2>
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
            </div>
          </div>
        </div>

        <aside className="snake-desktop-controls">
          <span className="snake-control-label">CONTROLES</span>

          <div className="snake-control-group">
            <span className="snake-control-description">MOVIMIENTO</span>
            <div className="snake-control-keys">
              <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd>
            </div>
            <span className="snake-control-or">O</span>
            <div className="snake-control-keys">
              <kbd>↑</kbd>
              <kbd>←</kbd>
              <kbd>↓</kbd>
              <kbd>→</kbd>
            </div>
          </div>

          <div className="snake-control-note">
            Utilizá las teclas para dirigir la víbora y evitar chocar contra los
            bordes o contra sí misma.
          </div>
        </aside>
      </div>
    </section>
  );
}

export function SnakeMobile({ game }) {
  return (
    <section className="snake-page snake-mobile">
      <div className="snake-mobile-frame">
        <div className="snake-mobile-game-column">
          <div className="snake-mobile-stats">
            <div className="snake-stats-row">
              <div className="snake-stat">
                <span className="snake-stat-label">PUNTUACIÓN</span>
                <strong>{game.score}</strong>
              </div>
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
                  <h2>{game.gameOver ? "GAME OVER" : "COMENZAR JUEGO"}</h2>
                  <button
                    className="snake-primary-button"
                    onClick={game.startGame}
                  >
                    {game.gameOver ? "VOLVER A JUGAR" : "COMENZAR"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
