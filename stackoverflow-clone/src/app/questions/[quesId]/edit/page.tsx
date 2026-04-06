import { db, questionCollection } from "@/models/name";
import { databases } from "@/models/server/config";
import React from "react";
import EditQues from "./EditQuestion";
import { QuestionType } from "@/types/appwrite";

const Page = async ({
  params,
}: {
  params: { quesId: string; quesName: string };
}) => {
  const question = await databases.getDocument<QuestionType>(
    db,
    questionCollection,
    params.quesId
  );

  return <EditQues question={question} />;
};

export default Page;
