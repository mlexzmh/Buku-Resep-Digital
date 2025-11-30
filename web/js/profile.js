const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

const urlParams = new URLSearchParams(window.location.search);
const targetUser = urlParams.get("user") || username;
const isMe = targetUser === username;

document.getElementById("displayName").innerText = targetUser;

if (!isMe) {
  document.getElementById("myProfileActions").style.display = "none";
  document.getElementById("editPicBtn").style.display = "none";
  document.getElementById("btnFollowAction").style.display = "block";
  checkFollowStatus();
}

async function loadProfile() {
  let user = await eel.get_user_data(targetUser)();
  if (user) {
    if (user.profile_pic) document.getElementById("profilePic").src = "images/" + user.profile_pic;
    document.getElementById("followers").innerText = user.followers || 0;
    document.getElementById("following").innerText = user.following || 0;

    let xp = user.xp || 0;
    let level = "Pemula";
    let badgeClass = "level-pemula";
    let nextLevelXp = 100;
    if (xp >= 500) {
      level = "Master Chef 👨‍🍳";
      badgeClass = "level-master";
      nextLevelXp = 1000;
    } else if (xp >= 100) {
      level = "Koki Rumahan 🍳";
      badgeClass = "level-koki";
      nextLevelXp = 500;
    }

    let progress = Math.min((xp / nextLevelXp) * 100, 100);
    document.getElementById("levelBadge").innerHTML = `<span class="level-badge ${badgeClass}">${level}</span>`;
    document.getElementById("xpText").innerText = `${xp} / ${nextLevelXp} XP`;
    document.getElementById("xpFill").style.width = `${progress}%`;
  }
  showSection("myRecipes");
}

async function checkFollowStatus() {
  let isFollowing = await eel.check_follow(username, targetUser)();
  let btn = document.getElementById("btnFollowAction");
  if (isFollowing) {
    btn.innerText = "Unfollow";
    btn.className = "btn btn-danger";
  } else {
    btn.innerText = "Ikuti";
    btn.className = "btn btn-primary";
  }
}

async function toggleFollow() {
  let btn = document.getElementById("btnFollowAction");
  if (btn.innerText === "Ikuti") {
    await eel.follow_user(username, targetUser)();
  } else {
    await eel.unfollow_user(username, targetUser)();
  }
  checkFollowStatus();
  loadProfile();
}

async function changeProfilePic() {
  if (!isMe) return;
  let input = document.getElementById("uploadPic");
  if (input.files.length > 0) {
    let file = input.files[0];
    let fileName = "user_" + username + "_" + Date.now() + ".jpg";
    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async function () {
      await eel.upload_profile_pic(username, fileName, reader.result)();
      document.getElementById("profilePic").src = reader.result;
    };
  }
}

async function openFollowList(type) {
  document.getElementById("userModal").style.display = "flex";
  document.getElementById("searchContainer").style.display = "none";
  document.getElementById("modalTitle").innerText = type === "followers" ? "Pengikut" : "Mengikuti";
  document.getElementById("userResults").innerHTML = "<p style='text-align:center'>Memuat...</p>";

  let users = [];
  if (type === "followers") users = await eel.get_my_followers(targetUser)();
  else users = await eel.get_my_following(targetUser)();

  renderUserList(users);
}

function openSearchUser() {
  document.getElementById("userModal").style.display = "flex";
  document.getElementById("searchContainer").style.display = "flex";
  document.getElementById("modalTitle").innerText = "Cari Teman";
  document.getElementById("userResults").innerHTML = "";
}

async function searchUsers() {
  let kw = document.getElementById("searchUserVal").value;
  let users = await eel.search_users(kw)();
  renderUserList(users);
}

function renderUserList(users) {
  let container = document.getElementById("userResults");
  container.innerHTML = "";
  if (!users || users.length === 0) {
    container.innerHTML = "<p style='text-align:center; color:var(--text-muted);'>Tidak ditemukan.</p>";
    return;
  }
  for (let u of users) {
    container.innerHTML += `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border-bottom:1px solid var(--border); cursor:pointer;" onclick="window.location.href='profile.html?user=${u.username}'">
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="images/${u.profile_pic}" style="width:40px; height:40px; border-radius:50%; object-fit:cover; border:1px solid var(--border);">
                    <div><strong style="font-size:14px;">${u.username}</strong><br><small style="font-size:11px; color:var(--text-muted);">${u.fullname || "User"}</small></div>
                </div>
                <span style="font-size:18px;">👉</span>
            </div>`;
  }
}

async function showSection(type) {
  const container = document.getElementById("recipeList");
  container.innerHTML = "<p style='color:var(--text-muted); text-align:center;'>Memuat...</p>";
  document.getElementById("btnMy").classList.remove("active");
  document.getElementById("btnFav").classList.remove("active");

  if (type === "myRecipes") document.getElementById("btnMy").classList.add("active");
  else document.getElementById("btnFav").classList.add("active");

  try {
    let recipes = [];
    if (type === "myRecipes") recipes = await eel.get_user_created_recipes(targetUser)();
    else recipes = await eel.get_my_favorites(targetUser)(); // FIX: Handle error here in DB

    container.innerHTML = "";
    if (!recipes || recipes.length === 0) {
      container.innerHTML = "<p style='color:var(--text-muted); text-align:center; width:100%; padding:20px;'>Belum ada resep.</p>";
      return;
    }

    recipes.forEach((r) => {
      let ratingNum = parseFloat(r.avg_rating).toFixed(1);
      container.innerHTML += `
                <div class="card">
                    <div class="card-img-container">
                        <img src="images/${r.image}" class="card-img" onerror="this.src='images/default_user.png'">
                        <div class="meta-badge"><span>⭐ ${ratingNum}</span></div>
                    </div>
                    <div class="card-content">
                        <h3 class="card-title">${r.title}</h3>
                        <p class="card-info">${r.category}</p>
                        <a href="detail.html?id=${r.id}" class="btn-card">Lihat</a>
                    </div>
                </div>`;
    });
  } catch (e) {
    console.log(e);
    container.innerHTML = "<p style='color:red; text-align:center;'>Gagal memuat data.</p>";
  }
}

function logout() {
  localStorage.removeItem("username");
  window.location.href = "login.html";
}
loadProfile();
