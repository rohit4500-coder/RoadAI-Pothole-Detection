# 🚧 RoadAI: AI-Powered Pothole Detection System

<p align="center">
  <b>Smart Roads. Safer Journeys. Powered by AI.</b>
</p>

<p align="center">
  An AI-powered web application that detects potholes using a fine-tuned YOLO deep learning model.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11-blue?logo=python" />
  <img src="https://img.shields.io/badge/Flask-Web%20Framework-black?logo=flask" />
  <img src="https://img.shields.io/badge/YOLO-Object%20Detection-purple" />
  <img src="https://img.shields.io/badge/OpenCV-Computer%20Vision-green?logo=opencv" />
  <img src="https://img.shields.io/badge/Status-Live-success" />
</p>

---

## 🌐 Live Demo

🚀 **Try RoadAI Online:**

[https://web-production-683d3618.up.railway.app/](https://web-production-683d3618.up.railway.app/)

---

## 📌 About The Project

RoadAI is an AI-powered pothole detection system developed using Python, Flask, YOLO, and OpenCV.

The application uses a trained deep learning model to identify potholes from images, videos, and live camera streams.

RoadAI aims to make road monitoring smarter by using computer vision to detect road damage efficiently.

## ✨ Key Features

- 📸 **Image Detection:** Upload road images and detect potholes automatically.
- 🎥 **Video Detection:** Analyze uploaded videos frame by frame.
- 📷 **Live Camera Detection:** Detect potholes through a live camera.
- 🤖 **YOLO Deep Learning Model:** Uses a fine-tuned YOLO model for object detection.
- 📊 **Dashboard:** View detection statistics and application activity.
- 🗂️ **Detection History:** Store and review previous detection records.
- ⏱️ **Live Session Tracking:** Track live detection sessions and pothole counts.
- 🔊 **Voice Alerts:** Receive spoken warnings during live detection.
- 📱 **Responsive UI:** Designed for desktop and mobile devices.
- 🧹 **Automatic Data Cleanup:** Automatically clean old records and generated files.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| YOLO | Pothole object detection |
| PyTorch | Deep learning framework |
| OpenCV | Image and video processing |
| HTML5 | Web page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| SQLite | Database management |
| Railway | Cloud deployment |
| Git & GitHub | Version control |

---

## 📂 Project Structure

```text
RoadAI-Pothole-Detection/
│
├── app.py
├── predict.py
├── train.py
├── database.py
├── data.yaml
├── requirements.txt
│
├── runs/
│   └── detect/
│       └── train-2/
│           └── weights/
│               └── best.pt
│
├── templates/
│   └── index.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   └── script.js
│   │
│   ├── uploads/
│   └── results/
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run RoadAI on your local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/rohit4500-coder/RoadAI-Pothole-Detection.git
```

### 2. Navigate to Project Folder

```bash
cd RoadAI-Pothole-Detection
```

### 3. Create Virtual Environment

```bash
python -m venv .venv
```

### 4. Activate Virtual Environment

**Windows:**

```bash
.venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run Application

```bash
python app.py
```

### 7. Open in Browser

```text
http://127.0.0.1:5000/
```

---

## 🤖 AI Model Information

RoadAI uses a fine-tuned YOLO object detection model trained to identify potholes in road images.

**Model Details:**

- Model Type: YOLO Object Detection
- Framework: Ultralytics / PyTorch
- Task: Pothole Detection
- Model Weights: `best.pt`

The trained model is stored at:

```text
runs/detect/train-2/weights/best.pt
```

**Note:** The trained model weights are required to run the application.

---

## 🚀 Deployment

RoadAI is deployed using Railway.

The application can also be deployed on Render using the following configuration:

**Build Command:**

```bash
pip install --upgrade pip && pip install -r requirements.txt
```

**Start Command:**

```bash
gunicorn app:app --workers 1 --threads 2 --timeout 180
```

**Health Check Path:**

```text
/
```

**Deployment Requirements:**
- Python 3.11 recommended.
- At least 2 GB RAM recommended for YOLO/PyTorch inference.
- HTTPS required for browser-based live camera access.

---

## 🔮 Future Improvements

- GPS-based pothole location tracking.
- Real-time road condition monitoring.
- Pothole severity classification.
- Interactive road damage map.
- AI-powered road safety analytics.
- Improved real-time detection performance.

---

## 👨‍💻 Developer

**Rohit Kumar Singh**

B.Tech Computer Science & Engineering Student  
Aspiring AI/ML Researcher

<p>
  <a href="https://github.com/rohit4500-coder">GitHub</a> •
  <a href="https://www.linkedin.com/in/rohitksingh45/">LinkedIn</a>
</p>

---

## ⭐ Support

If you find RoadAI interesting, consider giving this repository a ⭐ on GitHub.

Your support motivates further development!

<p align="center">
  <b>RoadAI | Making Roads Smarter with Artificial Intelligence 🚧</b>
</p>
