export function getAttr(attrs: string, name: string): string | null {
  const key = ` ${name}=`;
  const index = attrs.indexOf(key);
  if (index < 0) return null;
  const quote = attrs[index + key.length];
  const end = attrs.indexOf(quote, index + key.length + 1);
  return end < 0 ? null : attrs.slice(index + key.length + 1, end);
}

const ENTITY = /&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);|_x([0-9a-fA-F]{4})_/g;

export function unescapeXml(text: string): string {
  if (!text.includes("&") && !text.includes("_x")) return text;
  return text.replace(ENTITY, (match, entity: string | undefined, hex: string | undefined) => {
    if (hex !== undefined) return String.fromCharCode(parseInt(hex, 16));
    switch (entity) {
      case "amp": return "&";
      case "lt": return "<";
      case "gt": return ">";
      case "quot": return '"';
      case "apos": return "'";
      default: {
        const code = entity![1] === "x" ? parseInt(entity!.slice(2), 16) : parseInt(entity!.slice(1), 10);
        return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : match;
      }
    }
  });
}

export function extractText(fragment: string): string {
  const source = fragment.includes("<rPh") ? fragment.replace(/<rPh[\s\S]*?<\/rPh>/g, "") : fragment;
  let result = "";
  let position = 0;
  for (;;) {
    const open = source.indexOf("<t", position);
    if (open < 0) break;
    const next = source[open + 2];
    if (next !== ">" && next !== " " && next !== "/") { position = open + 2; continue; }
    const tagEnd = source.indexOf(">", open);
    if (tagEnd < 0) break;
    if (source[tagEnd - 1] === "/") { position = tagEnd + 1; continue; }
    const close = source.indexOf("</t>", tagEnd);
    if (close < 0) break;
    result += source.slice(tagEnd + 1, close);
    position = close + 4;
  }
  return unescapeXml(result);
}

export function extractValue(fragment: string): string | null {
  const open = fragment.indexOf("<v>");
  if (open < 0) return null;
  const close = fragment.indexOf("</v>", open);
  return close < 0 ? null : fragment.slice(open + 3, close);
}

export function createElementScanner(tag: string, onElement: (attrs: string, body: string) => void) {
  const open = `<${tag}`;
  const close = `</${tag}>`;
  let carry = "";

  function feed(chunk: string): void {
    const buffer = carry + chunk;
    let position = 0;
    carry = "";
    for (;;) {
      const start = buffer.indexOf(open, position);
      if (start < 0) {
        carry = buffer.slice(Math.max(position, buffer.length - open.length));
        return;
      }
      const afterName = buffer[start + open.length];
      if (afterName === undefined) { carry = buffer.slice(start); return; }
      if (afterName !== " " && afterName !== ">" && afterName !== "/") {
        position = start + open.length;
        continue;
      }
      const tagEnd = buffer.indexOf(">", start);
      if (tagEnd < 0) { carry = buffer.slice(start); return; }
      const attrs = buffer.slice(start + open.length, tagEnd);
      if (buffer[tagEnd - 1] === "/") {
        onElement(attrs, "");
        position = tagEnd + 1;
        continue;
      }
      const end = buffer.indexOf(close, tagEnd);
      if (end < 0) { carry = buffer.slice(start); return; }
      onElement(attrs, buffer.slice(tagEnd + 1, end));
      position = end + close.length;
    }
  }

  return { feed };
}
