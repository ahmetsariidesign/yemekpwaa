const API_URL = "https://dummyjson.com/recipes?limit=20";

const recipeList = document.getElementById("recipeList");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");

const detailView = document.getElementById("detailView");
const recipeDetail = document.getElementById("recipeDetail");
const backBtn = document.getElementById("backBtn");

let recipes = [];

async function fetchRecipes() {
    message.textContent = "Tarifler yükleniyor...";
    refreshBtn.disabled = true;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("API bağlantı hatası");
        }

        const data = await response.json();
        recipes = data.recipes;

        renderRecipes(recipes);
        message.textContent = `${recipes.length} tarif yüklendi.`;
    } catch (error) {
        console.error(error);
        message.textContent = "Tarifler yüklenemedi. İnternet bağlantınızı kontrol ediniz.";
    } finally {
        refreshBtn.disabled = false;
    }
}

function renderRecipes(recipeArray) {
    recipeList.replaceChildren();

    if (recipeArray.length === 0) {
        message.textContent = "Aramanıza uygun tarif bulunamadı.";
        return;
    }

    recipeArray.forEach(function (recipe) {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const image = document.createElement("img");
        image.src = recipe.image;
        image.alt = recipe.name;

        const title = document.createElement("h3");
        title.textContent = recipe.name;

        const prepTime = document.createElement("p");
        prepTime.className = "time-badge";
        prepTime.textContent = `⏱️ Hazırlanma: ${recipe.prepTimeMinutes} dk`;

        const button = document.createElement("button");
        button.textContent = "Malzemeleri Gör";

        button.addEventListener("click", function () {
            showRecipeDetail(recipe.id);
        });

        card.append(image, title, prepTime, button);
        recipeList.appendChild(card);
    });
}

searchInput.addEventListener("input", function () {
    const searchText = searchInput.value.trim().toLocaleLowerCase("tr-TR");

    const filteredRecipes = recipes.filter(function (recipe) {
        return recipe.name.toLocaleLowerCase("tr-TR").includes(searchText);
    });

    message.textContent = `${filteredRecipes.length} tarif bulundu.`;
    renderRecipes(filteredRecipes);
});

function showRecipeDetail(recipeId) {
    const recipe = recipes.find(function (item) {
        return item.id === recipeId;
    });

    if (!recipe) {
        return;
    }

    recipeList.hidden = true;
    detailView.hidden = false;
    document.querySelector(".search-area").hidden = true;
    message.hidden = true;

    recipeDetail.replaceChildren();

    const image = document.createElement("img");
    image.src = recipe.image;
    image.alt = recipe.name;

    const title = document.createElement("h2");
    title.textContent = recipe.name;

    const timeInfo = document.createElement("p");
    timeInfo.className = "time-badge";
    timeInfo.textContent = `⏱️ Hazırlanma Süresi: ${recipe.prepTimeMinutes} dk | Pişirme: ${recipe.cookTimeMinutes} dk`;

    const ingHeading = document.createElement("h3");
    ingHeading.textContent = "Malzemeler:";

    const ingList = document.createElement("ul");
    recipe.ingredients.forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item;
        ingList.appendChild(li);
    });

    recipeDetail.append(image, title, timeInfo, ingHeading, ingList);
    window.scrollTo(0, 0);
}

backBtn.addEventListener("click", function () {
    detailView.hidden = true;
    recipeList.hidden = false;
    document.querySelector(".search-area").hidden = false;
    message.hidden = false;
});

refreshBtn.addEventListener("click", function () {
    searchInput.value = "";
    fetchRecipes();
});

// Service Worker Kaydı
if ("serviceWorker" in navigator) {
    window.addEventListener("load", async function () {
        try {
            const registration = await navigator.serviceWorker.register("./sw.js");
            console.log("Service Worker kaydedildi:", registration.scope);
        } catch (error) {
            console.error("Service Worker kayıt hatası:", error);
        }
    });
}

// Çevrim içi / Çevrim dışı Durumu
const connectionStatus = document.getElementById("connectionStatus");

function updateConnectionStatus() {
    if (navigator.onLine) {
        connectionStatus.textContent = "● Çevrim içi";
        connectionStatus.className = "status online";
    } else {
        connectionStatus.textContent = "● Çevrim dışı - Kayıtlı tarifler görüntüleniyor.";
        connectionStatus.className = "status offline";
    }
}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();

// Uygulama Yükleme Butonu
const installBtn = document.getElementById("installBtn");
let deferredPrompt = null;

window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
    installBtn.hidden = false;
});

installBtn.addEventListener("click", async function () {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
});

window.addEventListener("appinstalled", function () {
    installBtn.hidden = true;
    deferredPrompt = null;
});

fetchRecipes();