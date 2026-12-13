import { useEffect, useRef } from "react";

/**
 * Registers a window keydown listener that invokes `onEscape` when the Escape key is pressed
 * while `isOpen` is true. Uses a ref for the handler so callers do not need to memoize it.
 */
export function useEscapeKey(isOpen: boolean, onEscape: () => void) {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onEscapeRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);
}
