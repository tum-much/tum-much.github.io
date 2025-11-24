/*
 * File overview: fetches GitHub Issues, calculates heat scores, renders the leaderboard, and schedules hourly refreshes.
 */

const OWNER = "tum-much";
const REPO = "tum-much.github.io";
const API_URL = `https://api.github.com/repos/${OWNER}/${REPO}/issues?state=open&per_page=100`;
const REFRESH_INTERVAL_MS = 60 * 60 * 1000;

const issuesListEl = document.getElementById("issues-list");
const loadingEl = document.getElementById("loading-state");
const emptyEl = document.getElementById("empty-state");
const errorEl = document.getElementById("error-state");
const lastUpdatedEl = document.getElementById("last-updated");
const refreshBtn = document.getElementById("refresh-btn");

const intlDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const intlRelative = new Intl.RelativeTimeFormat("en-US", {
  numeric: "auto",
});

const MS_IN_MINUTE = 60 * 1000;
const MS_IN_HOUR = 60 * MS_IN_MINUTE;
const MS_IN_DAY = 24 * MS_IN_HOUR;

const formatRelativeTime = (updatedAt) => {
  const delta = Date.now() - new Date(updatedAt).getTime();
  if (delta > MS_IN_DAY) {
    return intlDate.format(new Date(updatedAt));
  }
  if (delta > MS_IN_HOUR) {
    const hours = Math.round(delta / MS_IN_HOUR);
    return intlRelative.format(-hours, "hour");
  }
  const minutes = Math.max(1, Math.round(delta / MS_IN_MINUTE));
  return intlRelative.format(-minutes, "minute");
};

const computeHotScore = (issue) => {
  const likes = issue.reactions?.["+1"] ?? 0; // Heat score needs GitHub +1 reactions
  const comments = issue.comments ?? 0; // Comments count comes directly from the API
  return likes + comments; // Simple scoring: likes + comments
};

const sanitizeText = (text) =>
  text.replace(/</g, "&lt;").replace(/>/g, "&gt;"); // Prevent basic XSS vectors

const renderIssues = (issues) => {
  issuesListEl.innerHTML = issues
    .map((issue, index) => {
      const excerpt =
        issue.body && issue.body.length > 280
          ? `${issue.body.slice(0, 277)}...`
          : issue.body ?? "";
      const labelsMarkup =
        issue.labels
          ?.map((label) => {
            const rawColor = label.color ? `#${label.color}` : "#94a3b8"; // Preserve the label color coming from GitHub
            const bgColor = `${rawColor}20`; // Use a translucent fill for readability
            return `<span class="label" style="background-color:${bgColor};color:${rawColor}">${sanitizeText(
              label.name
            )}</span>`;
          })
          .join("") ?? "";
      return `
        <li class="issue-card">
          <div class="issue-header">
            <span class="issue-rank">#${index + 1}</span>
            <div>
              <h2 class="issue-title">
                <a href="${issue.html_url}" target="_blank" rel="noopener noreferrer">
                  ${sanitizeText(issue.title)}
                </a>
              </h2>
              <div class="issue-body">${sanitizeText(excerpt)}</div>
              <div class="labels">${labelsMarkup}</div>
            </div>
          </div>
          <div class="issue-meta">
            <span class="tag">🔥 Score ${computeHotScore(issue)}</span>
            <span class="tag">👍 Likes ${issue.reactions?.["+1"] ?? 0}</span>
            <span class="tag">💬 Comments ${issue.comments}</span>
            <span class="tag">👤 ${issue.user?.login ?? "Unknown"}</span>
            <span class="tag">🕒 ${formatRelativeTime(issue.updated_at)}</span>
          </div>
        </li>
      `;
    })
    .join("");
};

const toggleState = (state) => {
  loadingEl.classList.toggle("hidden", state !== "loading");
  emptyEl.classList.toggle("hidden", state !== "empty");
  errorEl.classList.toggle("hidden", state !== "error");
};

const loadIssues = async () => {
  toggleState("loading");
  errorEl.textContent = "";
  try {
    const response = await fetch(API_URL, {
      headers: {
        Accept: "application/vnd.github+json",
      },
    });
    if (!response.ok) {
      throw new Error(`GitHub API responded with ${response.status}`);
    }
    const issues = await response.json();
    const filtered = issues.filter((issue) => !issue.pull_request); // Remove pull requests
    if (filtered.length === 0) {
      toggleState("empty");
      issuesListEl.innerHTML = "";
    } else {
      toggleState("");
      const ranked = filtered
        .map((issue) => ({
          ...issue,
          hotScore: computeHotScore(issue),
        }))
        .sort((a, b) => b.hotScore - a.hotScore);
      renderIssues(ranked);
    }
    lastUpdatedEl.textContent = intlDate.format(new Date());
  } catch (error) {
    console.error(error);
    toggleState("error");
    errorEl.textContent = `Failed to load issues: ${error.message}`;
  }
};

refreshBtn.addEventListener("click", () => {
  loadIssues(); // Manual refresh trigger
});

loadIssues(); // Initial load when the page boots
setInterval(() => loadIssues(), REFRESH_INTERVAL_MS); // Hourly refresh cadence

