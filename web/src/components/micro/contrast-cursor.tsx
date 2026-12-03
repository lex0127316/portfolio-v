"use client";

import * as React from "react";

import { cn } from "@/lib/cn";

type ContrastCursorProps = {
  size?: number;
  className?: string;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const COARSE_POINTER_QUERY = "(pointer: coarse)";

const subscribeToCursorPrefs = (onChange: () => void) => {
  const queries = [window.matchMedia(REDUCED_MOTION_QUERY), window.matchMedia(COARSE_POINTER_QUERY)];
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
};

const getCursorEnabled = () =>
  !window.matchMedia(REDUCED_MOTION_QUERY).matches && !window.matchMedia(COARSE_POINTER_QUERY).matches;

const getServerCursorEnabled = () => false;

export function ContrastCursor({ size = 32, className }: ContrastCursorProps) {
  const cursorRef = React.useRef<HTMLDivElement>(null);
  const rafRef = React.useRef<number | null>(null);
  const targetRef = React.useRef({ x: -100, y: -100 });
  const currentRef = React.useRef({ x: -100, y: -100 });
  const isEnabled = React.useSyncExternalStore(subscribeToCursorPrefs, getCursorEnabled, getServerCursorEnabled);

  React.useEffect(() => {
    if (!isEnabled) {
      return;
    }
    const cursor = cursorRef.current;
    if (!cursor) {
      return;
    }
    const body = document.body;
    body.classList.add("custom-cursor-active");

    const render = () => {
      const target = targetRef.current;
      const current = currentRef.current;
      current.x += (target.x - current.x) * 0.18;
      current.y += (target.y - current.y) * 0.18;
      cursor.style.setProperty("--cursor-x", `${current.x - size / 2}px`);
      cursor.style.setProperty("--cursor-y", `${current.y - size / 2}px`);
      rafRef.current = requestAnimationFrame(render);
    };

    render();

    const handlePointerMove = (event: PointerEvent) => {
      targetRef.current = { x: event.clientX, y: event.clientY };
      cursor.dataset.visible = "true";
    };

    const handlePointerLeave = () => {
      delete cursor.dataset.visible;
    };

    const handlePointerDown = () => {
      cursor.style.setProperty("--cursor-scale", "0.8");
    };

    const handlePointerUp = () => {
      cursor.style.setProperty("--cursor-scale", "1");
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      cursor.style.removeProperty("--cursor-scale");
      cursor.style.removeProperty("--cursor-x");
      cursor.style.removeProperty("--cursor-y");
      delete cursor.dataset.visible;
      body.classList.remove("custom-cursor-active");
    };
  }, [isEnabled, size]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={cursorRef}
      aria-hidden
      className={cn("contrast-cursor", className)}
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
}


