// ============================================================
// ROADAI - COMPLETE DASHBOARD JAVASCRIPT
// Image Detection | Video Detection | Live Camera
// Dashboard | Statistics | History | Audio Alerts
// ============================================================


// ============================================================
// MODULE 1: COMMON HELPER FUNCTIONS
// ============================================================

const getElement = (id) => document.getElementById(id);

async function fetchJSON(url, options = {}) {

    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }

    return data;
}

function showMessage(element, message, color = "#64748b") {

    if (!element) return;

    element.textContent = message;
    element.style.color = color;
}


// ============================================================
// MODULE 2: IMAGE DETECTION ELEMENTS
// ============================================================

const imageInput = getElement("image-input");
const imageFilename = getElement("image-filename");
const detectImageBtn = getElement("detect-image-btn");
const imageResult = getElement("image-result");


// ============================================================
// MODULE 3: IMAGE FILE SELECTION
// ============================================================

if (imageInput) {

    imageInput.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            showMessage(
                imageFilename,
                "Please select a valid image.",
                "red"
            );

            this.value = "";
            return;
        }

        imageFilename.textContent = "Selected: " + file.name;

        if (detectImageBtn) {
            detectImageBtn.style.display = "inline-flex";
            detectImageBtn.disabled = false;
        }

        if (imageResult) {
            imageResult.innerHTML = "";
        }

    });

}


// ============================================================
// MODULE 4: IMAGE POTHOLE DETECTION
// ============================================================

if (detectImageBtn) {

    detectImageBtn.addEventListener("click", async function () {

        const file = imageInput?.files[0];

        if (!file) {
            alert("Please select an image first.");
            return;
        }

        const formData = new FormData();
        formData.append("image", file);

        detectImageBtn.disabled = true;

        detectImageBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Detecting...
        `;

        try {

            const data = await fetchJSON("/detect-image", {
                method: "POST",
                body: formData
            });

            imageResult.innerHTML = `
                <h3>Detection Results</h3>

                <p style="color:#10b981;margin:12px 0;">
                    Potholes Detected: ${data.count ?? 0}
                </p>

                <img
                    src="${data.image_url}"
                    alt="Pothole Detection Result"
                    style="width:100%;border-radius:10px;margin-top:10px;"
                >
            `;

            await refreshDashboardData();

        } catch (error) {

            console.error("Image Detection Error:", error);

            imageResult.innerHTML = `
                <p style="color:red;">
                    ${error.message}
                </p>
            `;

        } finally {

            detectImageBtn.disabled = false;

            detectImageBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Detect Potholes
            `;

        }

    });

}


// ============================================================
// MODULE 5: VIDEO DETECTION ELEMENTS
// ============================================================

const videoInput = getElement("video-input");
const videoFilename = getElement("video-filename");
const detectVideoBtn = getElement("detect-video-btn");
const videoResult = getElement("video-result");


// ============================================================
// MODULE 6: VIDEO FILE SELECTION
// ============================================================

if (videoInput) {

    videoInput.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("video/")) {

            showMessage(
                videoFilename,
                "Please select a valid video.",
                "red"
            );

            this.value = "";
            return;
        }

        videoFilename.textContent = "Selected: " + file.name;

        if (detectVideoBtn) {
            detectVideoBtn.style.display = "inline-flex";
            detectVideoBtn.disabled = false;
        }

        if (videoResult) {
            videoResult.innerHTML = "";
        }

    });

}


// ============================================================
// MODULE 7: VIDEO POTHOLE DETECTION
// ============================================================

if (detectVideoBtn) {

    detectVideoBtn.addEventListener("click", async function () {

        const file = videoInput?.files[0];

        if (!file) {
            alert("Please select a video first.");
            return;
        }

        const formData = new FormData();
        formData.append("video", file);

        detectVideoBtn.disabled = true;

        detectVideoBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Processing Video...
        `;

        videoResult.innerHTML = `
            <p style="color:#2563eb;">
                YOLO is analyzing video frames...
            </p>
        `;

        try {

            const data = await fetchJSON("/detect-video", {
                method: "POST",
                body: formData
            });

            videoResult.innerHTML = `

                <h3>Video Detection Results</h3>

                <p style="color:#10b981;margin:12px 0;">
                    Total Detections: ${data.detections ?? 0}
                </p>

                <p style="margin-bottom:12px;">
                    Frames Processed: ${data.frames ?? 0}
                </p>

                <video controls
                       style="width:100%;border-radius:10px;">

                    <source src="${data.video_url}" type="video/mp4">

                    Your browser does not support video playback.

                </video>

                <a href="${data.video_url}"
                   download="pothole_detection.mp4"
                   class="primary-btn"
                   style="display:inline-flex;margin-top:12px;">

                    <i class="fa-solid fa-download"></i>
                    Download Result

                </a>

            `;

            await refreshDashboardData();

        } catch (error) {

            console.error("Video Detection Error:", error);

            videoResult.innerHTML = `
                <p style="color:red;">
                    ${error.message}
                </p>
            `;

        } finally {

            detectVideoBtn.disabled = false;

            detectVideoBtn.innerHTML = `
                <i class="fa-solid fa-magnifying-glass"></i>
                Detect Potholes
            `;

        }

    });

}


// ============================================================
// MODULE 8: LIVE CAMERA ELEMENTS
// ============================================================

const startCameraBtn = getElement("start-camera-btn");
const stopCameraBtn = getElement("stop-camera-btn");

const liveVideo = getElement("live-video");
const liveCanvas = getElement("live-canvas");
const liveOutput = getElement("live-output");

const cameraPlaceholder = getElement("camera-placeholder");
const liveStatus = getElement("live-status");

const flipCameraBtn = getElement("flip-camera-btn");
const fullscreenCameraBtn = getElement("fullscreen-camera-btn");

const cameraPreview = document.querySelector(".camera-preview");

const liveContext = liveCanvas
    ? liveCanvas.getContext("2d")
    : null;


// ============================================================
// MODULE 9: LIVE CAMERA VARIABLES
// ============================================================

let cameraStream = null;
let isLive = false;
let isStartingCamera = false;

let currentSessionId = null;
let sessionPotholeCount = 0;

let currentFacingMode = "environment";

let detectionTimer = null;
let isDetectingFrame = false;

let lastLiveImageURL = null;


// ============================================================
// MODULE 10: START LIVE CAMERA
// ============================================================

if (startCameraBtn) {
    startCameraBtn.addEventListener("click", startLiveCamera);
}


async function startLiveCamera() {

    if (isStartingCamera || isLive) return;

    try {

        isStartingCamera = true;
        startCameraBtn.disabled = true;

        showMessage(liveStatus, "Starting camera...");

        if (!navigator.mediaDevices?.getUserMedia) {

            throw new Error(
                "Camera is not supported. Use HTTPS and a modern browser."
            );
        }

        // Request camera permission
        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: {
                    ideal: currentFacingMode
                },

                width: {
                    ideal: 640
                },

                height: {
                    ideal: 480
                }
            },

            audio: false
        });

        // Attach camera stream
        liveVideo.srcObject = cameraStream;
        await liveVideo.play();

        // Start backend session
        const sessionData = await fetchJSON(
            "/start-live-session",
            {
                method: "POST"
            }
        );

        if (!sessionData.success) {
            throw new Error("Unable to start live session.");
        }

        currentSessionId = sessionData.session_id;
        sessionPotholeCount = 0;
        isLive = true;

        // Update camera UI
        if (cameraPlaceholder) {
            cameraPlaceholder.style.display = "none";
        }

        liveVideo.style.display = "none";
        liveOutput.style.display = "block";

        startCameraBtn.disabled = true;

        if (stopCameraBtn) {
            stopCameraBtn.disabled = false;
        }

        showMessage(
            liveStatus,
            "Camera Active | YOLO Detecting...",
            "#10b981"
        );

        console.log("Live Session Started:", currentSessionId);

        detectLiveFrame();

    } catch (error) {

        console.error("Camera Start Error:", error);

        showMessage(
            liveStatus,
            "Camera Error: " + error.message,
            "red"
        );

        if (cameraStream) {

            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }

        if (liveVideo) {
            liveVideo.srcObject = null;
        }

        isLive = false;
        startCameraBtn.disabled = false;

    } finally {

        isStartingCamera = false;
    }

}


// ============================================================
// MODULE 11: LIVE FRAME CAPTURE
// ============================================================

async function detectLiveFrame() {

    if (!isLive || isDetectingFrame) return;

    isDetectingFrame = true;

    try {

        if (!liveVideo.videoWidth || !liveVideo.videoHeight) {
            throw new Error("Camera frame is not available.");
        }

        // Set canvas dimensions
        liveCanvas.width = liveVideo.videoWidth;
        liveCanvas.height = liveVideo.videoHeight;

        // Mirror front camera image
        liveContext.save();

        if (currentFacingMode === "user") {

            liveContext.translate(liveCanvas.width, 0);
            liveContext.scale(-1, 1);
        }

        liveContext.drawImage(
            liveVideo,
            0,
            0,
            liveCanvas.width,
            liveCanvas.height
        );

        liveContext.restore();

        // Convert canvas to image blob
        const blob = await new Promise(resolve => {

            liveCanvas.toBlob(
                resolve,
                "image/jpeg",
                0.8
            );

        });

        if (!blob) {
            throw new Error("Unable to capture camera frame.");
        }

        // Send frame to Flask backend
        const formData = new FormData();
        formData.append("frame", blob, "live.jpg");

        const data = await fetchJSON("/detect-live", {
            method: "POST",
            body: formData
        });

        if (!isLive) return;

        // Convert backend HEX image into Blob
        if (!data.image) {
            throw new Error("Detection image not received.");
        }

        const bytes = new Uint8Array(
            data.image.match(/.{1,2}/g).map(byte =>
                parseInt(byte, 16)
            )
        );

        const resultBlob = new Blob(
            [bytes],
            { type: "image/jpeg" }
        );

        const imageURL = URL.createObjectURL(resultBlob);

        // Update detection image
        liveOutput.src = imageURL;

        if (lastLiveImageURL) {
            URL.revokeObjectURL(lastLiveImageURL);
        }

        lastLiveImageURL = imageURL;

        // Update pothole count
        if (data.count > 0) {

            sessionPotholeCount =
                data.unique_count ?? sessionPotholeCount;

            showMessage(
                liveStatus,
                "⚠️ " + data.count + " Pothole(s) Detected!",
                "#dc2626"
            );

            speakWarning(
                "Warning! Pothole Detected Ahead!"
            );

        } else {

            showMessage(
                liveStatus,
                "Road Clear | No Potholes Detected",
                "#10b981"
            );
        }

    } catch (error) {

        console.error("Live Detection Error:", error);

        showMessage(
            liveStatus,
            "Detection Error: " + error.message,
            "red"
        );

    } finally {

        isDetectingFrame = false;
    }

    // Continue detection every 200 milliseconds
    if (isLive) {

        detectionTimer = setTimeout(
            detectLiveFrame,
            400
        );
    }

}


// ============================================================
// MODULE 12: STOP LIVE CAMERA
// ============================================================

if (stopCameraBtn) {
    stopCameraBtn.addEventListener("click", stopLiveCamera);
}


async function stopLiveCamera() {

    if (!isLive && !cameraStream) return;

    isLive = false;
    clearTimeout(detectionTimer);

    // Wait for ongoing detection request
    while (isDetectingFrame) {
        await new Promise(resolve => setTimeout(resolve, 50));
    }

    // Save session in database
    if (currentSessionId) {

        try {

            await fetchJSON("/stop-live-session", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    session_id: currentSessionId,
                    pothole_count: sessionPotholeCount

                })

            });

            console.log("Live Session Saved.");

        } catch (error) {

            console.error("Session Save Error:", error);
        }

        currentSessionId = null;
        sessionPotholeCount = 0;
    }

    // Stop camera tracks
    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;
    }

    // Reset camera elements
    if (liveVideo) {

        liveVideo.srcObject = null;
        liveVideo.style.display = "none";
    }

    if (liveOutput) {

        liveOutput.style.display = "none";
        liveOutput.removeAttribute("src");
    }

    // Release old image URL
    if (lastLiveImageURL) {

        URL.revokeObjectURL(lastLiveImageURL);
        lastLiveImageURL = null;
    }

    // Show placeholder
    if (cameraPlaceholder) {
        cameraPlaceholder.style.display = "flex";
    }

    if (startCameraBtn) {
        startCameraBtn.disabled = false;
    }

    if (stopCameraBtn) {
        stopCameraBtn.disabled = true;
    }

    showMessage(
        liveStatus,
        "Camera is offline"
    );

    // Refresh session history
    loadLiveSessionHistory();

}


// ============================================================
// MODULE 13: FRONT AND BACK CAMERA SWITCH
// ============================================================

if (flipCameraBtn) {

    flipCameraBtn.addEventListener("click", async function () {

        const previousFacingMode = currentFacingMode;

        currentFacingMode =
            currentFacingMode === "environment"
                ? "user"
                : "environment";

        // Camera is not running
        if (!isLive) {

            showMessage(
                liveStatus,
                currentFacingMode === "environment"
                    ? "Back Camera Selected"
                    : "Front Camera Selected"
            );

            return;
        }

        try {

            flipCameraBtn.disabled = true;

            showMessage(liveStatus, "Switching Camera...");

            // Request new camera first
            const newStream =
                await navigator.mediaDevices.getUserMedia({

                    video: {

                        facingMode: {
                            ideal: currentFacingMode
                        },

                        width: {
                            ideal: 640
                        },

                        height: {
                            ideal: 480
                        }
                    },

                    audio: false
                });

            // Replace old camera stream
            const oldStream = cameraStream;

            cameraStream = newStream;
            liveVideo.srcObject = newStream;

            await liveVideo.play();

            // Stop previous camera
            if (oldStream) {

                oldStream.getTracks().forEach(track => {
                    track.stop();
                });
            }

            showMessage(
                liveStatus,
                currentFacingMode === "environment"
                    ? "Back Camera Active"
                    : "Front Camera Active",
                "#10b981"
            );

        } catch (error) {

            console.error("Camera Switch Error:", error);

            currentFacingMode = previousFacingMode;

            showMessage(
                liveStatus,
                "Camera Switch Failed: " + error.message,
                "red"
            );

        } finally {

            flipCameraBtn.disabled = false;
        }

    });

}


// ============================================================
// MODULE 14: CAMERA FULLSCREEN
// ============================================================

if (fullscreenCameraBtn && cameraPreview) {

    fullscreenCameraBtn.addEventListener("click", async function () {

        try {

            // Exit fallback fullscreen
            if (
                cameraPreview.classList.contains(
                    "camera-fullscreen-fallback"
                )
            ) {

                cameraPreview.classList.remove(
                    "camera-fullscreen-fallback"
                );

                return;
            }

            // Exit native fullscreen
            if (document.fullscreenElement) {

                await document.exitFullscreen();
                return;
            }

            // Enter native fullscreen
            if (cameraPreview.requestFullscreen) {

                await cameraPreview.requestFullscreen();

            } else {

                cameraPreview.classList.add(
                    "camera-fullscreen-fallback"
                );
            }

        } catch (error) {

            console.error("Fullscreen Error:", error);

            cameraPreview.classList.add(
                "camera-fullscreen-fallback"
            );

        }

    });

}


// ============================================================
// MODULE 15: FULLSCREEN CHANGE EVENT
// ============================================================

document.addEventListener("fullscreenchange", function () {

    if (!document.fullscreenElement && cameraPreview) {

        cameraPreview.classList.remove(
            "camera-fullscreen-fallback"
        );
    }

});


// ============================================================
// MODULE 16: AUDIO ALERT SYSTEM
// ============================================================

const audioToggleBtn = getElement("audio-toggle-btn");
const audioStatus = getElement("audio-status");
const audioMessage = getElement("audio-message");

const settingsAudioToggle = getElement("settings-audio-toggle");

let audioEnabled =
    localStorage.getItem("roadai_audio_enabled") === "true";

let lastWarningTime = 0;


// ============================================================
// MODULE 17: UPDATE AUDIO UI
// ============================================================

function updateAudioUI() {

    // Keep the main audio button in sync.
    if (audioToggleBtn) {

        audioToggleBtn.innerHTML = audioEnabled
            ? `<i class="fa-solid fa-volume-xmark"></i> Disable Audio Alert`
            : `<i class="fa-solid fa-volume-high"></i> Enable Audio Alert`;
    }

    // Update status and helper message.
    if (audioEnabled) {

        showMessage(
            audioStatus,
            "Audio System Active",
            "#10b981"
        );

        showMessage(
            audioMessage,
            "Voice warnings are enabled."
        );

    } else {

        showMessage(
            audioStatus,
            "Audio System Disabled"
        );

        showMessage(
            audioMessage,
            "Audio alerts are disabled."
        );
    }

    // Settings control is a checkbox switch.
    if (settingsAudioToggle) {
        settingsAudioToggle.checked = audioEnabled;
    }

}


// ============================================================
// MODULE 18: SET AUDIO ALERT ON OR OFF
// ============================================================

function setAudioAlerts(enabled) {

    audioEnabled = Boolean(enabled);

    localStorage.setItem(
        "roadai_audio_enabled",
        String(audioEnabled)
    );

    // Stop current voice warning when switched OFF.
    if (!audioEnabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    updateAudioUI();

    // Confirmation when switched ON.
    if (audioEnabled) {
        speakWarning("Audio alert system activated");
    }

}


// Load saved ON/OFF preference.
updateAudioUI();


// Main dashboard audio button.
if (audioToggleBtn) {

    audioToggleBtn.addEventListener("click", function () {

        setAudioAlerts(!audioEnabled);

    });

}


// Settings checkbox switch.
if (settingsAudioToggle) {

    settingsAudioToggle.addEventListener("change", function () {

        setAudioAlerts(settingsAudioToggle.checked);

    });

}


// ============================================================
// MODULE 19: SPEAK POTHOLE WARNING
// ============================================================

function speakWarning(message) {

    if (!audioEnabled) return;

    if (!("speechSynthesis" in window)) return;

    const now = Date.now();

    // Minimum 5 seconds between voice warnings
    if (now - lastWarningTime < 5000) return;

    lastWarningTime = now;

    const speech = new SpeechSynthesisUtterance(message);

    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    window.speechSynthesis.speak(speech);

}


// ============================================================
// MODULE 20: DASHBOARD STATISTICS
// ============================================================

async function loadDashboardStats() {

    try {

        const data = await fetchJSON("/dashboard-stats");

        const totalDetections = getElement("total-detections");
        const imageCount = getElement("image-count");
        const videoCount = getElement("video-count");

        if (totalDetections) {
            totalDetections.textContent =
                data.total_detections ?? 0;
        }

        if (imageCount) {
            imageCount.textContent =
                data.images_analyzed ?? 0;
        }

        if (videoCount) {
            videoCount.textContent =
                data.videos_analyzed ?? 0;
        }

    } catch (error) {

        console.error("Statistics Error:", error);

    }

}


// ============================================================
// MODULE 21: DETECTION HISTORY
// ============================================================

async function loadDetectionHistory() {

    const table = getElement("history-table");

    if (!table) return;

    try {

        const history = await fetchJSON("/detection-history");

        table.innerHTML = "";

        if (!history.length) {

            table.innerHTML = `
                <tr>
                    <td colspan="4">
                        No detection history available.
                    </td>
                </tr>
            `;

            return;
        }

        history.forEach(item => {

            const row = document.createElement("tr");

            const values = [

                item.detection_type ?? "Unknown",
                item.filename || "Live Camera",
                item.pothole_count ?? 0,
                item.created_at ?? "-"

            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;
                row.appendChild(cell);

            });

            table.appendChild(row);

        });

    } catch (error) {

        console.error("History Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="4">
                    Unable to load detection history.
                </td>
            </tr>
        `;

    }

}


// ============================================================
// MODULE 22: LIVE CAMERA SESSION HISTORY
// ============================================================

async function loadLiveSessionHistory() {

    const table = getElement("live-session-table");

    if (!table) return;

    try {

        const sessions = await fetchJSON(
            "/live-session-history"
        );

        table.innerHTML = "";

        if (!sessions.length) {

            table.innerHTML = `
                <tr>
                    <td colspan="5">
                        No live sessions recorded yet.
                    </td>
                </tr>
            `;

            return;
        }

        sessions.forEach(session => {

            const row = document.createElement("tr");

            const duration =
                Number(session.duration_seconds || 0);

            const minutes = Math.floor(duration / 60);
            const seconds = duration % 60;

            const values = [

                (session.session_id || "").substring(0, 8) + "...",
                session.pothole_count ?? 0,
                session.started_at ?? "-",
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

        console.error("Session History Error:", error);

        table.innerHTML = `
            <tr>
                <td colspan="5">
                    Unable to load session history.
                </td>
            </tr>
        `;

    }

}


// ============================================================
// MODULE 23: REFRESH ALL DASHBOARD DATA
// ============================================================

async function refreshDashboardData() {

    await Promise.all([

        loadDashboardStats(),
        loadDetectionHistory(),
        loadLiveSessionHistory()

    ]);

}


// ============================================================
// MODULE 24: REFRESH DASHBOARD BUTTON
// ============================================================

const refreshDashboardBtn =
    getElement("refresh-dashboard-btn");

if (refreshDashboardBtn) {

    refreshDashboardBtn.addEventListener("click", async function () {

        refreshDashboardBtn.disabled = true;

        const originalText = refreshDashboardBtn.innerHTML;

        refreshDashboardBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Refreshing...
        `;

        await refreshDashboardData();

        refreshDashboardBtn.innerHTML = originalText;
        refreshDashboardBtn.disabled = false;

    });

}


// ============================================================
// MODULE 25: AUTOMATIC DATA REFRESH EVERY 24 HOURS
// ============================================================

const ONE_DAY = 24 * 60 * 60 * 1000;

setInterval(function () {

    console.log("RoadAI: Automatic dashboard refresh started.");

    refreshDashboardData();

}, ONE_DAY);


// ============================================================
// MODULE 26: SIDEBAR NAVIGATION
// ============================================================

const navigationLinks = document.querySelectorAll(
    ".sidebar .nav-link"
);

const pageTitle = document.querySelector(".topbar h2");

navigationLinks.forEach(link => {

    link.addEventListener("click", function (event) {

        const targetId = this.getAttribute("href");

        if (!targetId || !targetId.startsWith("#")) return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({

            behavior: "smooth",
            block: "start"

        });

        // Update active navigation item
        navigationLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        // Update page heading
        const label = this.textContent.trim();

        if (pageTitle) {
            pageTitle.textContent = label;
        }

        // Refresh data when statistics opens
        if (targetId === "#statistics") {
            refreshDashboardData();
        }

    });

});


// ============================================================
// MODULE 26A: MOBILE HAMBURGER MENU
// ============================================================

const mobileMenuToggle = getElement("mobile-menu-toggle");
const roadSidebar = getElement("road-sidebar");
const sidebarBackdrop = getElement("sidebar-backdrop");

function closeMobileSidebar() {
    if (!roadSidebar || !mobileMenuToggle || !sidebarBackdrop) return;

    roadSidebar.classList.remove("mobile-open");
    sidebarBackdrop.classList.remove("is-visible");
    document.body.classList.remove("sidebar-menu-open");

    mobileMenuToggle.setAttribute("aria-expanded", "false");
    mobileMenuToggle.setAttribute("aria-label", "Open navigation menu");
    mobileMenuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}

function toggleMobileSidebar() {
    if (!roadSidebar || !mobileMenuToggle || !sidebarBackdrop) return;

    const shouldOpen = !roadSidebar.classList.contains("mobile-open");

    roadSidebar.classList.toggle("mobile-open", shouldOpen);
    sidebarBackdrop.classList.toggle("is-visible", shouldOpen);
    document.body.classList.toggle("sidebar-menu-open", shouldOpen);

    mobileMenuToggle.setAttribute("aria-expanded", String(shouldOpen));
    mobileMenuToggle.setAttribute(
        "aria-label",
        shouldOpen ? "Close navigation menu" : "Open navigation menu"
    );
    mobileMenuToggle.innerHTML = shouldOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
}

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener("click", toggleMobileSidebar);
}

if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", closeMobileSidebar);
}

// Close the menu after selecting a navigation item on a phone.
navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        if (window.innerWidth <= 700) {
            closeMobileSidebar();
        }
    });
});

// Allow the Escape key to close the mobile menu.
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeMobileSidebar();
    }
});

// Reset the off-canvas state when returning to desktop width.
window.addEventListener("resize", function () {
    if (window.innerWidth > 700) {
        closeMobileSidebar();
    }
});


// ============================================================
// MODULE 27: ACTIVE SECTION DETECTION
// ============================================================

const observedSections = [

    "dashboard",
    "image-section",
    "video-section",
    "live-section",
    "statistics",
    "settings"

]
.map(id => getElement(id))
.filter(Boolean);


if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(

        entries => {

            const visible = entries

                .filter(entry => entry.isIntersecting)

                .sort((a, b) =>
                    b.intersectionRatio - a.intersectionRatio
                )[0];

            if (!visible) return;

            const href = "#" + visible.target.id;

            navigationLinks.forEach(link => {

                link.classList.toggle(

                    "active",

                    link.getAttribute("href") === href

                );

            });

        },

        {
            rootMargin: "-15% 0px -65% 0px",
            threshold: [0.05, 0.2, 0.5]
        }

    );

    observedSections.forEach(section => {
        sectionObserver.observe(section);
    });

}


// ============================================================
// MODULE 28: INITIAL DASHBOARD LOAD
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    refreshDashboardData();

    console.log("RoadAI Dashboard Loaded Successfully.");

});


// ============================================================
// END OF ROADAI JAVASCRIPT
