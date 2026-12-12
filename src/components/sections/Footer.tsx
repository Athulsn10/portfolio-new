import { useEffect, useRef, useState } from "react";
import { site } from "../../data";
import { startDiscoBall } from "./discoBall";
import { playDiscoBeat } from "./discoBeat";

export default function Footer() {
  const [time, setTime] = useState("--:--");
  const discoTimer = useRef(0);
  const stopDisco = useRef<() => void>();

  // Easter egg: triple-click the copyright for 10 seconds of disco: a beat, a disco ball, and Buddy
  // bobbing along (styles in easter.css).
  const startDisco = (e: React.MouseEvent) => {
    if (e.detail !== 3) return;
    getSelection()?.removeAllRanges();
    document.documentElement.classList.add("disco");
    clearTimeout(discoTimer.current);
    discoTimer.current = window.setTimeout(() => document.documentElement.classList.remove("disco"), 10000);
    stopDisco.current?.();
    const beat = playDiscoBeat(10);
    const stopBall = startDiscoBall(beat.time, 10);
    stopDisco.current = () => {
      beat.stop();
      stopBall();
    };
  };
  useEffect(
    () => () => {
      clearTimeout(discoTimer.current);
      stopDisco.current?.();
    },
    [],
  );

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: site.footer.timezone,
        }),
      );
    };

    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <p className="label footer-copy" onClick={startDisco}>
          {site.footer.copyright}
          <span className="disco-viz" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </p>
        <p className="label">
          {site.location} · <span id="clock">{time}</span>{" "}
          {site.footer.timezoneLabel}
        </p>
        <a className="label" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
