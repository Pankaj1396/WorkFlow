import { useEffect, useState } from "react";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import {
  getTaskComments,
  addTaskComment,
  deleteComment,
} from "../../api/commentApi";

const TaskComments = ({ taskId, currentUserId, projectOwnerId }) => {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadComments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTaskComments(taskId);
      setComments(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load comments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      loadComments();
    }
  }, [taskId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!text.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      const response = await addTaskComment(taskId, text.trim());

      setComments((previous) => [...previous, response.data]);

      setText("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteComment(commentId);

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete comment.");
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageCircle size={19} className="text-gray-600" />

        <h3 className="font-semibold text-gray-900">
          Comments ({comments.length})
        </h3>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a comment..."
          rows={3}
          maxLength={2000}
          className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-gray-400">
            {text.length}/2000 characters
          </span>

          <button
            type="submit"
            disabled={submitting || !text.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={15} />
            {submitting ? "Posting..." : "Post comment"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-gray-500">Loading comments...</p>
        ) : comments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-5 text-center text-sm text-gray-500">
            No comments yet. Start the discussion.
          </div>
        ) : (
          comments.map((comment) => {
            const authorId = comment.user?._id;

            const canDelete =
              authorId === currentUserId || projectOwnerId === currentUserId;

            return (
              <div
                key={comment._id}
                className="flex items-start gap-3 rounded-lg border border-gray-100 p-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                  {comment.user?.name?.charAt(0).toUpperCase() || "?"}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold text-gray-900">
                      {comment.user?.name || "Unknown user"}
                    </span>

                    <span className="text-xs text-gray-400">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-700">
                    {comment.text}
                  </p>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    title="Delete comment"
                    className="shrink-0 rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};

export default TaskComments;
