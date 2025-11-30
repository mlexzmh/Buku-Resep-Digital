function getRecipeIdFromUrl() {
  const p = new URLSearchParams(window.location.search);
  return p.get("id");
}
let CURRENT_RECIPE_ID = null;
const username = localStorage.getItem("username");
let baseIngredients = [],
  baseServings = 1,
  currentServings = 1;
let recipeSteps = [],
  currentStepIndex = 0;
let cookTimerInterval,
  totalTime = 0,
  timeLeft = 0,
  isCookTimerRunning = false;

async function loadDetail() {
  let id = getRecipeIdFromUrl();
  if (!id) {
    window.location.href = "index.html";
    return;
  }
  CURRENT_RECIPE_ID = parseInt(id);
  let data = await eel.get_recipe(CURRENT_RECIPE_ID)();
  if (data) {
    document.getElementById("title").innerText = data.title;
    document.getElementById("img").src = "images/" + data.image;
    document.getElementById("authorName").innerText = data.author || "Anonim";
    document.getElementById("time").innerText = data.cooking_time || "??";
    document.getElementById("avgRating").innerText = await eel.get_rating_avg(CURRENT_RECIPE_ID)();

    // SIMPAN PORSI DASAR
    baseServings = data.servings || 1;
    currentServings = baseServings;
    document.getElementById("servingsBadge").innerText = baseServings;
    document.getElementById("portionDisplay").innerText = baseServings;

    // SIMPAN BAHAN DASAR UNTUK DIHITUNG
    let ingText = data.ingredients || "";
    baseIngredients = ingText.split("\n").filter((i) => i.trim() !== "");
    renderIngredients(baseIngredients);

    let descText = data.description || "";
    document.getElementById("desc").innerText = descText;
    recipeSteps = descText.split("\n").filter((line) => line.trim() !== "");

    if (data.author !== username) {
      document.getElementById("editBtn").style.display = "none";
      document.getElementById("deleteBtn").style.display = "none";
    }
    if (username) {
      let favIds = await eel.get_my_favorite_ids(username)();
      if (Array.isArray(favIds) && favIds.includes(CURRENT_RECIPE_ID)) {
        document.getElementById("favBtn").innerText = "Hapus Favorit";
      }
    }
    loadReviews();
    loadRecooks();
  } else {
    alert("Not found");
    window.location.href = "index.html";
  }
}

// --- LOGIKA HITUNG TAKARAN (KEMBALI ADA) ---
function updatePortion(change) {
  let newServings = currentServings + change;
  if (newServings < 1) return; // Minimal 1 porsi
  currentServings = newServings;

  // Update Tampilan Angka Porsi
  document.getElementById("portionDisplay").innerText = currentServings;
  document.getElementById("servingsBadge").innerText = currentServings;

  // Hitung Rasio Bahan
  let ratio = currentServings / baseServings;

  // Kalikan semua angka di dalam bahan
  let scaledIngredients = baseIngredients.map((ing) => {
    return ing.replace(/(\d+([.,]\d+)?)/g, (match) => {
      let num = parseFloat(match.replace(",", "."));
      let scaled = num * ratio;
      // Format desimal agar rapi (misal 1.5, bukan 1.50000)
      return parseFloat(scaled.toFixed(1)).toString().replace(".", ",");
    });
  });

  renderIngredients(scaledIngredients);
}

function renderIngredients(list) {
  let html = "";
  if (list.length === 0) html = "<li>Belum ada data bahan.</li>";
  else {
    list.forEach((item, index) => {
      html += `<li style="margin-bottom: 8px; display: flex; align-items: center;"><input type="checkbox" class="ing-checkbox" value="${item}" id="ing_${index}" style="width:18px;height:18px;margin-right:10px;cursor:pointer;accent-color:var(--primary);"><label for="ing_${index}" style="cursor:pointer;font-size:15px;color:var(--text-main);">${item}</label></li>`;
    });
  }
  document.getElementById("ingredientList").innerHTML = html;
}

async function openCollectionModal() {
  document.getElementById("collectionModal").style.display = "flex";
  const list = document.getElementById("collectionList");
  list.innerHTML = "<p style='color:gray; font-size:12px;'>Memuat...</p>";
  let cols = await eel.get_my_collections(username)();
  list.innerHTML = "";
  if (cols.length === 0) {
    list.innerHTML = "<p style='text-align:center; padding:10px;'>Belum punya koleksi.</p>";
  } else {
    cols.forEach((c) => {
      list.innerHTML += `<div class="modal-list-item" onclick="saveToCollection(${c.id})"><span>📁 ${c.name}</span><span style="font-size:12px; color:var(--primary);">Simpan</span></div>`;
    });
  }
}
function closeCollectionModal() {
  document.getElementById("collectionModal").style.display = "none";
}
async function saveToCollection(colId) {
  let res = await eel.add_to_collection(colId, CURRENT_RECIPE_ID)();
  if (res === "success") {
    alert("Berhasil disimpan!");
    closeCollectionModal();
  } else if (res === "exists") {
    alert("Resep sudah ada di koleksi ini.");
  }
}
async function createNewCollectionFromModal() {
  let name = prompt("Nama Koleksi Baru:");
  if (name) {
    await eel.create_collection(username, name)();
    openCollectionModal();
  }
}

function openPlanModal() {
  if (!username) {
    alert("Login dulu");
    return;
  }
  document.getElementById("planModal").style.display = "flex";
}
function closePlanModal() {
  document.getElementById("planModal").style.display = "none";
}
async function savePlan() {
  let d = document.getElementById("planDay").value;
  let t = document.getElementById("planTime").value;
  let res = await eel.plan_add(username, CURRENT_RECIPE_ID, d, t)();
  if (res === "success") {
    alert("Berhasil dijadwalkan!");
    closePlanModal();
  } else alert("Gagal menyimpan jadwal.");
}

function setManualTimer() {
  let val = document.getElementById("manualTimerInput").value;
  if (val && val > 0) {
    totalTime = val * 60;
    timeLeft = totalTime;
    updateCookTimerDisplay();
    updateCircularProgress();
  }
}
function toggleCookTimer() {
  let btn = document.getElementById("btnCookTimerToggle");
  if (isCookTimerRunning) {
    clearInterval(cookTimerInterval);
    isCookTimerRunning = false;
    btn.innerText = "Mulai";
  } else {
    if (timeLeft <= 0) return;
    cookTimerInterval = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateCookTimerDisplay();
        updateCircularProgress();
      } else {
        clearInterval(cookTimerInterval);
        isCookTimerRunning = false;
        btn.innerText = "Mulai";
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ["#f59e0b", "#ef4444", "#10b981"] });
        alert("Waktu Habis! Masakan Siap! 🎉");
      }
    }, 1000);
    isCookTimerRunning = true;
    btn.innerText = "Pause";
  }
}
function resetCookTimer() {
  clearInterval(cookTimerInterval);
  isCookTimerRunning = false;
  timeLeft = 0;
  totalTime = 0;
  updateCookTimerDisplay();
  updateCircularProgress();
  document.getElementById("btnCookTimerToggle").innerText = "Mulai";
}
function updateCookTimerDisplay() {
  let m = Math.floor(timeLeft / 60);
  let s = timeLeft % 60;
  document.getElementById("cookTimerDisplay").innerText = `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}
function updateCircularProgress() {
  let percentage = 0;
  if (totalTime > 0) percentage = ((totalTime - timeLeft) / totalTime) * 360;
  document.getElementById("circularTimer").style.background = `conic-gradient(#444 ${percentage}deg, var(--primary) ${percentage}deg)`;
}

async function addCheckedToShopping() {
  if (!username) {
    alert("Login dulu!");
    return;
  }
  const boxes = document.querySelectorAll(".ing-checkbox:checked");
  if (boxes.length === 0) {
    alert("Pilih bahan.");
    return;
  }
  for (const b of boxes) await eel.shopping_add(username, b.value)();
  if (confirm("Bahan ditambahkan. Buka Belanjaan?")) window.location.href = "shopping.html";
}

function startCookMode() {
  if (recipeSteps.length === 0) {
    alert("Langkah masak kosong.");
    return;
  }
  currentStepIndex = 0;
  updateCookModal();
  document.getElementById("cookModeOverlay").style.display = "flex";
  document.body.classList.add("cook-mode-active");
}
function closeCookMode() {
  document.getElementById("cookModeOverlay").style.display = "none";
  document.body.classList.remove("cook-mode-active");
}
function changeStep(d) {
  currentStepIndex += d;
  updateCookModal();
}
function updateCookModal() {
  if (currentStepIndex < 0) currentStepIndex = 0;
  if (currentStepIndex >= recipeSteps.length) currentStepIndex = recipeSteps.length - 1;
  document.getElementById("cookStepNumber").innerText = `LANGKAH ${currentStepIndex + 1}/${recipeSteps.length}`;
  document.getElementById("cookStepText").innerText = recipeSteps[currentStepIndex];
  document.getElementById("btnPrevStep").disabled = currentStepIndex === 0;
  let btn = document.getElementById("btnNextStep");
  if (currentStepIndex === recipeSteps.length - 1) {
    btn.innerText = "Selesai";
    btn.onclick = closeCookMode;
  } else {
    btn.innerText = "Lanjut";
    btn.onclick = function () {
      changeStep(1);
    };
  }
}

async function loadReviews() {
  let reviews = await eel.get_recipe_reviews(CURRENT_RECIPE_ID)();
  let container = document.getElementById("reviewList");
  container.innerHTML = "";
  if (reviews.length === 0) container.innerHTML = "<p style='color:var(--text-muted);'>Belum ada ulasan.</p>";
  reviews.forEach((r) => {
    let repliesHtml = "";
    if (r.replies) {
      r.replies.forEach((rep) => {
        repliesHtml += `<div class="comment-reply"><strong>${rep.username}</strong>: ${rep.comment}</div>`;
      });
    }
    container.innerHTML += `<div class="comment-box"><div style="display:flex;justify-content:space-between;"><strong>${r.username} ${"⭐".repeat(r.rating)}</strong><small>${r.created_at}</small></div><p>${
      r.comment
    }</p><button class="btn-reply" onclick="sendComment(${r.id})">Balas</button>${repliesHtml}</div>`;
  });
}

async function sendComment(parentId = null) {
  let txt = parentId ? prompt("Balasan:") : document.getElementById("mainComment").value;
  if (!txt) return;
  await eel.add_new_review(CURRENT_RECIPE_ID, username, 0, txt, parentId)();
  if (!parentId) document.getElementById("mainComment").value = "";
  loadReviews();
}

async function loadRecooks() {
  let recooks = await eel.get_recooks(CURRENT_RECIPE_ID)();
  let container = document.getElementById("recookList");
  while (container.children.length > 1) container.removeChild(container.lastChild);
  recooks.forEach((r) => {
    const card = document.createElement("div");
    card.className = "recook-card";
    card.innerHTML = `<img src="images/${r.image}" class="recook-img"><div class="recook-overlay"><div>${r.username}</div><div style="font-size:10px;">${r.comment || "Enak!"}</div></div>`;
    container.appendChild(card);
  });
}

async function uploadRecook() {
  let input = document.getElementById("recookImg");
  if (input.files.length > 0) {
    let comment = prompt("Komentar Recook:");
    if (comment === null) return;
    let file = input.files[0];
    let fileName = "recook_" + Date.now() + "_" + file.name;
    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async function () {
      await eel.add_new_recook(CURRENT_RECIPE_ID, username, fileName, reader.result, comment)();
      loadRecooks();
    };
  }
}

function shareRecipe() {
  navigator.clipboard.writeText(window.location.href);
  alert("Link tersalin!");
}
async function toggleFavDetail() {
  if (!username) return;
  await eel.toggle_favorite(username, CURRENT_RECIPE_ID)();
  loadDetail();
}
function goToEdit() {
  window.location.href = "edit.html?id=" + CURRENT_RECIPE_ID;
}
async function deleteRecipe() {
  if (confirm("Hapus?")) {
    await eel.delete_recipe(CURRENT_RECIPE_ID)();
    window.location.href = "index.html";
  }
}
loadDetail();
