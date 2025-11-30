async function register() {
  let nama = document.getElementById("nama").value;
  let username = document.getElementById("username").value;
  let hp = document.getElementById("hp").value;
  let password = document.getElementById("password").value;
  if (!username || !password) {
    alert("Wajib diisi!");
    return;
  }
  const result = await eel.register(username, password, nama, hp)();
  if (result === "success") {
    alert("Berhasil! Silakan login.");
    window.location.href = "login.html";
  } else if (result === "username_taken") {
    alert("Username sudah dipakai!");
  } else {
    alert("Gagal!");
  }
}
