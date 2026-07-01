const searchInput = document.getElementById("search");
const suggestionsBox = document.getElementById("suggestions");
const resultBox = document.getElementById("result");

let words = [];
let currentIndex = -1;

// load words
fetch("words.txt")
  .then(res => res.text())
  .then(data => {
    words = data.split("\n").map(w => w.trim().toLowerCase()).filter(Boolean);
  });

searchInput.addEventListener("input", () => {
  renderSuggestions();
});

searchInput.addEventListener("keydown", (e) => {
  const items = suggestionsBox.querySelectorAll("div");

  if (!items.length) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    currentIndex = (currentIndex + 1) % items.length;
    updateActive(items);
  }

  if (e.key === "ArrowUp") {
    e.preventDefault();
    currentIndex = (currentIndex - 1 + items.length) % items.length;
    updateActive(items);
  }

  if (e.key === "Enter") {
    e.preventDefault();
    if (currentIndex >= 0) {
      selectWord(items[currentIndex].textContent);
    }
  }
});

function renderSuggestions() {
  const value = searchInput.value.toLowerCase();
  suggestionsBox.innerHTML = "";
  currentIndex = -1;

  if (!value) return;

  const matches = words.filter(w => w.startsWith(value)).slice(0, 10);

  matches.forEach(word => {
    const div = document.createElement("div");
    div.textContent = word;

    div.addEventListener("click", () => {
      selectWord(word);
    });

    suggestionsBox.appendChild(div);
  });
}

function updateActive(items) {
  items.forEach(i => i.classList.remove("active"));

  const active = items[currentIndex];
  if (!active) return;

  active.classList.add("active");

  active.scrollIntoView({
    block: "nearest",
    behavior: "smooth"
  });
}

function selectWord(word) {
  searchInput.value = word;
  suggestionsBox.innerHTML = "";
  showResult(word);
}

function showResult(word) {
  fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then(res => res.json())
    .then(data => {
      if (!Array.isArray(data)) {
        resultBox.innerHTML = "Word not found.";
        return;
      }

      const entry = data[0];

      let html = "";

      // Word header
      html += `<h2>${entry.word}</h2>`;

      // Phonetic 
      if (entry.phonetic) {
        html += `<p class="phonetic">${entry.phonetic}</p>`;
      }

      // Meanings
      entry.meanings.forEach(m => {
        html += `<div class="meaning compact">`;;
        html += `<h3>${m.partOfSpeech}</h3>`;
        html += `<ul>`;

        m.definitions.forEach(d => {
          html += `<li>`;
          html += `<strong>${d.definition}</strong>`;

          if (d.example) {
            html += `<div class="example">"${d.example}"</div>`;
          }

          html += `</li>`;
        });

        html += `</ul>`;
        html += `</div>`;
      });

      resultBox.innerHTML = html;
    })
    .catch(() => {
      resultBox.innerHTML = "Error fetching definition.";
    });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    searchInput.blur();              // exit search bar focus
    suggestionsBox.innerHTML = "";   // close dropdown
  }
});

window.addEventListener("load", async () => {
  const data = await browser.storage.local.get("selectedWord");

  const word = data.selectedWord;

  if (word) {
    searchInput.value = word;

    setTimeout(() => {
      showResult(word);
    }, 50);
  }
});