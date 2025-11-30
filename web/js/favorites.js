const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

async function loadFavorites() {
  const recipes = await eel.get_my_favorites(username)();
  const container = document.getElementById("favList");
  container.innerHTML = "";
  if (recipes.length === 0) {
    container.innerHTML = "<p style='text-align:center;width:100%;color:#888;'>Belum ada favorit.</p>";
    return;
  }
  recipes.forEach((r) => {
    let ratingNum = parseFloat(r.avg_rating).toFixed(1);
    let ratingDisplay = ratingNum > 0 ? `⭐ ${ratingNum}` : `🆕 Baru`;
    const card = `
            <div class="card">
                <div style="position: relative;">
                    <img src="images/${r.image}" alt="${r.title}">
                    <span style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 3px 8px; border-radius: 10px; font-size: 12px;">⏱️ ${r.cooking_time} mnt</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: start; margin-top: 15px;">
                    <h3 class="card-title" style="margin-top: 0; font-size: 16px;">${r.title}</h3>
                    <span style="font-size: 12px; font-weight: bold; color: #fbc02d; background: #fffde7; padding: 2px 6px; border-radius: 5px;">${ratingDisplay}</span>
                </div>
                <p class="card-category">${r.category} • ${r.difficulty}</p>
                <button class="fav-btn" onclick="removeFav(${r.id})"><span class="heart active">&hearts;</span></button>
                <a href="detail.html?id=${r.id}" class="btn btn-secondary" style="width:100%; text-align:center; margin-top: auto;">Lihat Detail</a>
            </div>`;
    container.innerHTML += card;
  });
}
async function removeFav(id) {
  if (confirm("Hapus favorit?")) {
    await eel.toggle_favorite(username, id)();
    loadFavorites();
  }
}
loadFavorites();
