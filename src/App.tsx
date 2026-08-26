import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";

type GameState = "idle" | "waiting" | "ready" | "result" | "false-start";

const MIN_WAIT = 1500;
const MAX_WAIT = 4000;

function getRandomDelay() {
  return Math.floor(
    Math.random() * (MAX_WAIT - MIN_WAIT + 1) + MIN_WAIT
  );
}

function App() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [reactionTime, setReactionTime] = useState<number | null>(null);

  const readyAtRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearGameTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const startGame = useCallback(() => {
    clearGameTimeout();

    setReactionTime(null);
    setGameState("waiting");

    timeoutRef.current = window.setTimeout(() => {
      readyAtRef.current = performance.now();
      setGameState("ready");
    }, getRandomDelay());
  }, [clearGameTimeout]);

  const handlePointerDown = useCallback(() => {
    switch (gameState) {
      case "idle":
      case "result":
      case "false-start":
        startGame();
        return;

      case "waiting":
        clearGameTimeout();
        readyAtRef.current = null;
        setGameState("false-start");
        return;

      case "ready": {
        if (readyAtRef.current === null) return;

        const elapsed = performance.now() - readyAtRef.current;
        const roundedTime = Math.round(elapsed);

        setReactionTime(roundedTime);
        setGameState("result");
        readyAtRef.current = null;
        return;
      }
    }
  }, [gameState, startGame, clearGameTimeout]);

  useEffect(() => {
    return () => {
      clearGameTimeout();
    };
  }, [clearGameTimeout]);

  const getContent = () => {
    switch (gameState) {
      case "idle":
        return (
          <>
            <span className="eyebrow">REACTION TEST</span>
            <h1>HOW FAST<br />ARE YOU?</h1>
            <p className="hint">CLICK ANYWHERE TO START</p>
          </>
        );

      case "waiting":
        return (
          <>
            <h1 className="wait-text">WAIT</h1>
            <p className="hint">DON'T FLINCH.</p>
          </>
        );

      case "ready":
        return (
          <>
            <h1 className="now-text">NOW!</h1>
            <p className="hint">CLICK!</p>
          </>
        );

      case "result":
        return (
          <>
            <span className="eyebrow">YOUR REACTION</span>

            <div className="result">
              <span className="result-number">{reactionTime}</span>
              <span className="result-unit">MS</span>
            </div>

            <p className="result-message">
              {reactionTime !== null && reactionTime < 180
                ? "OKAY, SPEED DEMON."
                : reactionTime !== null && reactionTime < 250
                  ? "NOT BAD."
                  : "YOU CAN DO BETTER."}
            </p>

            <p className="hint">CLICK TO GO AGAIN</p>
          </>
        );

      case "false-start":
        return (
          <>
            <h1 className="false-start-text">TOO SOON!</h1>
            <p className="hint">YOU FLINCHED.</p>
            <p className="hint secondary">CLICK TO TRY AGAIN</p>
          </>
        );
    }
  };

  return (
    <main
      className={`game game--${gameState}`}
      onPointerDown={handlePointerDown}
    >
      <div className="noise" />

      <section className="content">
        {getContent()}
      </section>

      <footer>
        <span>WEB CRUMBS #02</span>
        <span>DON'T FLINCH ⚡</span>
      </footer>
    </main>
  );
}

export default App;