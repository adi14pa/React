"use client";

import RTE from "@/components/RTE";
import { Meteors } from "@/componentss/ui/meteors";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/Auth";
import { cn } from "@/lib/utils";
import slugify from "@/app/utils/slugify";
import { IconX } from "@tabler/icons-react";
import { Models, ID } from "appwrite";
import { useRouter } from "next/navigation";
import React from "react";
import { databases, storage } from "@/models/server/config";
import {
  db,
  questionAttachmentBucket,
  questionCollection,
} from "@/models/name";

import { QuestionType } from "@/types/appwrite";

// ✅ correct canvas-confetti import
import confetti from "canvas-confetti";

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col space-y-2 overflow-hidden rounded-xl border border-white/20 bg-slate-950 p-4",
        className
      )}
    >
      <Meteors number={30} />
      {children}
    </div>
  );
};

interface FormProps {
  question?: QuestionType;
}

const QuestionForm: React.FC<FormProps> = ({ question }) => {
  const { user } = useAuthStore();
  const router = useRouter();

  const [tag, setTag] = React.useState("");

  const [formData, setFormData] = React.useState({
    title: question?.title ?? "",
    content: question?.content ?? "",
    authorId: user?.$id ?? "",
    tags: new Set<string>(question?.tags ?? []),
    attachment: null as File | null,
  });

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  //----------------------------------------------------
  // 🎉 CONFETTI (fixed version)
  //----------------------------------------------------
  const fireConfetti = (duration = 1800) => {
    const end = Date.now() + duration;

    const frame = () => {
      // stops the animation
      if (Date.now() > end) return;

      // correct canvas-confetti call
      confetti({
        particleCount: 4,
        spread: 60,
        origin: { x: Math.random(), y: Math.random() * 0.3 + 0.2 },
      });

      requestAnimationFrame(frame);
    };

    frame();
  };

  //----------------------------------------------------
  // CREATE
  //----------------------------------------------------
  const create = async () => {
    let attachmentId = undefined;

    if (formData.attachment) {
      const uploaded = await storage.createFile(
        questionAttachmentBucket,
        ID.unique(),
        formData.attachment
      );
      attachmentId = uploaded.$id;
    }

    const response = await databases.createDocument(
      db,
      questionCollection,
      ID.unique(),
      {
        title: formData.title,
        content: formData.content,
        authorId: formData.authorId,
        tags: Array.from(formData.tags),
        attachmentId,
      }
    );

    fireConfetti();
    return response;
  };

  //----------------------------------------------------
  // UPDATE
  //----------------------------------------------------
  const update = async () => {
    if (!question) throw new Error("No question provided for update.");

    let attachmentId = question.attachmentId;

    if (formData.attachment) {
      if (attachmentId) {
        await storage.deleteFile(questionAttachmentBucket, attachmentId);
      }

      const uploaded = await storage.createFile(
        questionAttachmentBucket,
        ID.unique(),
        formData.attachment
      );

      attachmentId = uploaded.$id;
    }

    const response = await databases.updateDocument(
      db,
      questionCollection,
      question.$id,
      {
        title: formData.title,
        content: formData.content,
        authorId: formData.authorId,
        tags: Array.from(formData.tags),
        attachmentId,
      }
    );

    fireConfetti();
    return response;
  };

  //----------------------------------------------------
  // SUBMIT
  //----------------------------------------------------
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = question ? await update() : await create();
      router.push(`/questions/${res.$id}/${slugify(formData.title)}`);
    } catch (err: any) {
      setError(err?.message || "Failed to save question");
    } finally {
      setLoading(false);
    }
  };

  //----------------------------------------------------
  // UI
  //----------------------------------------------------
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      {error && (
        <LabelInputContainer>
          <p className="text-center text-red-500 text-sm">{error}</p>
        </LabelInputContainer>
      )}

      {/* Title */}
      <LabelInputContainer>
        <Label htmlFor="title">
          Title <br />
          <small className="opacity-70">Be specific and clear.</small>
        </Label>

        <Input
          id="title"
          type="text"
          value={formData.title}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, title: e.target.value }))
          }
        />
      </LabelInputContainer>

      {/* Content */}
      <LabelInputContainer>
        <Label htmlFor="content">
          Details <br />
          <small className="opacity-70">Minimum 20 characters.</small>
        </Label>

        <RTE
          value={formData.content}
          onChange={(v) =>
            setFormData((prev) => ({ ...prev, content: v || "" }))
          }
        />
      </LabelInputContainer>

      {/* Attachment */}
      <LabelInputContainer>
        <Label>Image</Label>
        <Input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0] ?? null;
            setFormData((prev) => ({ ...prev, attachment: file }));
          }}
        />
      </LabelInputContainer>

      {/* Tags */}
      <LabelInputContainer>
        <Label>Tags</Label>

        <div className="flex gap-4">
          <Input
            type="text"
            placeholder="e.g. javascript"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          />

          <button
            type="button"
            className="rounded-full bg-slate-700 px-6 py-2 text-white text-sm"
            onClick={() => {
              if (!tag.trim()) return;
              setFormData((prev) => ({
                ...prev,
                tags: new Set([...prev.tags, tag.trim()]),
              }));
              setTag("");
            }}
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          {Array.from(formData.tags).map((t) => (
            <div
              key={t}
              className="flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-sm text-white"
            >
              {t}
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    tags: new Set([...prev.tags].filter((x) => x !== t)),
                  }))
                }
              >
                <IconX size={12} />
              </button>
            </div>
          ))}
        </div>
      </LabelInputContainer>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-12 animate-shimmer items-center justify-center rounded-md border border-slate-800
        bg-[linear-gradient(110deg,#000103,45%,#1e2631,55%,#000103)] bg-size-[200%_100%]
        px-6 font-medium text-slate-400 transition-colors"
      >
        {loading ? "Saving..." : question ? "Update" : "Publish"}
      </button>
    </form>
  );
};

export default QuestionForm;
