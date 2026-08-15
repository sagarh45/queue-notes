// Shared lightweight C tokenizer -> highlighted HTML (used by dark CodeBlock + light AlgoView).

const KEYWORDS = new Set([
  "int", "char", "void", "float", "double", "struct", "typedef", "return",
  "if", "else", "while", "for", "switch", "case", "break", "default", "do",
  "const", "unsigned", "signed", "long", "short", "sizeof", "static",
]);

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Highlights a single line of C into HTML. `prefix` lets us namespace token
// classes so the light and dark themes never collide (tok-* vs tokl-*).
export function highlightLine(line, prefix = "tok") {
  const re =
    /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(#[a-zA-Z_]+)|\b(\d+\.?\d*)\b|([a-zA-Z_]\w*)/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(line)) !== null) {
    out += escapeHtml(line.slice(last, m.index));
    const [full, comment, str, pre, num, ident] = m;
    if (comment) out += `<span class="${prefix}-comment">${escapeHtml(comment)}</span>`;
    else if (str) out += `<span class="${prefix}-string">${escapeHtml(str)}</span>`;
    else if (pre) out += `<span class="${prefix}-pre">${escapeHtml(pre)}</span>`;
    else if (num) out += `<span class="${prefix}-num">${num}</span>`;
    else if (ident) {
      if (KEYWORDS.has(ident)) out += `<span class="${prefix}-kw">${ident}</span>`;
      else if (/^\s*\(/.test(line.slice(m.index + full.length)))
        out += `<span class="${prefix}-fn">${ident}</span>`;
      else out += escapeHtml(ident);
    }
    last = m.index + full.length;
  }
  out += escapeHtml(line.slice(last));
  return out;
}
