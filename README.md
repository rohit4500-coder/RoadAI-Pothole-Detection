# RoadAI: AI-Powered Pothole Detection

RoadAI is a Flask web application using a fine-tuned YOLO model to detect potholes in uploaded images, uploaded videos, and live camera frames. It includes a dashboard, detection history, and live-session tracking.

## Run locally

Use Python 3.11, create a virtual environment, then run:

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open (https://web-production-683d3618.up.railway.app/)

## Deploy on Render

Create a Render Web Service connected to this GitHub repository. Use:

- Build command: `pip install --upgrade pip && pip install -r requirements.txt`
- Start command: `gunicorn app:app --workers 1 --threads 2 --timeout 180`
- Health check path: `/`

YOLO/PyTorch inference needs substantial RAM. A small free instance may run out of memory or be very slow. Prefer an instance with at least 2 GB RAM.

## Notes

- The trained model at `runs/detect/train-2/weights/best.pt` is required at application startup.
- SQLite database and generated uploads/results are runtime files and are excluded from Git.
- Render's local filesystem may be ephemeral. History and generated media can be lost after restarts/redeploys unless persistent storage or an external database/object store is configured.
- Live camera access requires HTTPS in the deployed browser.
