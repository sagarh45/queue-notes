import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Terminal } from "lucide-react";
import { toast } from "sonner";
import { highlightLine } from "../lib/highlight";

export const CodeBlock = ({ code, filename = "queue.c", testId, variant = "light" }) => {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");
  const light = variant !== "dark";
  const tok = light ? "tokl" : "tok";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Code copied to clipboard", { description: filename });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Copy failed — select the code manually");
    }
  };

  return (
    <div
      className={`overflow-hidden border hard-shadow ${
        light ? "border-ink bg-white" : "border-ink bg-[#0A0A0A]"
      }`}
      data-testid={testId}
    >
      <div
        className={`flex items-center justify-between border-b px-4 py-3 ${
          light ? "border-ink/15 bg-white" : "border-white/15 bg-[#111111]"
        }`}
      >
        <div className={`flex items-center gap-2 ${light ? "text-ink" : "text-white/60"}`}>
          <Terminal size={15} />
          <span className="font-mono text-xs uppercase tracking-[0.15em]">{filename}</span>
        </div>
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={handleCopy}
          data-testid={testId ? `${testId}-copy` : "copy-code"}
          className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.15em] transition-colors ${
            light
              ? "border-ink/25 text-ink hover:border-electric hover:bg-electric hover:text-white"
              : "border-white/20 text-white hover:border-electric hover:bg-electric"
          }`}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? "Copied" : "Copy"}
        </motion.button>
      </div>
      <div
        className={`code-body overflow-x-auto py-5 ${
          light ? "bg-white text-[16px] leading-7 text-ink" : "code-dark text-[13px] leading-6"
        }`}
      >
        {lines.map((ln, i) => (
          <div className="code-line" key={i}>
            <span className={`ln ${light ? "text-ink" : ""}`}>{i + 1}</span>
            <span
              className="lc"
              dangerouslySetInnerHTML={{ __html: highlightLine(ln, tok) || " " }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
