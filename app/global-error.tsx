"use client"; // replaces the root layout, so it brings its own document and styles

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#0d1315", color: "#e8eeee", fontFamily: "system-ui", padding: "4rem 1.5rem", textAlign: "center" }}>
        <title>Something went wrong | DevCommunity</title>
        <h1>DevCommunity didn’t load</h1>
        <p>Something failed on our side.</p>
        <button type="button" onClick={() => retry()} style={{ padding: "0.75rem 1.25rem", font: "inherit" }}>Try again</button>
      </body>
    </html>
  );
}
