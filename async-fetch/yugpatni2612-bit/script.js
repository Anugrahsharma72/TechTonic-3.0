const form = document.getElementById("search-form");
const input = document.getElementById("username-input");
const statusEl = document.getElementById("status");
const cardEl = document.getElementById("profile-card");

function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

function hideStatus() {
  statusEl.className = "status hidden";
}

function renderCard(user) {
  cardEl.replaceChildren();

  const header = document.createElement("div");
  header.className = "card-header";

  const avatar = document.createElement("img");
  avatar.className = "avatar";
  avatar.src = user.avatar_url;
  avatar.alt = `${user.login} avatar`;

  const info = document.createElement("div");
  const name = document.createElement("div");
  name.className = "name";
  name.textContent = user.name || user.login;

  const login = document.createElement("div");
  login.className = "login";
  login.textContent = `@${user.login}`;

  info.append(name, login);
  header.append(avatar, info);

  const bio = document.createElement("p");
  bio.className = "bio";
  bio.textContent = user.bio || "No bio available.";

  const stats = document.createElement("div");
  stats.className = "stats";

  const repoStat = document.createElement("div");
  repoStat.className = "stat";
  const repoVal = document.createElement("span");
  repoVal.className = "stat-value";
  repoVal.textContent = user.public_repos;
  const repoLbl = document.createElement("span");
  repoLbl.className = "stat-label";
  repoLbl.textContent = "Public Repos";
  repoStat.append(repoVal, repoLbl);

  const followerStat = document.createElement("div");
  followerStat.className = "stat";
  const followerVal = document.createElement("span");
  followerVal.className = "stat-value";
  followerVal.textContent = user.followers;
  const followerLbl = document.createElement("span");
  followerLbl.className = "stat-label";
  followerLbl.textContent = "Followers";
  followerStat.append(followerVal, followerLbl);

  stats.append(repoStat, followerStat);

  const link = document.createElement("a");
  link.className = "profile-link";
  link.href = user.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "View GitHub Profile";

  cardEl.append(header, bio, stats, link);
  cardEl.classList.remove("hidden");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = input.value.trim();

  if (!username) {
    cardEl.classList.add("hidden");
    showStatus("Please enter a GitHub username.", "error");
    return;
  }

  cardEl.classList.add("hidden");
  showStatus("Loading profile...", "loading");

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("User not found (404). Please check the username.");
      }
      if (response.status === 403) {
        throw new Error("GitHub API rate limit exceeded (403). Try again later.");
      }
      throw new Error(`Request failed (${response.status}).`);
    }

    const data = await response.json();
    hideStatus();
    renderCard(data);
  } catch (err) {
    showStatus(err.message || "Network error. Please try again.", "error");
  }
});
