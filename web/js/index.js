const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";
let currentTab = "explore";

document.getElementById("welcomeName").innerText = username;

async function loadStats() {
  try {
    const allRecipes = await eel.get_recipes_advanced("newest", "all", "")();
    document.getElementById("totalRecipesCount").innerText = allRecipes ? allRecipes.length : 0;
    const favIds = await eel.get_my_favorite_ids(username)();
    document.getElementById("totalFavCount").innerText = favIds ? favIds.length : 0;
    const shopList = await eel.shopping_get(username)();
    document.getElementById("totalShopCount").innerText = shopList ? shopList.filter((i) => !i.is_checked).length : 0;
  } catch (e) {
    console.log("Stats error:", e);
  }
}

async function checkNotif() {
  try {
    let count = await eel.get_unread(username)();
    let badge = document.getElementById("notifBadge");
    if (count > 0) {
      badge.innerText = count;
      badge.style.display = "block";
    }
  } catch (e) {}
}

function switchTab(tab) {
  currentTab = tab;
  document.getElementById("tabExplore").classList.toggle("active", tab === "explore");
  document.getElementById("tabFeed").classList.toggle("active", tab === "feed");
  if (tab === "feed") {
    document.getElementById("filterBar").style.display = "none";
    loadFeed();
  } else {
    document.getElementById("filterBar").style.display = "flex";
    applyFilters();
  }
}

async function loadFeed() {
  document.getElementById("loading").style.display = "block";
  document.getElementById("recipeList").style.display = "none";
  let recipes = await eel.get_recipes_feed(username)();
  displayRecipes(recipes || [], []);
  document.getElementById("loading").style.display = "none";
  document.getElementById("recipeList").style.display = "grid";
}

async function applyFilters() {
  document.getElementById("loading").style.display = "block";
  document.getElementById("recipeList").style.display = "none";
  const keyword = document.getElementById("search").value;
  const pantryVal = document.getElementById("pantryInput").value;
  let finalKw = keyword;
  if (pantryVal) finalKw = finalKw ? finalKw + " " + pantryVal : pantryVal;

  const category = document.getElementById("filterCategory").value;
  const sortBy = document.getElementById("sortBy").value;

  try {
    let recipes = await eel.get_recipes_advanced(sortBy, category, finalKw)();
    let favoriteIds = await eel.get_my_favorite_ids(username)();
    displayRecipes(recipes || [], favoriteIds || []);
  } catch (e) {
    console.log(e);
  }

  document.getElementById("loading").style.display = "none";
  document.getElementById("recipeList").style.display = "grid";
}

function displayRecipes(recipes, favoriteIds) {
  const container = document.getElementById("recipeList");
  container.innerHTML = "";

  if (recipes.length === 0) {
    container.innerHTML = "<div style='grid-column:1/-1;text-align:center;padding:50px;background:var(--bg-card);border-radius:16px;border:1px dashed var(--border);color:var(--text-muted);'>Tidak ada resep ditemukan.</div>";
    return;
  }

  recipes.forEach((r) => {
    let isFav = favoriteIds.includes(r.id) ? "active" : "";
    let ratingNum = parseFloat(r.avg_rating).toFixed(1);
    let ratingDisplay = ratingNum > 0 ? `★ ${ratingNum}` : `Baru`;

    container.innerHTML += `
        <div class="card">
            <div class="card-img-container">
                <img src="images/${r.image}" alt="${r.title}" class="card-img" onerror="this.src='images/default_user.png'">
                <div class="meta-badge">
                    <span>${ratingDisplay}</span> • <span>⏱ ${r.cooking_time}m</span>
                </div>
                <button class="fav-toggle" onclick="toggleFavorite(${r.id}, this)"><span class="heart-icon ${isFav}">♥</span></button>
            </div>
            <div class="card-content">
                <h3 class="card-title">${r.title}</h3>
                <div class="card-info">${r.category} • ${r.difficulty}</div>
                <a href="detail.html?id=${r.id}" class="btn-card">Lihat Detail</a>
            </div>
        </div>`;
  });
}

async function toggleFavorite(recipeId, element) {
  const heart = element.querySelector(".heart-icon");
  let result = await eel.toggle_favorite(username, recipeId)();
  if (result === "added") heart.classList.add("active");
  else if (result === "removed") heart.classList.remove("active");
  loadStats();
}

loadStats();
checkNotif();
applyFilters();
