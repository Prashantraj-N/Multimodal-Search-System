// frontend/static/entertain.js
document.addEventListener("DOMContentLoaded", () => {
  const queryInput = document.getElementById("query");
  const searchBtn = document.getElementById("searchBtn");
  const resultContainer = document.getElementById("results");
  const uploadSection = document.getElementById("uploadSection");
  const imageUpload = document.getElementById("imageUpload");
  const statusDiv = document.getElementById("status");
  const mainPlayer = document.getElementById("mainPlayer");

  const modes = {
    textSearchBtn: "text",
    fusionSearchBtn: "fusion",
    onlineImageSearchBtn: "online",
    musicSearchBtn: "music"
  };
  let activeMode = "text";

  // Global handler to close menus when clicking anywhere else
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.option-menu').forEach(menu => {
        if (!menu.previousElementSibling.contains(e.target)) {
            menu.classList.remove('active');
        }
    });
  });

  // --- Mode Button Event Listeners ---
  Object.keys(modes).forEach(id => {
    const btn = document.getElementById(id);
    btn.addEventListener("click", () => {
      activeMode = modes[id];

      // Active class toggle
      document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("btn-active"));
      btn.classList.add("btn-active");

      // UI cleanup
      uploadSection.classList.toggle("hidden", activeMode !== "fusion");
      resultContainer.innerHTML = "";
      if (mainPlayer) mainPlayer.innerHTML = "";
      if (statusDiv) statusDiv.textContent = "";

      // Pre-apply the correct layout class on mode switch
      if (activeMode !== 'music') {
          resultContainer.classList.add('continuous-image-grid');
          resultContainer.classList.remove('video-grid-layout');
      } else {
          resultContainer.classList.remove('continuous-image-grid');
          resultContainer.classList.add('video-grid-layout');
      }
    });
  });

  // --- Utility: Fetch Results ---
  async function fetchResults(endpoint, formData = null, isPost = false) {
    if(statusDiv) statusDiv.textContent = "Searching...";
    try {
      let res;
      if (isPost) {
        res = await fetch(endpoint, { method: "POST", body: formData });
      } else {
        res = await fetch(endpoint);
      }

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      if(statusDiv) statusDiv.textContent = data.length === 0 ? "No results found." : "";
      return data;
    } catch (err) {
      console.error(err);
      if(statusDiv) statusDiv.textContent = `Error fetching data: ${err.message}`;
      return [];
    }
  }

  // --- Search Button Listener ---
  searchBtn.addEventListener("click", async () => {
    const query = queryInput.value.trim();
    if (activeMode !== "fusion" && !query) return alert("Enter query");
    if (activeMode === "fusion" && !query && !imageUpload.files[0]) return alert("Enter text or select an image for Fusion Search.");

    let url = "";
    let formData = null;
    let isPost = false;
    let data = [];

    // Clear previous results
    resultContainer.innerHTML = "";
    if (mainPlayer) mainPlayer.innerHTML = "";

    if (activeMode === "text") {
        url = `/search_text?query=${encodeURIComponent(query)}`;
        data = await fetchResults(url);
        displayResults(data);

    } else if (activeMode === "fusion") {
      url = "/search_fusion"; isPost = true;
      formData = new FormData();
      formData.append("query", query);

      if (imageUpload.files[0]) formData.append("image", imageUpload.files[0]);

      data = await fetchResults(url, formData, true);
      displayResults(data);

    } else if (activeMode === "online") {
        url = `/search_online?query=${encodeURIComponent(query)}`;
        data = await fetchResults(url);
        displayResults(data);

    } else if (activeMode === "music") {
        url = `/search_music?query=${encodeURIComponent(query)}`;
        data = await fetchResults(url); 
        displayMusicResults(data);
    }
  });

  // --- Display Functions (Image Modes) ---
  function displayResults(data){
    resultContainer.classList.add('continuous-image-grid');
    resultContainer.classList.remove('video-grid-layout');

    data.forEach(item => {
        const imageUrl = item.path || item.image; 
        
        if (imageUrl) {
            const div = document.createElement("div");
            div.className = "result-card-continuous"; 
            
            const img = document.createElement("img");
            img.src = imageUrl;
            
            // --- Options Menu HTML ---
            const optionsContainer = document.createElement('div');
            optionsContainer.className = 'image-options-container';

            const optionsButton = document.createElement('button');
            optionsButton.className = 'option-btn';
            optionsButton.innerHTML = '&#8942;'; // Three vertical dots
            optionsButton.onclick = (e) => {
                e.stopPropagation(); // Stop click from propagating to the global listener
                // Close all other menus first
                document.querySelectorAll('.option-menu').forEach(menu => {
                    if (menu !== optionsMenu) {
                        menu.classList.remove('active');
                    }
                });
                optionsMenu.classList.toggle('active');
            };

            const optionsMenu = document.createElement('div');
            optionsMenu.className = 'option-menu';

            // Menu Item: View Large
            const viewLargeItem = document.createElement('div');
            viewLargeItem.className = 'menu-item';
            viewLargeItem.textContent = 'View Large';
            viewLargeItem.onclick = (e) => {
                e.stopPropagation();
                window.open(imageUrl, '_blank');
                optionsMenu.classList.remove('active');
            };

            // Menu Item: Download
            const downloadItem = document.createElement('div');
            downloadItem.className = 'menu-item';
            downloadItem.textContent = 'Download';
            downloadItem.onclick = (e) => {
                e.stopPropagation();
                // Create a temporary anchor tag for downloading
                const a = document.createElement('a');
                a.href = imageUrl;
                a.download = imageUrl.split('/').pop() || 'image.jpg'; // Suggest a file name
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                optionsMenu.classList.remove('active');
            };

            optionsMenu.appendChild(viewLargeItem);
            optionsMenu.appendChild(downloadItem);
            optionsContainer.appendChild(optionsButton);
            optionsContainer.appendChild(optionsMenu);
            // -------------------------

            // FIX: If image fails to load, remove its container
            img.onerror = () => {
                div.remove(); 
                console.warn(`Failed to load image: ${imageUrl}`);
            };

            div.appendChild(img);
            div.appendChild(optionsContainer); // Add the options menu
            resultContainer.appendChild(div);
        }
    });
  }

  // --- Display Functions (Music Mode) ---
  function displayMusicResults(data){
    if (statusDiv) statusDiv.textContent = data.length === 0 ? "No music results found." : "";

    resultContainer.classList.remove('continuous-image-grid');
    resultContainer.classList.add('video-grid-layout');

    data.forEach((item, index) => {
        const videoHtml = `<iframe src="${item.url}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;

        if (index === 0 && mainPlayer) {
            mainPlayer.innerHTML = `<p class="text-white text-lg font-bold">Now Playing: ${item.title}</p>${videoHtml}`;
        } else {
            const div = document.createElement("div");
            div.className = "video-card w-60";
            div.innerHTML = `<p>${item.title}</p>${videoHtml}`;
            resultContainer.appendChild(div);
        }
    });
  }
});