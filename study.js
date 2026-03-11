// frontend/static/study.js (Corrected for Vertical Layout)
document.addEventListener("DOMContentLoaded", () => {
    const queryInput = document.getElementById("query");
    const searchBtn = document.getElementById("searchBtn");
    const resultContainer = document.getElementById("results");
    const statusDiv = document.getElementById("status");

    if (searchBtn) {
        searchBtn.addEventListener("click", async () => {
            const q = queryInput.value.trim();
            if (!q) return alert("Enter topic");

            if (statusDiv) statusDiv.textContent = "Fetching data...";

            try {
                const res = await fetch(`/api/study_full?q=${encodeURIComponent(q)}`);
                
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                
                const data = await res.json();
                displayResults(data);
                
            } catch (err) {
                console.error(err);
                if (statusDiv) statusDiv.textContent = `Error fetching study data: ${err.message}`;
                resultContainer.innerHTML = "";
            }
        });
    }

    function displayResults(data) {
        if (statusDiv) statusDiv.textContent = "";

        if (data.error) {
            resultContainer.innerHTML = `<div class='result-card'><h2>Error:</h2><p>${data.error}</p></div>`;
            return;
        }

        // 1. GET THE NOTES TEXT
        // Use the notes or explanation text as the content source for the PDF
        const notesContent = data.notes || data.explanation || "";
        
        // 2. CONSTRUCT THE NEW PDF DOWNLOAD URL
        // CRITICAL: We pass the topic and the full notes text to the new route
        const pdfUrl = `/download_study_guide?topic=${encodeURIComponent(data.topic)}&notes=${encodeURIComponent(notesContent)}`;

        // WARNING: Passing large text blocks in the URL query parameter (as done above) 
        // can lead to "Request-URI Too Large" errors if the notes are long.
        // If this fails, the backend must be updated to store the notes temporarily 
        // using Flask sessions or a unique ID.
        
        resultContainer.innerHTML = `
            <div class="result-card w-full mb-6">
                <h2 class="text-3xl font-bold mb-2">Topic: ${data.topic}</h2>
                
                <a href="${pdfUrl}" class="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition duration-300 inline-block">
                    ⬇️ Download PDF Notes
                </a>
                
            </div>
            <div class="result-card w-full">
                <h3>📖 Explanation & Notes:</h3>
                <p class="whitespace-pre-wrap">${notesContent}</p>
            </div>
            <div class="result-card w-full">
                <h3>🖼️ Images:</h3>
                <div class="image-scroll">
                    ${(data.images || []).map(img => `
                        <a href="${img.link}" target="_blank" class="image-card-link">
                            <img src="${img.small}" alt="img" class="w-full h-auto rounded-lg shadow-lg">
                        </a>
                    `).join("")}
                </div>
            </div>
            <div class="result-card w-full">
                <h3>🎬 Videos:</h3>
                <div class="video-scroll">
                    ${(data.videos || []).map(v => `
                        <div class="video-card">
                            <p class="text-sm font-semibold mb-1">${v.title}</p>
                            <iframe width="100%" height="300" src="${v.url}" frameborder="0" allowfullscreen class="rounded-lg shadow-xl"></iframe>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }
});