"use client";

import { databases } from "@/models/server/config";
import { db, voteCollection } from "@/models/name";
import { useAuthStore } from "@/store/Auth";
import { cn } from "@/lib/utils";
import { IconCaretUpFilled, IconCaretDownFilled } from "@tabler/icons-react";
import { Models, Query } from "appwrite";
import { useRouter } from "next/navigation";
import React from "react";
import { VoteType } from "@/types/vote";

interface VoteButtonsProps {
  type: "question" | "answer";
  id: string;

  // These come from backend when rendering card
  upvotes: Models.DocumentList<Models.Document>;
  downvotes: Models.DocumentList<Models.Document>;

  className?: string;
}

const VoteButtons = ({
  type,
  id,
  upvotes,
  downvotes,
  className,
}: VoteButtonsProps) => {
  const router = useRouter();
  const { user } = useAuthStore();

  // Correctly typed current vote
  const [votedDocument, setVotedDocument] = React.useState<VoteType | null>(
    null
  );

  const [voteResult, setVoteResult] = React.useState(
    upvotes.total - downvotes.total
  );

  // ------------------------------------------------------------
  // Load user's existing vote
  // ------------------------------------------------------------
  React.useEffect(() => {
    if (!user) return;

    (async () => {
      try {
        const response: Models.DocumentList<VoteType> =
          await databases.listDocuments(db, voteCollection, [
            Query.equal("type", type),
            Query.equal("typeId", id),
            Query.equal("votedById", user.$id),
          ]);

        setVotedDocument(response.documents[0] || null);
      } catch (error) {
        console.error("Error loading vote:", error);
      }
    })();
  }, [user, id, type]);

  // ------------------------------------------------------------
  // API Call Handler
  // ------------------------------------------------------------
  const sendVoteToAPI = async (voteStatus: "upvoted" | "downvoted") => {
    const response = await fetch(`/api/vote`, {
      method: "POST",
      body: JSON.stringify({
        votedById: user?.$id,
        voteStatus,
        type,
        typeId: id,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw data;
    return data.data;
  };

  // ------------------------------------------------------------
  // UPVOTE
  // ------------------------------------------------------------
  const toggleUpvote = async () => {
    if (!user) return router.push("/login");

    try {
      const result = await sendVoteToAPI("upvoted");

      setVoteResult(result.voteResult);
      setVotedDocument(result.document as VoteType);
    } catch (error: any) {
      alert(error?.message || "Failed to upvote");
    }
  };

  // ------------------------------------------------------------
  // DOWNVOTE
  // ------------------------------------------------------------
  const toggleDownvote = async () => {
    if (!user) return router.push("/login");

    try {
      const result = await sendVoteToAPI("downvoted");

      setVoteResult(result.voteResult);
      setVotedDocument(result.document as VoteType);
    } catch (error: any) {
      alert(error?.message || "Failed to downvote");
    }
  };

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col items-center justify-start gap-y-4",
        className
      )}
    >
      {/* UPVOTE */}
      <button
        onClick={toggleUpvote}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full border p-1 duration-200 hover:bg-white/10",
          votedDocument?.voteStatus === "upvoted"
            ? "border-orange-500 text-orange-500"
            : "border-white/30"
        )}
      >
        <IconCaretUpFilled size={20} />
      </button>

      {/* NET VOTE */}
      <span className="text-lg font-semibold">{voteResult}</span>

      {/* DOWNVOTE */}
      <button
        onClick={toggleDownvote}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full border p-1 duration-200 hover:bg-white/10",
          votedDocument?.voteStatus === "downvoted"
            ? "border-orange-500 text-orange-500"
            : "border-white/30"
        )}
      >
        <IconCaretDownFilled size={20} />
      </button>
    </div>
  );
};

export default VoteButtons;
