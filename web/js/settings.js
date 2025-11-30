const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

async function loadData() {
  let data = await eel.settings_get_profile(username)();
  if (data) {
    document.getElementById("fullname").value = data.fullname || "";
    document.getElementById("phone").value = data.phone || "";
  }
}

async function saveBio() {
  let fn = document.getElementById("fullname").value;
  let hp = document.getElementById("phone").value;
  let res = await eel.settings_update_bio(username, fn, hp)();
  if (res === "success") alert("Tersimpan!");
}

async function changePassword() {
  let o = document.getElementById("oldPass").value;
  let n = document.getElementById("newPass").value;
  let res = await eel.settings_change_password(username, o, n)();
  if (res === "success") {
    alert("Sukses! Login ulang.");
    window.location.href = "login.html";
  } else alert("Gagal.");
}

async function deleteAccount() {
  let p = document.getElementById("delPass").value;
  if (confirm("Yakin hapus akun?")) {
    let res = await eel.settings_delete_account(username, p)();
    if (res === "success") {
      window.location.href = "login.html";
    } else alert("Password salah.");
  }
}
loadData();
