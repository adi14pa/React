"use client";

import React from "react";
import Link from "next/link";
import slugify from "@/app/utils/slugify";
import { Models } from "appwrite";

import { avatars } from "@/models/server/config";
import { arrayBufferToUrl } from "@/app/utils/arrayBufferToUrl";

import { QuestionType } from "@/types/appwrite";

interface QuestionCardProps {
  question: QuestionType;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question }) => {
  const [avatarUrl, setAvatarUrl] = React.useState("");

  // Load avatar from Appwrite (returns ArrayBuffer)
  React.useEffect(() => {
    (async () => {
      try {
        const buffer = await avatars.getInitials(question.author.name, 40, 40);

        const url = arrayBufferToUrl(buffer);
        setAvatarUrl(url);
      } catch (error) {
        console.error("Avatar load error:", error);
      }
    })();
  }, [question.author.name]);

  return (
    <div className="w-full rounded-xl border border-gray-700 bg-white/5 p-5 backdrop-blur-md hover:bg-white/10 transition">
      {/* Title */}
      <Link
        href={`/questions/${question.$id}/${slugify(question.title)}`}
        className="text-xl font-semibold text-orange-400 hover:text-orange-500 duration-150"
      >
        {question.title}
      </Link>

      {/* Content preview */}
      <p className="mt-2 text-gray-300 line-clamp-3">{question.content}</p>

      {/* Tags */}
      <div className="mt-3 flex flex-wrap gap-2">
        {question.tags.map((tag) => (
          <span
            key={tag}
            className="rounded bg-gray-800 px-2 py-1 text-xs text-gray-300"
          >
            #{tag}
          </span>
        ))}
      </div>

      <hr className="my-4 border-gray-700" />

      {/* Footer */}
      <div className="flex items-center justify-between">
        {/* Stats */}
        <div className="flex gap-3 text-sm text-gray-400">
          <span>{question.totalVotes} votes</span>
          <span>{question.totalAnswers} answers</span>
        </div>

        {/* Author */}
        <div className="flex items-center gap-2">
          <picture>
            {avatarUrl && (
              <img
                src={avatarUrl}
                alt={question.author.name}
                className="h-9 w-9 rounded-full border border-gray-700"
              />
            )}
          </picture>

          <div className="leading-tight">
            <Link
              href={`/users/${question.author.$id}/${slugify(
                question.author.name
              )}`}
              className="text-orange-400 hover:text-orange-500 text-sm font-medium"
            >
              {question.author.name}
            </Link>

            <p className="text-xs text-gray-400 font-semibold">
              {question.author.reputation} reputation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
