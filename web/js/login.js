document.addEventListener("DOMContentLoaded", function () {
  const inputs = document.querySelectorAll("input");
  inputs.forEach((input) => {
    input.addEventListener("keypress", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        login();
      }
    });
  });
});

async function login() {
  let user = document.getElementById("username").value;
  let pass = document.getElementById("password").value;

  if (!user || !pass) {
    alert("Isi semua!");
    return;
  }

  let btn = document.querySelector("button");
  btn.innerText = "Memuat...";
  btn.disabled = true;

  try {
    let result = await eel.login(user, pass)();
    if (result.status === "success") {
      localStorage.setItem("username", user);
      if (result.role === "admin") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "index.html";
      }
    } else {
      alert("Username/Password salah!");
    }
  } catch (error) {
    console.error(error);
    alert("Gagal koneksi database.");
  } finally {
    btn.innerText = "MASUK";
    btn.disabled = false;
  }
}
