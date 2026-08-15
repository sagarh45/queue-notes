import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, ImageDown } from "lucide-react";
import { toPng } from "html-to-image";
import { toast } from "sonner";

export const Explainer = ({ text, testId }) => (
  <AnimatePresence mode="wait">
    {text && (
      <motion.p
        key={text}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        data-testid={testId}
        className="mt-5 border-l-4 border-electric bg-white px-4 py-3 font-mono text-xs leading-relaxed text-ink"
      >
        {text}
      </motion.p>
    )}
  </AnimatePresence>
);

export const ShareBar = ({ param, encode, targetRef, dark = false, bgColor = "#F9F9F6" }) => {
  const [saving, setSaving] = useState(false);

  const copyLink = async () => {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set(param, encode());
    url.hash = param;
    try {
      await navigator.clipboard.writeText(url.toString());
      toast.success("Share link copied", { description: "Anyone opening it sees this exact queue state." });
    } catch {
      toast("Copy this link:", { description: url.toString() });
    }
  };

  const savePng = async () => {
    if (!targetRef.current || saving) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(targetRef.current, { backgroundColor: bgColor, pixelRatio: 2 });
      const a = document.createElement("a");
      a.download = `${param}-queue-snapshot.png`;
      a.href = dataUrl;
      a.click();
      toast.success("Snapshot saved as PNG");
    } catch {
      toast.error("Could not capture snapshot");
    }
    setSaving(false);
  };

  const base = "flex items-center gap-2 border px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.15em] transition-colors";
  const linkCls = dark
    ? `${base} border-paper/40 text-paper hover:border-signal hover:bg-signal hover:text-ink`
    : `${base} border-ink text-ink hover:border-electric hover:bg-electric hover:text-white`;
  const pngCls = dark
    ? `${base} border-paper/40 text-paper hover:bg-paper hover:text-ink`
    : `${base} border-ink text-ink hover:bg-ink hover:text-paper`;

  return (
    <div className={`mt-4 flex flex-wrap gap-3 border-t border-dashed pt-4 ${dark ? "border-paper/20" : "border-ink/20"}`}>
      <button onClick={copyLink} data-testid={`${param}-share-link`} className={linkCls}>
        <Link2 size={13} /> Copy Share Link
      </button>
      <button onClick={savePng} data-testid={`${param}-share-png`} className={pngCls}>
        <ImageDown size={13} /> {saving ? "Saving…" : "Save PNG"}
      </button>
    </div>
  );
};
