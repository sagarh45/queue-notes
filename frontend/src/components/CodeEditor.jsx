import { useMemo, useRef, useState } from "react";
import { highlightLine } from "../lib/highlight";

const PAD = 16;
const FONT = { fontFamily: "'JetBrains Mono', monospace", fontSize: "14px", lineHeight: "26px", tabSize: 4 };

// Light IDE-style C editor: line-number gutter + live syntax highlighting.
export const CodeEditor = ({ value, onChange, testId, height = 440 }) => {
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const lines = value.split("\n");
  const highlighted = useMemo(
    () => lines.map((ln) => highlightLine(ln, "tokl") || " ").join("\n"),
    [value] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const onScroll = (e) => setScroll({ top: e.target.scrollTop, left: e.target.scrollLeft });

  const onKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.target;
      const s = el.selectionStart;
      const en = el.selectionEnd;
      onChange(value.slice(0, s) + "    " + value.slice(en));
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = s + 4;
      });
    }
  };

  return (
    <div className="flex overflow-hidden border border-ink/15 bg-white" style={{ height }}>
      <div
        className="select-none overflow-hidden border-r border-ink/10 bg-[#FAFAFA] text-right"
        style={{ width: 48, paddingTop: PAD, paddingBottom: PAD }}
      >
        <div style={{ transform: `translateY(${-scroll.top}px)` }}>
          {lines.map((_, i) => (
            <div key={i} style={{ ...FONT, color: "#0A0A0A", paddingRight: 12 }}>
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden bg-white">
        <pre
          aria-hidden
          className="pointer-events-none absolute inset-0 m-0 whitespace-pre"
          style={{ ...FONT, padding: PAD, color: "#0A0A0A", transform: `translate(${-scroll.left}px, ${-scroll.top}px)` }}
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
          spellCheck={false}
          data-testid={testId}
          className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent text-transparent caret-ink focus:outline-none"
          style={{ ...FONT, padding: PAD }}
        />
      </div>
    </div>
  );
};
