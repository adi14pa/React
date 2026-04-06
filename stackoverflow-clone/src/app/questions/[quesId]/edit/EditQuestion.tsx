"use client";

import QuestionForm from "@/components/QuestionForm";
import { useAuthStore } from "@/store/Auth";
import slugify from "@/app/utils/slugify";
import { useRouter } from "next/navigation";
import React from "react";
import { QuestionType } from "@/types/appwrite";

const EditQues = ({ question }: { question: QuestionType }) => {
  const { user } = useAuthStore();
  const router = useRouter();

  React.useEffect(() => {
    // Redirect if NOT the author of the question
    if (question.authorId !== user?.$id) {
      router.push(`/questions/${question.$id}/${slugify(question.title)}`);
    }
  }, [question, user, router]);

  if (user?.$id !== question.authorId) return null;

  return (
    <div className="block pb-20 pt-32">
      <div className="container mx-auto px-4">
        <h1 className="mb-10 mt-4 text-2xl">Edit your public question</h1>

        <div className="flex flex-wrap md:flex-row-reverse">
          <div className="w-full md:w-1/3"></div>
          <div className="w-full md:w-2/3">
            <QuestionForm question={question} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditQues;
