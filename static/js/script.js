const imageInput = document.getElementById("image-input");
const imageFilename = document.getElementById("image-filename");
const detectButton = document.getElementById("detect-image-btn");
const imageResult = document.getElementById("image-result");

// Image selection
imageInput.addEventListener("change", function () {

    if (this.files.length > 0) {

        imageFilename.innerText = "Selected: " + this.files[0].name;

        detectButton.style.display = "inline-block";

        imageResult.innerHTML = "";

    } else {

        detectButton.style.display = "none";

    }

});


// Image detection
detectButton.addEventListener("click", async function () {

    const file = imageInput.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("image", file);

    detectButton.innerText = "Detecting...";
    detectButton.disabled = true;

    try {

        const response = await fetch("/detect-image", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Detection failed");
        }

        imageResult.innerHTML = `
            <h3>Detection Result</h3>

            <p style="margin:10px 0;color:#46dca5;">
                Potholes Detected: ${data.count}
            </p>

            <img src="${data.image_url}"
                 style="width:100%;border-radius:10px;margin-top:10px;">

        `;

    } catch (error) {

        imageResult.innerHTML =
            `<p style="color:red;">${error.message}</p>`;

    }

    detectButton.innerHTML = "Detect Potholes";
    detectButton.disabled = false;

});

// VIDEO DETECTION

const videoInput = document.getElementById("video-input");

const videoFilename = document.getElementById("video-filename");

const detectVideoBtn = document.getElementById("detect-video-btn");

const videoResult = document.getElementById("video-result");


// Select video

videoInput.addEventListener("change", function () {

    if (this.files.length > 0) {

        videoFilename.innerText = "Selected: " + this.files[0].name;

        detectVideoBtn.style.display = "inline-block";

        videoResult.innerHTML = "";

    } else {

        detectVideoBtn.style.display = "none";

    }

});


// Detect video

detectVideoBtn.addEventListener("click", async function () {

    const file = videoInput.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("video", file);

    detectVideoBtn.disabled = true;

    detectVideoBtn.innerText = "Processing Video...";

    videoResult.innerHTML = `
        <p style="color:#54a4ff;">
            <i class="fa-solid fa-spinner fa-spin"></i>
            YOLO is analyzing video frames...
        </p>
    `;

    try {

        const response = await fetch("/detect-video", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Video detection failed");
        }

        videoResult.innerHTML = `

            <h3 style="margin-bottom:15px;">
                Detection Results
            </h3>

            <p style="color:#46dca5;margin-bottom:10px;">
                Total Detections: ${data.detections}
            </p>

            <p style="color:#9ba9c5;margin-bottom:15px;">
                Frames Processed: ${data.frames}
            </p>

            <video controls
                   style="width:100%;border-radius:10px;">

                <source src="${data.video_url}" type="video/mp4">

                Your browser does not support video playback.

            </video>

            <a href="${data.video_url}"
               download="pothole_detection.mp4"
               class="primary-btn"
               style="display:inline-block;margin-top:15px;text-decoration:none;">

                Download Result

            </a>

        `;

    } catch (error) {

        videoResult.innerHTML = `
            <p style="color:red;">${error.message}</p>
        `;

    }

    detectVideoBtn.disabled = false;

    detectVideoBtn.innerHTML = `
        <i class="fa-solid fa-magnifying-glass"></i>
        Detect Potholes
    `;

});

// ================= LIVE CAMERA DETECTION =================

const startCameraBtn = document.getElementById("start-camera-btn");
const stopCameraBtn = document.getElementById("stop-camera-btn");

const liveVideo = document.getElementById("live-video");
const liveCanvas = document.getElementById("live-canvas");
const liveOutput = document.getElementById("live-output");

const cameraPlaceholder = document.getElementById("camera-placeholder");
const liveStatus = document.getElementById("live-status");

const liveContext = liveCanvas.getContext("2d");

let cameraStream = null;
let isLive = false;
let currentSessionId = null;
let sessionPotholeCount = 0;

let currentFacingMode = "environment";

const flipCameraBtn = document.getElementById("flip-camera-btn");
const fullscreenCameraBtn = document.getElementById("fullscreen-camera-btn");

const cameraPreview = document.querySelector(".camera-preview");

// START CAMERA

cameraStream = await navigator.mediaDevices.getUserMedia({
    video: {
        facingMode: { ideal: currentFacingMode },
        width: { ideal: 640 },
        height: { ideal: 480 }
    },
    audio: false
});

        liveVideo.srcObject = cameraStream;

        await liveVideo.play();
        // Create Live Session
        const sessionResponse = await fetch("/start-live-session", {
            method: "POST"
        });

        const sessionData = await sessionResponse.json();

        if (!sessionData.success) {
            throw new Error("Unable to create live session");
        }

        currentSessionId = sessionData.session_id;
        sessionPotholeCount = 0;

        console.log("Live Session Started:", currentSessionId);

        isLive = true;

        cameraPlaceholder.style.display = "none";
        liveOutput.style.display = "block";

        startCameraBtn.disabled = true;
        stopCameraBtn.disabled = false;

        liveStatus.innerText = "Camera Active | YOLO Detecting...";

        detectLiveFrame();

    } catch (error) {

        liveStatus.innerText = "Camera Error: " + error.message;

        alert("Camera access failed. Please allow camera permission.");

    }

});


// LIVE FRAME DETECTION

async function detectLiveFrame() {

    if (!isLive) return;

    try {

        liveCanvas.width = liveVideo.videoWidth;
        liveCanvas.height = liveVideo.videoHeight;

        liveContext.save();

        liveContext.translate(liveCanvas.width, 0);
        liveContext.scale(-1, 1);

        liveContext.drawImage(
            liveVideo,
            0,
            0,
            liveCanvas.width,
            liveCanvas.height
        );

        liveContext.restore();

        const blob = await new Promise(resolve => {
            liveCanvas.toBlob(resolve, "image/jpeg", 0.8);
        });

        if (!blob) {
            throw new Error("Frame capture failed");
        }

        const formData = new FormData();

        formData.append("frame", blob, "live.jpg");

        const response = await fetch("/detect-live", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Detection failed");
        }

        const data = await response.json();

        if (!isLive) return;

        // Convert HEX image into Blob
        const hex = data.image;

        const bytes = new Uint8Array(
            hex.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
        );

        const resultBlob = new Blob([bytes], {
            type: "image/jpeg"
        });

        const imageURL = URL.createObjectURL(resultBlob);

        const oldURL = liveOutput.dataset.objectUrl;

        liveOutput.src = imageURL;
        liveOutput.dataset.objectUrl = imageURL;

        if (oldURL) {
            URL.revokeObjectURL(oldURL);
        }

        // Update detection status
        if (data.count > 0) {
            sessionPotholeCount = data.unique_count;
            liveStatus.innerText =
                "⚠️ " + data.count + " Pothole(s) Detected!";

            speakWarning("Warning! Pothole Detected Ahead!");

        } else {

            liveStatus.innerText = "Road Clear | No Potholes Detected";

        }

    } catch (error) {

        console.error("Live Detection Error:", error);

        liveStatus.innerText = "Detection Error: " + error.message;

    }

    if (isLive) {
        setTimeout(detectLiveFrame, 200);
    }

}


// STOP CAMERA

stopCameraBtn.addEventListener("click", async function () {

    isLive = false;
    // Save Live Session
    if (currentSessionId) {

        try {

            const response = await fetch("/stop-live-session", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    session_id: currentSessionId,
                    pothole_count: sessionPotholeCount
                })
            });

            const result = await response.json();

            console.log("Session Saved:", result);

            currentSessionId = null;
            sessionPotholeCount = 0;

        } catch (error) {

            console.error("Session Save Error:", error);

        }
    }

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());

        cameraStream = null;

    }

    liveVideo.srcObject = null;

    liveOutput.style.display = "none";
    liveOutput.removeAttribute("src");

    const oldURL = liveOutput.dataset.objectUrl;

    if (oldURL) {
        URL.revokeObjectURL(oldURL);
        delete liveOutput.dataset.objectUrl;
    }

    cameraPlaceholder.style.display = "block";

    startCameraBtn.disabled = false;
    stopCameraBtn.disabled = true;

    liveStatus.innerText = "Camera is offline";

});

// FLIP CAMERA

flipCameraBtn.addEventListener("click", async function () {

    currentFacingMode =
        currentFacingMode === "environment"
            ? "user"
            : "environment";

    if (!isLive) {
        liveStatus.innerText =
            currentFacingMode === "environment"
                ? "Back Camera Selected"
                : "Front Camera Selected";
        return;
    }

    try {

        cameraStream.getTracks().forEach(track => track.stop());

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: currentFacingMode },
                width: { ideal: 640 },
                height: { ideal: 480 }
            },
            audio: false
        });

        liveVideo.srcObject = cameraStream;

        await liveVideo.play();

        liveStatus.innerText =
            currentFacingMode === "environment"
                ? "Back Camera Active"
                : "Front Camera Active";

    } catch (error) {

        liveStatus.innerText = "Camera Switch Failed: " + error.message;

    }

});
// FULLSCREEN CAMERA

fullscreenCameraBtn.addEventListener("click", async function () {

    if (!document.fullscreenElement) {

        try {

            await cameraPreview.requestFullscreen();

        } catch (error) {

            cameraPreview.classList.add("camera-fullscreen-fallback");

        }

    } else {

        await document.exitFullscreen();

    }

});

document.addEventListener("fullscreenchange", function () {

    if (!document.fullscreenElement) {

        cameraPreview.classList.remove("camera-fullscreen-fallback");

    }

});



// ================= AUDIO ALERT SYSTEM =================

const audioToggleBtn = document.getElementById("audio-toggle-btn");
const audioStatus = document.getElementById("audio-status");
const audioMessage = document.getElementById("audio-message");

let audioEnabled = false;
let lastWarningTime = 0;


// ENABLE / DISABLE AUDIO

audioToggleBtn.addEventListener("click", function () {

    audioEnabled = !audioEnabled;

    if (audioEnabled) {

        audioToggleBtn.innerHTML =
            '<i class="fa-solid fa-volume-high"></i> Disable Audio Alert';

        audioStatus.innerText = "Audio System Active";
        audioMessage.innerText = "Voice warnings enabled.";

        // Browser speech permission test
        speakWarning("Audio alert system activated");

    } else {

        window.speechSynthesis.cancel();

        audioToggleBtn.innerHTML =
            '<i class="fa-solid fa-volume-xmark"></i> Enable Audio Alert';

        audioStatus.innerText = "Audio System Disabled";
        audioMessage.innerText = "Voice warnings disabled.";

    }

});


// SPEAK WARNING

function speakWarning(message) {

    if (!audioEnabled) return;

    if (!("speechSynthesis" in window)) return;

    const now = Date.now();

    // Minimum 5 seconds between warnings
    if (now - lastWarningTime < 5000) return;

    lastWarningTime = now;

    const speech = new SpeechSynthesisUtterance(message);

    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);

}

// ================= DASHBOARD STATISTICS =================

async function loadDashboardStats() {

    try {

        const response = await fetch("/dashboard-stats");
        const data = await response.json();

        document.getElementById("total-detections").innerText =
            data.total_detections;

        document.getElementById("image-count").innerText =
            data.images_analyzed;

        document.getElementById("video-count").innerText =
            data.videos_analyzed;

    } catch (error) {

        console.error("Statistics Error:", error);

    }

}


// ================= DETECTION HISTORY =================

async function loadDetectionHistory() {

    try {

        const response = await fetch("/detection-history");
        const history = await response.json();

        const table = document.getElementById("history-table");

        if (history.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="4">No detection history available.</td>
                </tr>
            `;

            return;

        }

        table.innerHTML = history.map(item => `

            <tr>

                <td>${item.detection_type}</td>

                <td>${item.filename || "Live Camera"}</td>

                <td>${item.pothole_count}</td>

                <td>${item.created_at}</td>

            </tr>

        `).join("");

    } catch (error) {

        console.error("History Error:", error);

    }

}


// LOAD DASHBOARD DATA

loadDashboardStats();
loadDetectionHistory();

// ================= LIVE SESSION HISTORY =================

async function loadLiveSessionHistory() {

    const table = document.getElementById("live-session-table");

    if (!table) return;

    try {

        const response = await fetch("/live-session-history");
        const sessions = await response.json();

        table.innerHTML = "";

        if (sessions.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="5">No live sessions found.</td>
                </tr>
            `;

            return;
        }

        sessions.forEach(session => {

            const duration = session.duration_seconds || 0;

            const minutes = Math.floor(duration / 60);
            const seconds = duration % 60;

            const row = document.createElement("tr");

            const values = [
                session.session_id.substring(0, 8) + "...",
                session.pothole_count,
                session.started_at,
                session.ended_at || "Active",
                `${minutes}m ${seconds}s`
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);

        });

    } catch (error) {

        console.error("Live Session History Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="5">Unable to load session history.</td>
            </tr>
        `;
    }
}


// Load Live Session History
loadLiveSessionHistory();

// ================= NAVIGATION & SETTINGS =================

const navigationLinks = document.querySelectorAll(".sidebar .nav-link");
const pageTitle = document.querySelector(".topbar h2");

navigationLinks.forEach(link => {
    link.addEventListener("click", function (event) {
        const targetId = this.getAttribute("href");
        if (!targetId || !targetId.startsWith("#")) return;

        const target = document.querySelector(targetId);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        navigationLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");

        const label = this.textContent.trim().replace(/\s+/g, " ");
        if (pageTitle) pageTitle.textContent = label;

        if (targetId === "#statistics") {
            loadDashboardStats();
            loadDetectionHistory();
            loadLiveSessionHistory();
        }
    });
});

const settingsAudioToggle = document.getElementById("settings-audio-toggle");
if (settingsAudioToggle) {
    settingsAudioToggle.addEventListener("click", () => {
        const mainAudioButton = document.getElementById("audio-toggle-btn");
        if (mainAudioButton) mainAudioButton.click();
    });
}

const refreshDashboardButton = document.getElementById("refresh-dashboard-btn");
if (refreshDashboardButton) {
    refreshDashboardButton.addEventListener("click", async () => {
        refreshDashboardButton.disabled = true;
        const original = refreshDashboardButton.innerHTML;
        refreshDashboardButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Refreshing...';
        await Promise.all([loadDashboardStats(), loadDetectionHistory(), loadLiveSessionHistory()]);
        refreshDashboardButton.innerHTML = original;
        refreshDashboardButton.disabled = false;
    });
}

// Keep the active menu item in sync when a section is reached by scrolling.
const observedSections = ["dashboard", "image-section", "video-section", "live-section", "statistics", "settings"]
    .map(id => document.getElementById(id))
    .filter(Boolean);

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const href = `#${visible.target.id}`;
        navigationLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === href));
    }, { rootMargin: "-18% 0px -62% 0px", threshold: [0.05, 0.2, 0.5] });
    observedSections.forEach(section => sectionObserver.observe(section));
}
