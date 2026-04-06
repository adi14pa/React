import { db } from "../name";
import createAnswerCollection from "./anwser.collection";
import createCommentCollection from "./comment.collection";
import createQuestionCollection from "./question.collection";
import createVoteCollection from "./vote.collection";

import { databases } from "./config";

export default async function getOrCreateDB() {
  try {
    // Check if DB exists
    await databases.get(db);
    console.log("Database connected (already exists)");
  } catch (error) {
    // Create DB if missing
    try{
    await databases.create(db, db);
    console.log("Database created");
  } catch(err){
     console.log("Error creating database",err);
  }
}

  // ALWAYS run collection creation
  await Promise.all([
    createQuestionCollection(),
    createAnswerCollection(),
    createCommentCollection(),
    createVoteCollection(),
  ]);

  console.log("All collections created or already exist");

  return databases;
}
