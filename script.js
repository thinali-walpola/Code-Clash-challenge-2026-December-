
const documentInput = document.getElementById("document");
const uploadArea = document.getElementById("uploadArea");
const preview = document.getElementById("preview");
const previewContainer = document.getElementById("previewContainer");
const analyzeBtn = document.getElementById("analyzeBtn");
const language = document.getElementById("language");
const loading = document.getElementById("loading");
const resultSection = document.getElementById("resultSection");
const explanation = document.getElementById("explanation");
const errorBox = document.getElementById("error");

let selectedImage = null;
let imageBase64 = null;

documentInput.addEventListener("change", () => {
  const file = documentInput.files[0];

  errorBox.classList.add("hidden");
  resultSection.classList.add("hidden");

  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    showError("Please choose a JPG, PNG or WebP image.");
    documentInput.value = "";
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    showError("Image is too large. Maximum size is 3 MB.");
    documentInput.value = "";
    return;
  }

  selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    imageBase64 = reader.result.split(",")[1];
    preview.src = reader.result;
    previewContainer.classList.remove("hidden");
    uploadArea.classList.add("hidden");
    analyzeBtn.disabled = false;
  };

  reader.onerror = () => {
    showError("Could not read the image.");
  };

  reader.readAsDataURL(file);
});

document.getElementById("removeImage").addEventListener("click", () => {
  selectedImage = null;
  imageBase64 = null;
  documentInput.value = "";

  previewContainer.classList.add("hidden");
  uploadArea.classList.remove("hidden");
  analyzeBtn.disabled = true;
  resultSection.classList.add("hidden");
});

analyzeBtn.addEventListener("click", async () => {
  if (!selectedImage || !imageBase64) {
    showError("Please upload a document first.");
    return;
  }

  loading.classList.remove("hidden");
  resultSection.classList.add("hidden");
  errorBox.classList.add("hidden");
  analyzeBtn.disabled = true;

  try {
    const response = await fetch("/api/explain", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        image: imageBase64,
        mimeType: selectedImage.type,
        language: language.value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Analysis failed.");
    }

    explanation.textContent = data.explanation;
    resultSection.classList.remove("hidden");

    resultSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    showError(error.message);
  } finally {
    loading.classList.add("hidden");
    analyzeBtn.disabled = false;
  }
});

document.getElementById("speakBtn").addEventListener("click", () => {
  if (!("speechSynthesis" in window)) {
    showError("Voice playback is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    explanation.textContent
  );

  const voices = {
    "simple Hindi": "hi-IN",
    "simple Tamil": "ta-IN",
    "simple Bengali": "bn-IN",
    "simple Marathi": "mr-IN",
    "simple English": "en-IN"
  };

  utterance.lang = voices[language.value] || "hi-IN";
  utterance.rate = 0.9;

  speechSynthesis.speak(utterance);
});

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}
