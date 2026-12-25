
const documentInput = document.getElementById("document");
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

// Handle image selection
documentInput.addEventListener("change", () => {
  const file = documentInput.files[0];

  errorBox.classList.add("hidden");
  resultSection.classList.add("hidden");

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    showError("Please upload JPG, PNG or WebP.");
    documentInput.value = "";
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    showError("Maximum image size is 3 MB.");
    documentInput.value = "";
    return;
  }

  selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    imageBase64 = reader.result.split(",")[1];

    preview.src = reader.result;
    previewContainer.classList.remove("hidden");
    analyzeBtn.disabled = false;
  };

  reader.readAsDataURL(file);
});

// Remove selected image
document.getElementById("removeImage").addEventListener("click", () => {
  selectedImage = null;
  imageBase64 = null;

  documentInput.value = "";
  preview.src = "";

  previewContainer.classList.add("hidden");
  analyzeBtn.disabled = true;
  resultSection.classList.add("hidden");
});

// Send image to Gemini through backend
analyzeBtn.addEventListener("click", async () => {

  if (!selectedImage || !imageBase64) {
    showError("Please select a document.");
    return;
  }

  analyzeBtn.disabled = true;
  loading.classList.remove("hidden");
  errorBox.classList.add("hidden");
  resultSection.classList.add("hidden");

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
      throw new Error(data.error || "Something went wrong.");
    }

    explanation.textContent = data.explanation;

    resultSection.classList.remove("hidden");

    resultSection.scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {

    showError(error.message);

  } finally {

    loading.classList.add("hidden");
    analyzeBtn.disabled = false;

  }
});

// Text-to-speech
document.getElementById("speakBtn").addEventListener("click", () => {

  if (!("speechSynthesis" in window)) {
    showError("Voice is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    explanation.textContent
  );

  const voiceLanguages = {
    "simple Hindi": "hi-IN",
    "simple Tamil": "ta-IN",
    "simple Bengali": "bn-IN",
    "simple Marathi": "mr-IN",
    "simple English": "en-IN"
  };

  utterance.lang = voiceLanguages[language.value];
  utterance.rate = 0.9;

  speechSynthesis.speak(utterance);
});

// Display errors safely
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

