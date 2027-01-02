import { useCallback, useRef, useState } from "react";

// The text in the message box, and messages that failed while it was in use. Lives
// outside the chat view, which is replaced when the user opens another chat.
export function useDraft() {
  const [text, setShownText] = useState("");
  const [unsentTexts, setUnsentTexts] = useState<
    { id: number; text: string }[]
  >([]);
  // A request can fail long after the render that sent it
  const latestRef = useRef({ text: "", version: 0 });
  const nextIdRef = useRef(0);

  const setText = useCallback((newText: string) => {
    latestRef.current = {
      text: newText,
      version: latestRef.current.version + 1,
    };
    setShownText(newText);
  }, []);

  const dismissUnsent = useCallback(
    (id: number) => setUnsentTexts((prev) => prev.filter((u) => u.id !== id)),
    [],
  );

  // Puts back a text that was not sent, next to a newer draft if there is one.
  // Returns a function that takes it away again, unless the user has changed it.
  const restore = useCallback(
    (unsentText: string) => {
      if (latestRef.current.text.trim()) {
        const id = nextIdRef.current++;
        setUnsentTexts((prev) => [{ id, text: unsentText }, ...prev]);
        return () => dismissUnsent(id);
      }
      setText(unsentText);
      const { version } = latestRef.current;
      return () => {
        if (latestRef.current.version === version) setText("");
      };
    },
    [dismissUnsent, setText],
  );

  return { text, setText, restore, unsentTexts, dismissUnsent };
}

export type Draft = ReturnType<typeof useDraft>;
