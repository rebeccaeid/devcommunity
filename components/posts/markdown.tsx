import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";

/**
 * react-markdown builds React elements and ignores raw HTML, so a post can't
 * inject a <script>. It also strips javascript: links.
 * Headings shift down one level because the page's <h1> is the post title.
 */
const components: Components = {
  h1: "h2",
  h2: "h3",
  h3: "h4",
  a: ({ href, children }) => <a href={href} rel="nofollow ugc noopener">{children}</a>,
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="article">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
