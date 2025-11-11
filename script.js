const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-button");
const avatar = document.getElementById("avatar");
const nameText = document.getElementById("name");
const usernameText = document.getElementById("username");
const bioText = document.getElementById("bio");
const locationText = document.getElementById("location");
const joinedDateText = document.getElementById("joined-date");
const viewProfileBtn = document.getElementById("profile-link");
const profileContainer = document.getElementById("profile-container");
const followersText = document.getElementById("followers");
const followingText = document.getElementById("following");
const repositoriesText = document.getElementById("repositories");
const companyText = document.getElementById("company");
const blogText = document.getElementById("blog");
const emailText = document.getElementById("email");
const reposContainer = document.getElementById("repositories-container");
const loadingReposText = document.getElementById("loading-repos");
const errorContainer = document.getElementById("error-container");


searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchProfile();
});

searchBtn.addEventListener("click", searchProfile);

async function searchProfile() {
    const username = searchInput.value.trim();

    if (!username) return alert("Please enter a valid username");

    try {
        //reset profile and error container
        profileContainer.classList.add("hidden");
        errorContainer.classList.add("hidden");

        //fetch the profile
        const response = await fetch(`https://api.github.com/users/${username}`);

        if (!response.ok) throw new Error("User not found");
        const userData = await response.json();
        displayProfile(userData);
        fetchRepos(userData.repos_url);

    } catch (error) {
        console.log("Error caught:", error.message);
        showError(error);
    }
}

function displayProfile (user) {
    avatar.src = user.avatar_url;
    nameText.textContent = user.name || user.login;
    usernameText.textContent = `@${user.login}`;
    bioText.textContent = user.bio || "No bio available";

    locationText.textContent = user.location || "Not specified";
    joinedDateText.textContent = formatDate(user.created_at);

    viewProfileBtn.href = user.html_url;
    followersText.textContent = user.followers;
    followingText.textContent = user.following;
    repositoriesText.textContent = user.public_repos;

    if(user.company) companyText.textContent = user.company;
    else companyText.textContent = "Not specified";

    if(user.blog) {
        blogText.textContent = user.blog;
        blogText.href = user.blog.startsWith("https://") ? user.blog : `https://${user.blog}`; 
    }
    else {
        blogText.textContent = "No website";
        blogText.href = "#";
    }

    if(user.email) {
        emailText.textContent = user.email;
        emailText.href = `mailto:${user.email}`; 
    }
    else {
        emailText.textContent = "Not available";
        emailText.href = "#";
    }


    profileContainer.classList.remove("hidden");
}

async function fetchRepos(reposURL) {
    reposContainer.innerHTML = "<div class='loading-repos'>Loading repositories...</div>";

    try {
        const response = await fetch(reposURL + "?sort=updated&per_page=10");
        const repos = await response.json();
        displayRepos(repos);
    } catch (error) {
        reposContainer.innerHTML = `<div class='no-repos'>${error.message}</div>`;
    }
}

function displayRepos(repos) {
    if (repos.length === 0) {
        reposContainer.innerHTML = `<div class='no-repos'>No repositories found</div>`;
        return;
    }

    reposContainer.innerHTML = "";

    repos.forEach(repo => {
        const repoCard = document.createElement("div");
        repoCard.className = "repo-card";

        const updatedAt = formatDate(repo.updated_at);

        repoCard.innerHTML = `
        <a class="repo-name" target="_blank" href="${repo.html_url}">
            <i class="fas fa-code-branch"></i> ${repo.name}
        </a>
        <p class="repo-description">${repo.description || "No description available"}</p>
        <div class="repo-meta">
            ${
                repo.language ? `
                <div class="repo-meta-item">
                    <i class="fas fa-circle"></i> ${repo.language}
                </div>` : ""
            }
            <div class="repo-meta-item">
            <i class="fas fa-star"></i> ${repo.stargazers_count}</div>
            <div class="repo-meta-item">
            <i class="fas fa-code-fork"></i> ${repo.forks_count}</div>
            <div class="repo-meta-item">
            <i class="fas fa-history"></i> ${updatedAt}</div>
        </div>
        `;

        reposContainer.appendChild(repoCard);
    })
}

function formatDate (dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function showError(error) {
    errorContainer.textContent = error.message;
    errorContainer.classList.remove("hidden");
    profileContainer.classList.add("hidden");
}

searchInput.value = "laibatariq110";
searchProfile();