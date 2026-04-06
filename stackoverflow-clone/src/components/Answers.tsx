"use client";

import React from "react";
import { Models } from "appwrite";
import VoteButtons from "./VoteButtons";
import { useAuthStore } from "@/src/store/Auth";
import { avatars } from "@/src/models/server/config";
import RTE, { MarkdownPreview } from "./RTE";
import Comments from "./Comments";
import slugify from "@/src/app/utils/slugify";
import Link from "next/link";
import { IconTrash } from "@tabler/icons-react";

import { AnswerType } from "@/src/types/appwrite";
import { arrayBufferToUrl } from "@/src/app/utils/arrayBufferToUrl";

interface AnswersProps {
  answers: Models.DocumentList<AnswerType>;
  questionId: string;
}

const Answers = ({ answers: _answers, questionId }: AnswersProps) => {
  const [answers, setAnswers] =
    React.useState<Models.DocumentList<AnswerType>>(_answers);

  const [newAnswer, setNewAnswer] = React.useState("");
  const { user } = useAuthStore();

  /* ------------------------------------------------------------ */
  /* Add Answer */
  /* ------------------------------------------------------------ */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newAnswer || !user) return;

    try {
      const response = await fetch("/api/answer", {
        method: "POST",
        body: JSON.stringify({
          questionId,
          answer: newAnswer,
          authorId: user.$id,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw data;

      setNewAnswer("");

      const newDoc: AnswerType = {
        ...data,
        author: user,
        upvotesDocuments: { documents: [], total: 0 },
        downvotesDocuments: { documents: [], total: 0 },
        comments: { documents: [], total: 0 },
      };

      setAnswers((prev) => ({
        total: prev.total + 1,
        documents: [newDoc, ...prev.documents],
      }));
    } catch (error: any) {
      alert(error?.message || "Error adding answer");
    }
  };

  /* ------------------------------------------------------------ */
  /* Delete Answer */
  /* ------------------------------------------------------------ */
  const deleteAnswer = async (answerId: string) => {
    try {
      const res = await fetch("/api/answer", {
        method: "DELETE",
        body: JSON.stringify({ answerId }),
      });
      const data = await res.json();
      if (!res.ok) throw data;

      setAnswers((prev) => ({
        total: prev.total - 1,
        documents: prev.documents.filter((a) => a.$id !== answerId),
      }));
    } catch (err: any) {
      alert(err?.message || "Error deleting answer");
    }
  };

  return (
    <>
      <h2 className="mb-4 text-xl">{answers.total} Answers</h2>

      {answers.documents.map((answer) => (
        <AnswerItem
          key={answer.$id}
          answer={answer}
          user={user}
          deleteAnswer={deleteAnswer}
        />
      ))}

      {/* Write answer */}
      <hr className="my-4 border-white/40" />

      <form onSubmit={handleSubmit} className="space-y-2">
        <h2 className="mb-4 text-xl">Your Answer</h2>

        <RTE value={newAnswer} onChange={(val) => setNewAnswer(val || "")} />

        <button className="rounded bg-orange-500 px-4 py-2 font-bold text-white hover:bg-orange-600">
          Post Your Answer
        </button>
      </form>
    </>
  );
};

export default Answers;

/* -------------------------------------------------------------------------- */
/*                             ANSWER ITEM COMPONENT                           */
/* -------------------------------------------------------------------------- */

const AnswerItem = ({
  answer,
  user,
  deleteAnswer,
}: {
  answer: AnswerType;
  user: any;
  deleteAnswer: (id: string) => void;
}) => {
  const [avatarUrl, setAvatarUrl] = React.useState("");

  React.useEffect(() => {
    (async () => {
      try {
        const buffer = await avatars.getInitials(answer.author.name, 36, 36);
        setAvatarUrl(arrayBufferToUrl(buffer));
      } catch (err) {
        console.error("Avatar load error:", err);
      }
    })();
  }, [answer.author.name]);

  return (
    <div className="flex gap-4">
      <div className="flex shrink-0 flex-col items-center gap-4">
        <VoteButtons
          type="answer"
          id={answer.$id}
          upvotes={answer.upvotesDocuments}
          downvotes={answer.downvotesDocuments}
        />

        {user?.$id === answer.authorId && (
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full border border-red-500 p-1 text-red-500"
            onClick={() => deleteAnswer(answer.$id)}
          >
            <IconTrash className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="w-full overflow-auto">
        <MarkdownPreview className="rounded-xl p-4" source={answer.content} />

        {/* Author Card */}
        <div className="mt-4 flex items-center justify-end gap-1">
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt={answer.author.name}
              className="rounded-lg"
            />
          )}

          <div className="leading-tight">
            <Link
              href={`/users/${answer.author.$id}/${slugify(
                answer.author.name
              )}`}
              className="text-orange-500 hover:text-orange-600"
            >
              {answer.author.name}
            </Link>
            <p>
              <strong>{answer.author.reputation}</strong>
            </p>
          </div>
        </div>

        <Comments
          comments={answer.comments}
          className="mt-4"
          type="answer"
          typeId={answer.$id}
        />

        <hr className="my-4 border-white/40" />
      </div>
    </div>
  );
};
