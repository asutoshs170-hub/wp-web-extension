
document.addEventListener("DOMContentLoaded", async () => {
    const blurToggle = document.getElementById("blurToggle");
    const statusText = document.getElementById("statusText");
    const statusDot = document.getElementById("statusDot");

    // Update popup UI
    function updateStatus(enabled) {
        blurToggle.checked = enabled;

        if (enabled) {
            statusText.textContent = "Protection Enabled";
            statusDot.classList.remove("disabled");
        } else {
            statusText.textContent = "Protection Disabled";
            statusDot.classList.add("disabled");
        }
    }

    // Load saved preference
    const result = await chrome.storage.local.get({
        blurEnabled: true
    });

    updateStatus(result.blurEnabled);

    // Handle toggle changes
    blurToggle.addEventListener("change", async () => {
        const enabled = blurToggle.checked;

        try {
            await chrome.storage.local.set({
                blurEnabled: enabled
            });

            updateStatus(enabled);
        } catch (error) {
            console.error("Unable to update blur setting:", error);
            blurToggle.checked = !enabled;
        }
    });
});
