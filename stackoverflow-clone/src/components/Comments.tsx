"use client";

import React from "react";
import { Models } from "appwrite";
import { avatars } from "@//models/server/config";
import { arrayBufferToUrl } from "@/app/utils/arrayBufferToUrl";
import { CommentType } from "@/types/appwrite";

interface CommentsProps {
  comments: Models.DocumentList<CommentType>;
  className?: string;
  type: "answer" | "question";
  typeId: string;
}

const Comments: React.FC<CommentsProps> = ({ comments, className }) => {
  return (
    <section className={`flex flex-col gap-6 mt-6 ${className ?? ""}`}>
      <h3 className="text-lg font-semibold">{comments.total} Comments</h3>

      {comments.total === 0 && (
        <p className="text-gray-500 text-sm">No comments yet.</p>
      )}

      {comments.documents.map((comment) => (
        <CommentItem key={comment.$id} comment={comment} />
      ))}
    </section>
  );
};

const CommentItem = ({ comment }: { comment: CommentType }) => {
  const [avatarUrl, setAvatarUrl] = React.useState("");

  React.useEffect(() => {
    (async () => {
      try {
        const buffer = await avatars.getInitials(comment.author.name, 32, 32);
        const url = arrayBufferToUrl(buffer);
        setAvatarUrl(url);
      } catch (error) {
        console.error("Avatar error:", error);
      }
    })();
  }, [comment.author.name]);

  return (
    <div className="flex gap-3 items-start border rounded-md p-3 bg-white/5">
      <picture>
        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={comment.author.name}
            className="w-10 h-10 rounded-full border border-gray-700"
          />
        )}
      </picture>

      <div className="flex flex-col">
        <p className="font-medium text-sm">{comment.author.name}</p>
        <p className="text-sm text-gray-300">{comment.content}</p>
      </div>
    </div>
  );
};

export default Comments;
