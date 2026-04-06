import { Models } from "appwrite";

// ---------------------------------------
// User
// ---------------------------------------
export interface UserType {
  $id: string;
  name: string;
  reputation: number;
}

// ---------------------------------------
// Comment
// ---------------------------------------
export interface CommentType extends Models.Document {
  content: string;
  authorId: string;
  author: UserType;
}

// ---------------------------------------
// Answer
// ---------------------------------------
export interface AnswerType extends Models.Document {
  content: string;
  authorId: string;
  author: UserType;

  // Votes should be more specific, not raw Documents
  upvotesDocuments: Models.DocumentList<Models.Document>;
  downvotesDocuments: Models.DocumentList<Models.Document>;

  // IMPORTANT: comments must use CommentType
  comments: Models.DocumentList<CommentType>;
}

// ---------------------------------------
// Question
// ---------------------------------------
export interface QuestionType extends Models.Document {
  title: string;
  content: string;
  authorId: string;
  author: UserType;
  tags: string[];
  attachmentId?: string;

  totalVotes: number;
  totalAnswers: number;


  
}
