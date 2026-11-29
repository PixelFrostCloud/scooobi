"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useViewportMenuPosition(x: number, y: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: x, top: y });

  useClientLayoutEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const place = () => {
      const bounds = menu.getBoundingClientRect();
      const left = Math.max(8, Math.min(x, window.innerWidth - bounds.width - 8));
      const top = Math.max(8, Math.min(y, window.innerHeight - bounds.height - 8));
      setPosition(current => current.left === left && current.top === top ? current : { left, top });
    };
    place();
    window.addEventListener("resize", place);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(menu);
    return () => {
      window.removeEventListener("resize", place);
      observer?.disconnect();
    };
  }, [x, y]);

  return { ref, style: position };
}
