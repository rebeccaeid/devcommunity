"use client"; // form state and instant validation

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Notice } from "@/components/ui/states";
import { api, ApiRequestError, messageOf } from "@/lib/api-client";
import type { FieldErrors } from "@/lib/errors";
import { updateProfileSchema } from "@/schemas/profile";
import type { DeveloperProfile } from "@/types";

export function ProfileForm({ profile }: { profile: DeveloperProfile }) {
  const router = useRouter();
  const [values, setValues] = useState({
    name: profile.name,
    headline: profile.headline,
    bio: profile.bio,
    location: profile.location,
    website: profile.website,
    skills: profile.skills.join(", "),
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  const bind = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (event: { target: { value: string } }) => {
      setSaved(false);
      setValues((current) => ({ ...current, [name]: event.target.value }));
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    setFormError("");
    const parsed = updateProfileSchema.safeParse({
      ...values,
      skills: values.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
    });
    if (!parsed.success) {
      const fields: FieldErrors = {};
      for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
      setErrors(fields);
      setFormError("Some fields need another look.");
      return;
    }
    setErrors({});
    setPending(true);
    try {
      await api("/api/me", "PATCH", parsed.data);
      setSaved(true);
      router.refresh();
    } catch (cause) {
      if (cause instanceof ApiRequestError) setErrors(cause.fields);
      setFormError(messageOf(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label="Name" error={errors.name}>
          {(field) => <input {...field} {...bind("name")} autoComplete="name" className={inputClass} />}
        </Field>
        <Field id="headline" label="Headline" error={errors.headline}>
          {(field) => <input {...field} {...bind("headline")} placeholder="Full-stack developer" className={inputClass} />}
        </Field>
      </div>
      <Field id="bio" label="Bio" hint="Up to 500 characters" error={errors.bio}>
        {(field) => <textarea {...field} {...bind("bio")} rows={4} className={inputClass} />}
      </Field>
      <Field id="skills" label="Skills" hint="Up to 12, separated by commas" error={errors.skills}>
        {(field) => <input {...field} {...bind("skills")} placeholder="TypeScript, React" className={inputClass} />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="location" label="Location" error={errors.location}>
          {(field) => <input {...field} {...bind("location")} className={inputClass} />}
        </Field>
        <Field id="website" label="Website" error={errors.website}>
          {(field) => <input {...field} {...bind("website")} type="url" placeholder="https://" className={inputClass} />}
        </Field>
      </div>
      {formError && <Notice tone="error">{formError}</Notice>}
      {saved && <Notice tone="success">Profile saved.</Notice>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={buttonClass("primary")}>{pending ? "Saving…" : "Save profile"}</button>
        <Link href={`/profile/${profile.username}`} className={buttonClass("quiet")}>View public profile</Link>
      </div>
    </form>
  );
}
