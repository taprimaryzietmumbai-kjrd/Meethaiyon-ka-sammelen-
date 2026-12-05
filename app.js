const STORE = "meethaiyon-ka-sammelan-v1";
const readStore = () => { try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch { return {}; } };
const writeStore = (data) => localStorage.setItem(STORE, JSON.stringify(data));
let state = readStore();

function updateProgress() {
  const tasks = [...document.querySelectorAll("[data-task]")];
  const done = tasks.filter(x => x.checked).length;
  document.getElementById("progressText").textContent = `${done} / ${tasks.length} पूरी`;
  document.getElementById("progressBar").style.width = `${tasks.length ? done/tasks.length*100 : 0}%`;
  tasks.forEach(input => input.closest(".activity").classList.toggle("done", input.checked));
}
document.querySelectorAll("[data-task]").forEach(input => {
  input.checked = Boolean(state.tasks?.[input.dataset.task]);
  input.addEventListener("change", () => {
    state.tasks = state.tasks || {};
    state.tasks[input.dataset.task] = input.checked;
    writeStore(state); updateProgress();
  });
});
updateProgress();

const sweetName = document.getElementById("newSweet");
const sweetIdea = document.getElementById("newSweetIdea");
sweetName.value = state.sweetName || "";
sweetIdea.value = state.sweetIdea || "";
document.getElementById("saveSweet").addEventListener("click", () => {
  state.sweetName = sweetName.value.trim();
  state.sweetIdea = sweetIdea.value.trim();
  writeStore(state);
  document.getElementById("sweetSaved").textContent = "आपकी कल्पना इस उपकरण में सहेज ली गई है।";
});

document.querySelectorAll("[data-reflect]").forEach(el => {
  el.value = state.reflection?.[el.dataset.reflect] || "";
});
document.getElementById("saveReflection").addEventListener("click", () => {
  state.reflection = {};
  document.querySelectorAll("[data-reflect]").forEach(el => state.reflection[el.dataset.reflect] = el.value);
  writeStore(state);
  document.getElementById("reflectionSaved").textContent = "आपका आत्मचिंतन सहेज लिया गया है।";
});

document.querySelectorAll('input[type="radio"]').forEach(radio => {
  radio.checked = state.assessment?.[radio.name] === radio.value;
  radio.addEventListener("change", () => {
    state.assessment = state.assessment || {};
    state.assessment[radio.name] = radio.value;
    writeStore(state);
  });
});

let installPrompt;
const installBtn = document.getElementById("installBtn");
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault(); installPrompt = event; installBtn.hidden = false;
});
installBtn.addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null; installBtn.hidden = true;
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}
