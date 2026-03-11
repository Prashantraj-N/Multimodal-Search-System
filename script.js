document.addEventListener("DOMContentLoaded", () => {
  const queryInput = document.getElementById("query");
  const searchBtn = document.getElementById("searchBtn");
  const resultContainer = document.getElementById("results");
  const modeButtons = document.querySelectorAll(".mode-btn");

  // ===== Hover Blink effect for mode buttons =====
  modeButtons.forEach(btn => {
    btn.addEventListener("mouseenter", () => btn.classList.add("active-func"));
    btn.addEventListener("mouseleave", () => btn.classList.remove("active-func"));
  });

  // ===== Fetch Results =====
  async function fetchResults(endpoint, formData = null, isPost = false) {
    try {
      let res;
      if (isPost) {
        res = await fetch(endpoint, { method: "POST", body: formData });
      } else {
        res = await fetch(endpoint);
      }
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
  }

  // ===== Display Results =====
  function displayResults(type, data) {
    resultContainer.innerHTML = "";

    if (type === "study") {
      const html = `
        <h2>Ultimate Study: ${data.topic}</h2>
        <div style="text-align:left; margin: 10px 0;">
          <h3>Explanation & Notes:</h3>
          <p>${data.notes || "No explanation available."}</p>
        </div>
        <h3>Images:</h3>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          ${data.images.map(img => `<div class="result-card"><img src="${img.small}"></div>`).join("")}
        </div>
        <h3>Videos:</h3>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          ${data.videos.map(v => `<div class="video-card"><p>${v.title}</p><iframe src="${v.url}" frameborder="0" allowfullscreen></iframe></div>`).join("")}
        </div>
        <h3>PDF:</h3>
        <a class="pdf-btn" href="${data.pdf}" target="_blank">Download PDF</a>
      `;
      resultContainer.innerHTML = html;

    } else if (type === "text" || type === "fusion" || type === "online") {
      const html = data.map(i => `
        <div class="result-card">
          <img src="${i.image}">
          <p>Score: ${i.score ? i.score.toFixed(2) : ''}</p>
        </div>
      `).join("");
      resultContainer.innerHTML = `<div style="display:flex; flex-wrap:wrap; gap:15px;">${html}</div>`;

    } else if (type === "music") {
      const html = data.map(v => `
        <div class="video-card">
          <p>${v.title}</p>
          <iframe src="${v.url}" frameborder="0" allowfullscreen></iframe>
        </div>
      `).join("");
      resultContainer.innerHTML = `<div style="display:flex; flex-wrap:wrap; gap:15px;">${html}</div>`;
    }
  }

  // ===== Event Listeners for Buttons =====
  document.getElementById("studyFullBtn").addEventListener("click", async () => {
    const q = queryInput.value.trim();
    if (!q) return alert("Enter topic");
    const data = await fetchResults(`/api/study_full?q=${encodeURIComponent(q)}`);
    displayResults("study", data);
  });

  document.getElementById("textSearchBtn").addEventListener("click", async () => {
    const q = queryInput.value.trim();
    if (!q) return alert("Enter query");
    const data = await fetchResults(`/search_text?query=${encodeURIComponent(q)}`);
    displayResults("text", data);
  });

  document.getElementById("fusionSearchBtn").addEventListener("click", async () => {
    const q = queryInput.value.trim();
    const fileInput = document.getElementById("imageUpload");
    const formData = new FormData();
    formData.append("query", q);
    if (fileInput.files[0]) formData.append("image", fileInput.files[0]);
    const data = await fetchResults("/search_fusion", formData, true);
    displayResults("fusion", data);
  });

  document.getElementById("onlineImageSearchBtn").addEventListener("click", async () => {
    const q = queryInput.value.trim();
    if (!q) return alert("Enter query");
    const data = await fetchResults(`/search_online?query=${encodeURIComponent(q)}`);
    displayResults("online", data);
  });

  document.getElementById("musicSearchBtn").addEventListener("click", async () => {
    const q = queryInput.value.trim();
    if (!q) return alert("Enter query");
    const data = await fetchResults(`/search_music?query=${encodeURIComponent(q)}`);
    displayResults("music", data);
  });
});
