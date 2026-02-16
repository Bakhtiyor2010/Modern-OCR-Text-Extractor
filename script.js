const dropArea = document.getElementById("dropArea");
const fileInput = document.getElementById("fileInput");
const result = document.getElementById("result");
const progress = document.getElementById("progress");
const preview = document.getElementById("preview");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");

["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
  dropArea.addEventListener(eventName, (e) => e.preventDefault());
});

["dragenter", "dragover"].forEach((eventName) => {
  dropArea.addEventListener(eventName, () => dropArea.classList.add("hover"));
});
["dragleave", "drop"].forEach((eventName) => {
  dropArea.addEventListener(eventName, () =>
    dropArea.classList.remove("hover"),
  );
});

dropArea.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => {
  handleFile(e.target.files[0]);
});

dropArea.addEventListener("drop", (e) => {
  if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

document.addEventListener("paste", (e) => {
  const items = e.clipboardData.items;
  for (let i = 0; i < items.length; i++) {
    if (items[i].type.indexOf("image") !== -1) {
      handleFile(items[i].getAsFile());
    }
  }
});

function handleFile(file) {
  if (!file) return;

  progress.innerText = "Processing...";
  result.value = "";
  preview.hidden = true;

  const reader = new FileReader();
  reader.onload = function (e) {
    preview.src = e.target.result;
    preview.hidden = false;
  };
  reader.readAsDataURL(file);

  Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text") {
        progress.innerText = "Progress: " + Math.round(m.progress * 100) + "%";
      }
    },
  })
    .then(({ data: { text } }) => {
      result.value = text;
      progress.innerText = "Done!";
    })
    .catch((err) => {
      progress.innerText = "Error occurred.";
      console.error(err);
    });
}

copyBtn.addEventListener("click", () => {
  result.select();
  document.execCommand("copy");
  progress.innerText = "Text copied to clipboard!";
  setTimeout(() => (progress.innerText = ""), 2000);
});

clearBtn.addEventListener("click", () => {
  result.value = "";
  preview.src = "";
  preview.hidden = true;
  progress.innerText = "";
});