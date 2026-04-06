"use client";

import Answers from "@/components/Answers";
import Comments from "@/components/Comments";
import { MarkdownPreview } from "@/components/RTE";
import VoteButtons from "@/components/VoteButtons";
import { Particles } from "@/componentss/ui/particles";
import { ShimmerButton } from "@/componentss/ui/shimmer-button";

import {
  answerCollection,
  db,
  voteCollection,
  questionCollection,
  commentCollection,
  questionAttachmentBucket,
} from "@/models/name";

import {  avatars, databases, users } from "@/models/server/config";

import { storage } from "@/models/client/conifg";

import { UserPrefs } from "@/store/Auth";
import convertDateToRelativeTime from "@/app/utils/relativeTime";
import slugify from "@/app/utils/slugify";
import Link from "next/link";
import { Query } from "node-appwrite";
import React from "react";

import DeleteQuestion from "./DeleteQuestion";
import EditQuestion from "./EditQuestion";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { AnswerType, CommentType, QuestionType } from "@/types/appwrite";

const Page = async ({
  params,
}: {
  params: { quesId: string; quesName: string };
}) => {
  const [question, answers, upvotes, downvotes, comments] = await Promise.all([
    databases.getDocument<QuestionType>(db, questionCollection, params.quesId),

    databases.listDocuments<AnswerType>(db, answerCollection, [
      Query.orderDesc("$createdAt"),
      Query.equal("questionId", params.quesId),
    ]),

    databases.listDocuments(db, voteCollection, [
      Query.equal("typeId", params.quesId),
      Query.equal("type", "question"),
      Query.equal("voteStatus", "upvoted"),
      Query.limit(1),
    ]),

    databases.listDocuments(db, voteCollection, [
      Query.equal("typeId", params.quesId),
      Query.equal("type", "question"),
      Query.equal("voteStatus", "downvoted"),
      Query.limit(1),
    ]),

    databases.listDocuments<CommentType>(db, commentCollection, [
      Query.equal("type", "question"),
      Query.equal("typeId", params.quesId),
      Query.orderDesc("$createdAt"),
    ]),
  ]);

  // -------------------------------------------
  // Fetch Author
  // -------------------------------------------
  const author = await users.get<UserPrefs>(question.authorId);

  // -------------------------------------------
  // FIX: Fetch avatar & convert to browser URL
  // -------------------------------------------
  const avatarBuffer = await avatars.getInitials(author.name, 36, 36);
  const avatarBlob = new Blob([avatarBuffer], { type: "image/png" });
  const avatarUrl = URL.createObjectURL(avatarBlob);

  // -------------------------------------------
  // Map Comments
  // -------------------------------------------
  comments.documents = await Promise.all(
    comments.documents.map(async (comment) => {
      const user = await users.get<UserPrefs>(comment.authorId);

      return {
        ...(comment as CommentType),
        author: {
          $id: user.$id,
          name: user.name,
          reputation: user.prefs.reputation,
        },
      } as CommentType;
    })
  );

  // -------------------------------------------
  // Map Answers + comments + votes
  // -------------------------------------------
  answers.documents = await Promise.all(
    answers.documents.map(async (answer) => {
      const [ansAuthor, ansComments, upv, downv] = await Promise.all([
        users.get<UserPrefs>(answer.authorId),

        databases.listDocuments<CommentType>(db, commentCollection, [
          Query.equal("typeId", answer.$id),
          Query.equal("type", "answer"),
          Query.orderDesc("$createdAt"),
        ]),

        databases.listDocuments(db, voteCollection, [
          Query.equal("typeId", answer.$id),
          Query.equal("type", "answer"),
          Query.equal("voteStatus", "upvoted"),
        ]),

        databases.listDocuments(db, voteCollection, [
          Query.equal("typeId", answer.$id),
          Query.equal("type", "answer"),
          Query.equal("voteStatus", "downvoted"),
        ]),
      ]);

      ansComments.documents = await Promise.all(
        ansComments.documents.map(async (cmt) => {
          const u = await users.get<UserPrefs>(cmt.authorId);

          return {
            ...(cmt as CommentType),
            author: {
              $id: u.$id,
              name: u.name,
              reputation: u.prefs.reputation,
            },
          };
        })
      );

      return {
        ...(answer as AnswerType),
        comments: ansComments,
        upvotesDocuments: upv,
        downvotesDocuments: downv,
        author: {
          $id: ansAuthor.$id,
          name: ansAuthor.name,
          reputation: ansAuthor.prefs.reputation,
        },
      } as AnswerType;
    })
  );

  // -------------------------------------------
  // UI
  // -------------------------------------------
  return (
    <TracingBeam className="container pl-6">
      <Particles
        className="fixed inset-0 h-full w-full"
        quantity={500}
        ease={100}
        color="#ffffff"
        refresh
      />

      <div className="relative mx-auto px-4 pb-20 pt-36">
        <div className="flex">
          <div className="w-full">
            <h1 className="mb-1 text-3xl font-bold">{question.title}</h1>

            <div className="flex gap-4 text-sm">
              <span>
                Asked {convertDateToRelativeTime(new Date(question.$createdAt))}
              </span>
              <span>Answers {answers.total}</span>
              <span>Votes {upvotes.total + downvotes.total}</span>
            </div>
          </div>

          <Link href="/questions/ask" className="ml-auto inline-block">
            <ShimmerButton className="shadow-2xl">
              <span className="text-sm lg:text-lg text-white">
                Ask a question
              </span>
            </ShimmerButton>
          </Link>
        </div>

        <hr className="my-4 border-white/40" />

        <div className="flex gap-4">
          {/* Left: Vote / Edit / Delete */}
          <div className="flex flex-col shrink-0 items-center gap-4">
            <VoteButtons
              type="question"
              id={question.$id}
              className="w-full"
              upvotes={upvotes}
              downvotes={downvotes}
            />

            <EditQuestion
              questionId={question.$id}
              questionTitle={question.title}
              authorId={question.authorId}
            />

            <DeleteQuestion
              questionId={question.$id}
              authorId={question.authorId}
            />
          </div>

          {/* Right Content */}
          <div className="w-full overflow-auto">
            <MarkdownPreview
              source={question.content}
              className="rounded-xl p-4"
            />

            {question.attachmentId && (
              <picture>
                <img
                  src={storage.getFilePreview(
                    questionAttachmentBucket,
                    question.attachmentId
                  )}
                  alt={question.title}
                  className="mt-3 rounded-lg"
                />
              </picture>
            )}

            {/* Tags */}
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              {question.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/questions?tag=${tag}`}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20"
                >
                  #{tag}
                </Link>
              ))}
            </div>

            {/* Author */}
            <div className="mt-4 flex items-center justify-end gap-2">
              <img src={avatarUrl} alt={author.name} className="rounded-lg" />

              <div>
                <Link
                  href={`/users/${author.$id}/${slugify(author.name)}`}
                  className="text-orange-500 hover:text-orange-600"
                >
                  {author.name}
                </Link>
                <p>
                  <strong>{author.prefs.reputation}</strong>
                </p>
              </div>
            </div>

            <Comments
              comments={comments}
              type="question"
              typeId={question.$id}
              className="mt-4"
            />

            <hr className="my-4 border-white/40" />
          </div>
        </div>

        <Answers answers={answers} questionId={question.$id} />
      </div>
    </TracingBeam>
  );
};

export default Page;
