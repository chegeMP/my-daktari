/** Lightweight formatting for blog post body text from the database. */

function stripBold(text: string): string {
  return text.replace(/\*\*/g, "");
}

export function renderBlogParagraph(raw: string, key: number) {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("### ")) {
    return <h3 key={key}>{trimmed.slice(4).trim()}</h3>;
  }

  if (trimmed.startsWith("## ")) {
    return <h2 key={key}>{trimmed.slice(3).trim()}</h2>;
  }

  if (trimmed.startsWith("*") && trimmed.endsWith("*") && !trimmed.startsWith("**")) {
    return (
      <p key={key} className="article-disclaimer">
        <em>{trimmed.slice(1, -1).trim()}</em>
      </p>
    );
  }

  if (trimmed.startsWith("**") && trimmed.includes(":**")) {
    const [head, ...rest] = trimmed.split(":**");
    return (
      <p key={key}>
        <strong>{head.replace(/\*\*/g, "")}</strong>
        {rest.length ? `:${rest.join(":**")}` : ""}
      </p>
    );
  }

  const lines = trimmed.split("\n");
  if (lines.every((line) => line.startsWith("- "))) {
    return (
      <ul key={key}>
        {lines.map((line, i) => (
          <li key={i}>{stripBold(line.slice(2))}</li>
        ))}
      </ul>
    );
  }

  if (lines.every((line) => /^\d+\.\s/.test(line))) {
    return (
      <ol key={key}>
        {lines.map((line, i) => (
          <li key={i}>{stripBold(line.replace(/^\d+\.\s/, ""))}</li>
        ))}
      </ol>
    );
  }

  return <p key={key}>{stripBold(trimmed)}</p>;
}

export function splitBlogContent(content: string): string[] {
  return content.split("\n\n").map((block) => block.trim()).filter(Boolean);
}

/** Rough reading time for list cards. */
export function blogReadMinutes(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
