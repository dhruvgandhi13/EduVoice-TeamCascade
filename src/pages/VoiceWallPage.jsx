import { useState, useEffect, useMemo, useRef } from "react";
import { useFeedback } from "../context/FeedbackContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useDebounce } from "../hooks/useDebounce.js";
import { SUGGESTION_CATEGORIES } from "../data/initialData.js";
import {
  loadPollsPromise,
  votePollPromise,
} from "../services/feedbackService.js";
import Footer from "../components/Footer.jsx";

function VoiceWallPage() {
  const {
    suggestions,
    courseData,
    createSuggestion,
    toggleUpvoteSuggestion,
    updateSuggestionStatus,
    deleteSuggestion,
  } = useFeedback();
  const { isAuthenticated, isAdmin, currentUser } = useAuth();
  const { showToast } = useToast();

  const lockedCourse =
    isAuthenticated && !isAdmin ? currentUser?.department || "" : "";

  const [activeTab, setActiveTab] = useState("wall"); // "wall" | "polls"

  // ── Tab 1: Student Voice Wall (Upvote & Improvement Board) ──
  const [wallSearch, setWallSearch] = useState("");
  const debouncedWallSearch = useDebounce(wallSearch, 250);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortWall, setSortWall] = useState("upvotes");
  const [upvotedIds, setUpvotedIds] = useState([]);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState("Curriculum");
  const [newCourse, setNewCourse] = useState(
    () => lockedCourse || Object.keys(courseData)[0] || "B.E CSE"
  );
  const [postingIdea, setPostingIdea] = useState(false);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (lockedCourse) setNewCourse(lockedCourse);
  }, [lockedCourse]);

  // ── Tab 2: Campus Quick Polls ──
  const [polls, setPolls] = useState([]);
  const [votedPolls, setVotedPolls] = useState({});
  const [pollTopic, setPollTopic] = useState("All");

  useEffect(() => {
    let active = true;
    loadPollsPromise().then(({ polls: loadedPolls, voted }) => {
      if (!active) return;
      setPolls(loadedPolls);
      setVotedPolls(voted);
    });
    return () => {
      active = false;
    };
  }, []);

  const pollTopics = useMemo(() => {
    const topics = Array.from(new Set(polls.map((p) => p.topic).filter(Boolean)));
    return ["All", ...topics];
  }, [polls]);

  const visiblePolls = useMemo(() => {
    if (pollTopic === "All") return polls;
    return polls.filter((p) => p.topic === pollTopic);
  }, [polls, pollTopic]);

  const filteredSuggestions = useMemo(() => {
    const q = debouncedWallSearch.trim().toLowerCase();
    return [...suggestions]
      .filter((s) => {
        const okCat = categoryFilter === "All" || s.category === categoryFilter;
        const okText =
          !q ||
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q);
        return okCat && okText;
      })
      .sort((a, b) => {
        if (sortWall === "newest") {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        return (b.upvotes || 0) - (a.upvotes || 0);
      });
  }, [suggestions, debouncedWallSearch, categoryFilter, sortWall]);

  async function handlePostIdea(e) {
    e.preventDefault();
    setPostingIdea(true);
    try {
      await createSuggestion({
        title: newTitle,
        description: newDesc,
        category: newCategory,
        course: lockedCourse || newCourse,
      });
      setNewTitle("");
      setNewDesc("");
      showToast("Suggestion posted to the Campus Voice Wall!");
    } catch (err) {
      showToast(err.message || "Could not post suggestion.", "error");
      titleInputRef.current?.focus();
    } finally {
      setPostingIdea(false);
    }
  }

  async function handleToggleUpvote(id) {
    const already = upvotedIds.includes(id);
    setUpvotedIds((prev) =>
      already ? prev.filter((item) => item !== id) : [...prev, id]
    );
    await toggleUpvoteSuggestion(id, !already);
  }

  async function handleVotePoll(pollId, optionId) {
    try {
      const { polls: nextPolls, voted } = await votePollPromise(pollId, optionId);
      setPolls(nextPolls);
      setVotedPolls(voted);
      showToast("Poll vote recorded!");
    } catch (err) {
      showToast(err.message || "You already voted on this poll.", "info");
    }
  }

  return (
    <main className="ev-subpage">
      <section className="ev-subpage-hero">
        <span className="badge">📢 Campus Voice &amp; Student Polls</span>
        <h1>
          Student <span>Voice Wall.</span>
        </h1>
        <p>
          Propose and upvote course improvements, and share your opinion in quick
          campus-wide student polls.
        </p>

        <div className="ev-hub-tabs" role="tablist" aria-label="Voice Wall sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "wall"}
            className={`ev-filter-pill ${activeTab === "wall" ? "active" : ""}`}
            onClick={() => setActiveTab("wall")}
          >
            📢 Improvement Wall ({suggestions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "polls"}
            className={`ev-filter-pill ${activeTab === "polls" ? "active" : ""}`}
            onClick={() => setActiveTab("polls")}
          >
            📊 Campus Polls ({polls.length})
          </button>
        </div>
      </section>

      <section className="ev-subpage-content">
        {activeTab === "wall" ? (
          <div className="ev-wall-layout">
            <form className="ev-panel-card ev-crud-form" onSubmit={handlePostIdea}>
              <h3>Propose an Improvement</h3>
              <p className="ev-muted">
                Share a constructive idea for labs, curriculum, or teaching.
              </p>
              <input
                ref={titleInputRef}
                type="text"
                placeholder="Idea title (e.g. Add recorded DSA lab solutions)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
              <div className="ev-wall-selects">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  aria-label="Suggestion category"
                >
                  {SUGGESTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={lockedCourse || newCourse}
                  disabled={Boolean(lockedCourse)}
                  onChange={(e) => setNewCourse(e.target.value)}
                  aria-label="Target course"
                >
                  {Object.keys(courseData).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                className="fb-textarea"
                style={{ minHeight: "110px" }}
                placeholder="Explain how this change helps students..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                required
              />
              <button type="submit" className="btn primary" disabled={postingIdea}>
                {postingIdea ? "Posting..." : "Post to Voice Wall"}
              </button>
            </form>

            <div>
              <div className="vp-filters">
                <input
                  type="text"
                  placeholder="Search campus ideas..."
                  value={wallSearch}
                  onChange={(e) => setWallSearch(e.target.value)}
                  aria-label="Search campus ideas"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter ideas by category"
                >
                  <option value="All">All Categories</option>
                  {SUGGESTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={sortWall}
                  onChange={(e) => setSortWall(e.target.value)}
                  aria-label="Sort suggestions"
                >
                  <option value="upvotes">Most Upvoted</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>

              {filteredSuggestions.length === 0 ? (
                <div className="vp-no-match">
                  No suggestions match your search or category.
                </div>
              ) : (
                <div className="ev-wall-list">
                  {filteredSuggestions.map((item) => {
                    const voted = upvotedIds.includes(item.id);
                    return (
                      <article key={item.id} className="ev-wall-card">
                        <button
                          type="button"
                          className={`ev-upvote-btn ${voted ? "voted" : ""}`}
                          onClick={() => handleToggleUpvote(item.id)}
                          aria-label={`Upvote ${item.title}`}
                        >
                          <span>▲</span>
                          <strong>{item.upvotes || 0}</strong>
                        </button>

                        <div className="ev-wall-body">
                          <div className="ev-wall-meta">
                            <span className="vp-meta-pill vp-pill-course">
                              {item.course}
                            </span>
                            <span className="vp-meta-pill vp-pill-sem">
                              {item.category}
                            </span>
                            <span
                              className={`ev-status-badge ${
                                item.status === "Implemented"
                                  ? "ev-status-resolved"
                                  : item.status === "Planned"
                                  ? "ev-status-reviewed"
                                  : "ev-status-pending"
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <h3>{item.title}</h3>
                          <p>{item.description}</p>

                          {isAdmin && (
                            <div className="ev-wall-admin-bar">
                              <select
                                className="ev-status-select"
                                value={item.status}
                                onChange={(e) =>
                                  updateSuggestionStatus(item.id, e.target.value)
                                }
                                aria-label="Change suggestion status"
                              >
                                <option value="Under Review">Under Review</option>
                                <option value="Planned">Planned</option>
                                <option value="Implemented">Implemented</option>
                              </select>
                              <button
                                type="button"
                                className="vp-delete-btn"
                                title="Delete suggestion"
                                onClick={() => deleteSuggestion(item.id)}
                              >
                                🗑
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="ev-gallery-filters" role="group" aria-label="Poll topics">
              {pollTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  className={`ev-filter-pill ${
                    pollTopic === topic ? "active" : ""
                  }`}
                  onClick={() => setPollTopic(topic)}
                >
                  {topic}
                </button>
              ))}
            </div>

            <div className="ev-charts-grid">
              {visiblePolls.map((poll) => {
                const totalVotes = poll.options.reduce(
                  (sum, o) => sum + o.votes,
                  0
                );
                const chosen = votedPolls[poll.id];
                return (
                  <section key={poll.id} className="ev-panel-card">
                    <div className="ev-card-head-row" style={{ marginBottom: "8px" }}>
                      <span className="eyebrow">{poll.topic.toUpperCase()} POLL</span>
                      <span className="ev-muted">{totalVotes} votes</span>
                    </div>
                    <h3>{poll.question}</h3>
                    <div className="ev-poll-options">
                      {poll.options.map((opt) => {
                        const pct = totalVotes
                          ? Math.round((opt.votes / totalVotes) * 100)
                          : 0;
                        const isMine = chosen === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={`ev-poll-option ${isMine ? "selected" : ""}`}
                            onClick={() => handleVotePoll(poll.id, opt.id)}
                          >
                            <div className="ev-poll-top">
                              <span>
                                {isMine ? "✓ " : ""}
                                {opt.label}
                              </span>
                              <strong>
                                {pct}% ({opt.votes})
                              </strong>
                            </div>
                            <div className="ev-bar-track">
                              <div
                                className="ev-bar-fill"
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}

export default VoiceWallPage;
