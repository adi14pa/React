import { Models } from "appwrite";

export interface VoteType extends Models.Document {
  voteStatus: "upvoted" | "downvoted";
  type: "question" | "answer";
  typeId: string;
  votedById: string;
}
