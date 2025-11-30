const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

async function loadShoppingList() {
  const list = await eel.shopping_get(username)();
  const container = document.getElementById("shoppingList");
  const emptyMsg = document.getElementById("emptyMsg");
  container.innerHTML = "";
  if (list.length === 0) {
    emptyMsg.style.display = "block";
    return;
  } else {
    emptyMsg.style.display = "none";
  }

  list.forEach((item) => {
    let checkedAttr = item.is_checked ? "checked" : "";
    let strikeStyle = item.is_checked ? "text-decoration: line-through; opacity: 0.6;" : "";
    container.innerHTML += `
            <li style="display: flex; align-items: center; background: var(--bg-body); padding: 12px; margin-bottom: 8px; border-radius: 8px; border: 1px solid var(--border);">
                <input type="checkbox" onchange="toggleItem(${item.id}, this.checked)" ${checkedAttr} style="width: 20px; height: 20px; margin-right: 15px; accent-color:var(--primary);">
                <span style="flex: 1; font-size: 15px; color:var(--text-main); ${strikeStyle}">${item.item}</span>
                <button onclick="deleteItem(${item.id})" style="background: none; border: none; cursor: pointer; color: var(--danger); font-size: 18px;">&times;</button>
            </li>`;
  });
}

async function addManualItem() {
  const input = document.getElementById("newItem");
  if (!input.value) return;
  await eel.shopping_add(username, input.value)();
  input.value = "";
  loadShoppingList();
}

async function toggleItem(id, status) {
  await eel.shopping_toggle(id, status ? 1 : 0)();
  loadShoppingList();
}
async function deleteItem(id) {
  await eel.shopping_delete(id)();
  loadShoppingList();
}
async function clearList() {
  if (confirm("Hapus semua?")) {
    await eel.shopping_clear(username)();
    loadShoppingList();
  }
}
loadShoppingList();
