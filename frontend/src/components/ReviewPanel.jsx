import { Send, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";

export default function ReviewPanel({ mediaType, tmdbId }) {
  const { user, getToken } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ title: "", body: "", rating: 8 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadReviews() {
    const data = await api.reviews(mediaType, tmdbId);
    setReviews(data.reviews);
  }

  useEffect(() => {
    setLoading(true);
    loadReviews()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mediaType, tmdbId]);

  async function submitReview(event) {
    event.preventDefault();
    setError("");
    try {
      await api.saveReview(mediaType, Number(tmdbId), form, getToken);
      setForm({ title: "", body: "", rating: 8 });
      await loadReviews();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteReview(reviewId) {
    setError("");
    try {
      await api.deleteReview(reviewId, getToken);
      await loadReviews();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="reviews-section">
      <div className="section-heading">
        <h2>Community Reviews</h2>
      </div>

      {user ? (
        <form className="review-form" onSubmit={submitReview}>
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="Review title"
            required
          />
          <textarea
            value={form.body}
            onChange={(event) => setForm({ ...form, body: event.target.value })}
            placeholder="What did you think?"
            required
          />
          <div className="review-actions">
            <label>
              Rating
              <input
                type="number"
                min="1"
                max="10"
                value={form.rating}
                onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
              />
            </label>
            <button className="primary-button" type="submit">
              <Send size={17} />
              Submit
            </button>
          </div>
        </form>
      ) : (
        <p className="notice">
          <Link to="/login">Sign in</Link> to write your own review.
        </p>
      )}

      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="muted">Loading reviews...</p>
      ) : (
        <div className="review-list">
          {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
          {reviews.map((review) => (
            <article className="review-card" key={review.id}>
              <div className="review-card-header">
                <div>
                  <h3>{review.title}</h3>
                  <p className="muted">
                    {review.displayName} rated this {review.rating}/10
                  </p>
                </div>
                {user && review.displayName === (user.displayName || user.email) && (
                  <button
                    className="icon-button"
                    onClick={() => deleteReview(review.id)}
                    aria-label="Delete review"
                    title="Delete review"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
              <p>{review.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
