function getRecipeIdFromUrl() {
  const p = new URLSearchParams(window.location.search);
  return p.get("id");
}
let RECIPE_ID = getRecipeIdFromUrl();

async function loadRecipeToEdit() {
  if (!RECIPE_ID) {
    window.location.href = "index.html";
    return;
  }
  let data = await eel.get_recipe(parseInt(RECIPE_ID))();
  if (data) {
    document.getElementById("title").value = data.title;
    document.getElementById("category").value = data.category;
    document.getElementById("ingredients").value = data.ingredients || "";
    document.getElementById("desc").value = data.description;
    document.getElementById("time").value = data.cooking_time;
    document.getElementById("servings").value = data.servings;
    document.getElementById("difficulty").value = data.difficulty;
  }
}

async function saveChanges() {
  let title = document.getElementById("title").value;
  let category = document.getElementById("category").value;
  let ingredients = document.getElementById("ingredients").value;
  let description = document.getElementById("desc").value;
  let time = document.getElementById("time").value;
  let servings = document.getElementById("servings").value;
  let difficulty = document.getElementById("difficulty").value;
  let imageInput = document.getElementById("image");

  if (!title || !description || !ingredients) {
    alert("Wajib diisi!");
    return;
  }

  let fileName = "",
    base64Image = "";
  if (imageInput.files.length > 0) {
    let file = imageInput.files[0];
    fileName = Date.now() + "_" + file.name;
    let reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async function () {
      base64Image = reader.result;
      sendUpdate(title, category, ingredients, description, time, servings, difficulty, fileName, base64Image);
    };
  } else {
    sendUpdate(title, category, ingredients, description, time, servings, difficulty, null, null);
  }
}

async function sendUpdate(title, category, ingredients, desc, time, servings, difficulty, fname, imgData) {
  // Remove cost param
  let res = await eel.update_existing_recipe(parseInt(RECIPE_ID), title, category, ingredients, desc, parseInt(time), parseInt(servings), difficulty, fname, imgData)();
  if (res === "success") {
    alert("Berhasil!");
    window.location.href = "detail.html?id=" + RECIPE_ID;
  } else {
    alert("Gagal.");
  }
}
loadRecipeToEdit();
