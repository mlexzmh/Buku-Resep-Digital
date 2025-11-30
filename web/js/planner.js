const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

async function loadPlanner() {
  try {
    const container = document.getElementById("plannerGrid");
    container.innerHTML = "<p style='grid-column:1/-1;text-align:center'>Memuat jadwal...</p>";

    const plans = await eel.plan_get(username)();
    container.innerHTML = "";

    days.forEach((day) => {
      const todaysPlan = plans.filter((p) => p.day_name === day);
      let contentHtml = "";

      if (todaysPlan.length > 0) {
        todaysPlan.forEach((p) => {
          let imgSrc = p.image ? `images/${p.image}` : "images/default_user.png";
          contentHtml += `
                        <div class="plan-item">
                            <span class="plan-time">${p.meal_time}</span>
                            <img src="${imgSrc}" class="plan-img" onerror="this.src='images/default_user.png'">
                            <div class="plan-title">${p.title}</div>
                            <a href="detail.html?id=${p.recipe_id}" class="btn btn-secondary btn-sm" style="text-decoration:none; font-size:10px; width:100%; display:block; text-align:center;">Lihat</a>
                            <button class="btn-remove-plan" onclick="deletePlan(${p.plan_id})">Hapus</button>
                        </div>`;
        });
      } else {
        contentHtml = `
                <div class="planner-empty" onclick="goToAddPlan('${day}')">
                    <span style="font-size:24px;">➕</span>
                    <div style="margin-top:5px;">Buat Rencana</div>
                </div>`;
      }

      container.innerHTML += `
                <div class="planner-col">
                    <div class="planner-header ${isToday(day) ? "active" : ""}" style="${isToday(day) ? "background:#fff7ed;color:#ea580c;" : ""}">
                        ${day} ${isToday(day) ? "(Hari Ini)" : ""}
                    </div>
                    <div class="planner-body">
                        ${contentHtml}
                    </div>
                </div>`;
    });
  } catch (e) {
    console.error(e);
  }
}

function isToday(day) {
  const today = new Date().toLocaleDateString("id-ID", { weekday: "long" });
  return day.toLowerCase() === today.toLowerCase();
}

function goToAddPlan(day) {
  alert(`Untuk menambah menu di hari ${day}, silakan buka Resep dan klik tombol 'Jadwalkan'.`);
  window.location.href = "index.html";
}

async function deletePlan(id) {
  if (confirm("Hapus menu ini dari jadwal?")) {
    await eel.plan_delete(id)();
    loadPlanner();
  }
}

loadPlanner();
