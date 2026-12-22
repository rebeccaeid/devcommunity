"use client"; // form state, instant validation and the live preview

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Notice } from "@/components/ui/states";
import { api, ApiRequestError, messageOf } from "@/lib/api-client";
import type { FieldErrors } from "@/lib/errors";
import { createPostSchema } from "@/schemas/post";
import type { CommunitySummary, PostDetail } from "@/types";

// The Markdown renderer is large and only needed once someone opens the preview.
const Markdown = dynamic(() => import("./markdown").then((module) => module.Markdown), {
  loading: () => <p className="text-muted">Loading preview…</p>,
});

export function PostForm({ communities, post }: { communities: CommunitySummary[]; post?: PostDetail }) {
  const router = useRouter();
  const [values, setValues] = useState({
    title: post?.title ?? "",
    communityId: post?.community.id ?? "",
    excerpt: post?.excerpt ?? "",
    tags: post?.tags.join(", ") ?? "",
    content: post?.content ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState(false);

  const bind = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  function showErrors(fields: FieldErrors) {
    setErrors(fields);
    if (fields.content) setPreview(false);
    setFormError("Some fields need another look.");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const input = {
      ...values,
      tags: values.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
      status: submitter?.value === "draft" ? "draft" : "published",
    };

    // Same schema as the server, for quick feedback. The server runs it again.
    const parsed = createPostSchema.safeParse(input);
    if (!parsed.success) {
      const fields: FieldErrors = {};
      for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
      showErrors(fields);
      return;
    }

    setPending(true);
    setErrors({});
    setFormError("");
    try {
      const saved = post
        ? await api<PostDetail>(`/api/posts/${post.id}`, "PATCH", parsed.data)
        : await api<PostDetail>("/api/posts", "POST", parsed.data);
      // refresh() empties the browser's page cache. It must come first, or the author
      // would land on the copy of the post they opened before editing.
      router.refresh();
      router.push(saved.status === "published" ? `/blogs/${saved.slug}` : "/dashboard");
    } catch (cause) {
      if (cause instanceof ApiRequestError && Object.keys(cause.fields).length > 0) showErrors(cause.fields);
      else setFormError(messageOf(cause));
      setPending(false);
    }
  }

  const published = post?.status === "published";

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-6">
      <Field id="title" label="Title" error={errors.title}>
        {(field) => <input {...field} {...bind("title")} className={`${inputClass} text-lg`} />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="communityId" label="Community" error={errors.communityId}>
          {(field) => (
            <select {...field} {...bind("communityId")} className={inputClass}>
              <option value="">Choose a community</option>
              {communities.map((community) => (
                <option key={community.id} value={community.id}>{community.name}</option>
              ))}
            </select>
          )}
        </Field>
        <Field id="tags" label="Topics" hint="Up to 5, separated by commas" error={errors.tags}>
          {(field) => <input {...field} {...bind("tags")} placeholder="nextjs, caching" className={inputClass} />}
        </Field>
      </div>
      <Field id="excerpt" label="Summary" hint="Shown in lists. 20 to 240 characters." error={errors.excerpt}>
        {(field) => <textarea {...field} {...bind("excerpt")} rows={2} className={inputClass} />}
      </Field>
      <div>
        <div className="mb-2 flex justify-end">
          <button type="button" aria-pressed={preview} className={buttonClass("secondary", "sm")} onClick={() => setPreview(!preview)}>
            {preview ? "Back to writing" : "Preview"}
          </button>
        </div>
        {preview ? (
          <div className="min-h-96 rounded-md border border-line p-5">
            {values.content.trim() ? <Markdown>{values.content}</Markdown> : <p className="text-muted">Nothing to preview yet.</p>}
          </div>
        ) : (
          <Field id="content" label="Content" hint="Markdown, including tables and fenced code blocks." error={errors.content}>
            {(field) => <textarea {...field} {...bind("content")} rows={18} className={`${inputClass} font-mono text-sm leading-relaxed`} />}
          </Field>
        )}
      </div>
      {formError && <Notice tone="error">{formError}</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" value="published" disabled={pending} className={buttonClass("primary")}>
          {pending ? "Saving…" : published ? "Save changes" : "Publish"}
        </button>
        <button type="submit" value="draft" disabled={pending} className={buttonClass("secondary")}>
          {published ? "Move to drafts" : "Save draft"}
        </button>
      </div>
    </form>
  );
}
