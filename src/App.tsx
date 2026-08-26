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

function getResultMessage(time: number) {
  if (time < 150) return "WHAT ARE YOU?!";
  if (time < 180) return "ABSURD.";
  if (time < 220) return "SPEED DEMON.";
  if (time < 300) return "NOT BAD.";
  if (time < 400) return "YOUR BRAIN BUFFERED.";
  return "DID YOU FALL ASLEEP?";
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

        setReactionTime(Math.round(elapsed));
        setGameState("result");
        readyAtRef.current = null;
        return;
      }
    }
  }, [gameState, startGame, clearGameTimeout]);

  useEffect(() => {
    return () => clearGameTimeout();
  }, [clearGameTimeout]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;

      event.preventDefault();
      handlePointerDown();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handlePointerDown]);

  const getContent = () => {
    switch (gameState) {
      case "idle":
        return (
          <>
            <span className="eyebrow">REACTION TEST</span>
            <h1>
              HOW FAST
              <br />
              ARE YOU?
            </h1>
            <p className="hint">CLICK. TAP. SPACE.</p>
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
            <p className="hint">CLICK! TAP! SPACE!</p>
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

            {reactionTime !== null && (
              <p className="result-message">
                {getResultMessage(reactionTime)}
              </p>
            )}

            <p className="hint">BEAT IT. <br/> CLICK. TAP. SPACE.</p>
          </>
        );

      case "false-start":
        return (
          <>
            <h1 className="false-start-text">TOO SOON!</h1>
            <p className="hint">YOU FLINCHED.</p>
            <p className="hint secondary">CLICK. TAP. SPACE. <br /> TO TRY AGAIN</p>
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

      <section className="content">{getContent()}</section>

      <footer>
        <span>DON'T FLINCH ⚡</span>
      </footer>
    </main>
  );
}

export default App;