const username = localStorage.getItem("username");
if (!username) window.location.href = "login.html";

async function addRecipe() {
  let title = document.getElementById("title").value;
  let category = document.getElementById("category").value;
  let ingredients = document.getElementById("ingredients").value;
  let description = document.getElementById("desc").value;
  let time = document.getElementById("time").value;
  let servings = document.getElementById("servings").value;
  let difficulty = document.getElementById("difficulty").value;
  let imageInput = document.getElementById("image");

  if (!title || !description || !ingredients || imageInput.files.length === 0) {
    alert("Semua field wajib diisi!");
    return;
  }

  let file = imageInput.files[0];
  let fileName = Date.now() + "_" + file.name;
  let reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = async function () {
    // Remove cost param
    let res = await eel.add_new_recipe(title, category, ingredients, description, parseInt(time), parseInt(servings), difficulty, fileName, reader.result, username)();
    if (res === "success") {
      alert("Berhasil!");
      window.location.href = "index.html";
    } else {
      alert("Gagal menyimpan resep.");
    }
  };
}
