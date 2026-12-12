from flask import Flask, render_template, request, jsonify, url_for
from ultralytics import YOLO
from pathlib import Path
from werkzeug.utils import secure_filename
import uuid
import cv2
import numpy as np
from flask import Response
from database import init_db, save_detection, get_stats, get_recent_detections, start_live_session, end_live_session, get_live_session_history, cleanup_old_data


app = Flask(__name__)
init_db()

@app.before_request
def automatic_database_cleanup():
    cleanup_old_data()

# ==============================
# PROJECT CONFIGURATION
# ==============================

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATH = BASE_DIR / "runs" / "detect" / "train-2" / "weights" / "best.pt"

UPLOAD_FOLDER = BASE_DIR / "static" / "uploads"
RESULT_FOLDER = BASE_DIR / "static" / "results"

UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
RESULT_FOLDER.mkdir(parents=True, exist_ok=True)


# ==============================
# LOAD YOLO MODEL
# ==============================

model = YOLO(str(MODEL_PATH))
live_track_ids = set()


# ==============================
# HOME PAGE
# ==============================

@app.route('/')
def home():
    return render_template('index.html')


# ==============================
# IMAGE DETECTION
# ==============================

@app.route('/detect-image', methods=['POST'])
def detect_image():

    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({"error": "Please select an image"}), 400

    job_id = uuid.uuid4().hex

    filename = secure_filename(file.filename)

    input_path = UPLOAD_FOLDER / f"{job_id}_{filename}"

    file.save(input_path)

    try:

        results = model.predict(
            source=str(input_path),
            conf=0.25,
            save=False
        )

        result = results[0]

        count = len(result.boxes)
        save_detection(
            "Image",
            count,
            filename
        )

        output_folder = RESULT_FOLDER / job_id
        output_folder.mkdir(parents=True, exist_ok=True)

        output_path = output_folder / "result.jpg"

        result.save(filename=str(output_path))

        image_url = url_for(
            'static',
            filename=f'results/{job_id}/result.jpg'
        )

        return jsonify({
            "success": True,
            "count": count,
            "image_url": image_url
        })

    except Exception as e:

        return jsonify({"error": str(e)}), 500

    finally:

        if input_path.exists():
            input_path.unlink()


# ==============================
# VIDEO DETECTION
# ==============================

@app.route('/detect-video', methods=['POST'])
def detect_video():

    if 'video' not in request.files:
        return jsonify({"error": "No video uploaded"}), 400

    file = request.files['video']

    if file.filename == '':
        return jsonify({"error": "Please select a video"}), 400

    job_id = uuid.uuid4().hex

    filename = secure_filename(file.filename)

    input_path = UPLOAD_FOLDER / f"{job_id}_{filename}"

    file.save(input_path)

    cap = None
    writer = None

    try:

        # Open uploaded video
        cap = cv2.VideoCapture(str(input_path))

        if not cap.isOpened():
            return jsonify({"error": "Cannot open video"}), 400

        # Get video properties
        fps = cap.get(cv2.CAP_PROP_FPS)

        if not fps or fps <= 0:
            fps = 25

        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

        if width <= 0 or height <= 0:
            return jsonify({"error": "Invalid video dimensions"}), 400

        # Create output folder
        output_folder = RESULT_FOLDER / job_id
        output_folder.mkdir(parents=True, exist_ok=True)

        output_path = output_folder / "result.mp4"

        # Initialize video writer
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')

        writer = cv2.VideoWriter(
            str(output_path),
            fourcc,
            fps,
            (width, height)
        )

        if not writer.isOpened():
            return jsonify({"error": "Cannot create output video"}), 500

        total_detections = 0
        total_frames = 0

        # Process video frame by frame
        while True:

            ret, frame = cap.read()

            if not ret:
                break

            results = model.predict(
                source=frame,
                conf=0.25,
                verbose=False
            )

            result = results[0]

            # Count detections in current frame
            total_detections += len(result.boxes)

            # Draw bounding boxes
            annotated_frame = result.plot()

            # Write processed frame
            writer.write(annotated_frame)

            total_frames += 1

        # Release resources
        writer.release()
        writer = None

        cap.release()
        cap = None

        if total_frames == 0:
            return jsonify({"error": "No frames found in video"}), 400

        save_detection(
            "Video",
            total_detections,
            filename
        )

        # Result video URL
        video_url = url_for(
            'static',
            filename=f'results/{job_id}/result.mp4'
        )

        return jsonify({
            "success": True,
            "detections": total_detections,
            "frames": total_frames,
            "video_url": video_url
        })

    except Exception as e:

        return jsonify({"error": str(e)}), 500

    finally:

        if cap is not None:
            cap.release()

        if writer is not None:
            writer.release()

        if input_path.exists():
            input_path.unlink()


# ==============================
# RUN FLASK APPLICATION
# ==============================

@app.route('/detect-live', methods=['POST'])
def detect_live():

    global live_track_ids

    if 'frame' not in request.files:
        return jsonify({"error": "No frame received"}), 400

    file = request.files['frame']

    try:
        image_bytes = np.frombuffer(file.read(), np.uint8)
        frame = cv2.imdecode(image_bytes, cv2.IMREAD_COLOR)

        if frame is None:
            return jsonify({"error": "Invalid frame"}), 400

        results = model.track(
            source=frame,
            conf=0.25,
            persist=True,
            tracker="bytetrack.yaml",
            verbose=False
        )

        result = results[0]

        new_count = 0

        if result.boxes is not None and result.boxes.id is not None:

            track_ids = result.boxes.id.int().cpu().tolist()

            for track_id in track_ids:

                if track_id not in live_track_ids:
                    live_track_ids.add(track_id)
                    new_count += 1

        annotated_frame = result.plot()

        success, buffer = cv2.imencode('.jpg', annotated_frame)

        if not success:
            return jsonify({"error": "Frame encoding failed"}), 500

        return jsonify({
            "image": buffer.tobytes().hex(),
            "count": len(result.boxes),
            "new_count": new_count,
            "unique_count": len(live_track_ids)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# START LIVE SESSION

@app.route('/start-live-session', methods=['POST'])
def start_session():

    global live_track_ids

    # Reset tracking IDs for new session
    live_track_ids.clear()

    # Reset YOLO tracker state
    if model.predictor is not None:
        if hasattr(model.predictor, "trackers"):
            for tracker in model.predictor.trackers:
                tracker.reset()

    session_id = start_live_session()

    return jsonify({
        "success": True,
        "session_id": session_id
    })


# STOP LIVE SESSION

@app.route('/stop-live-session', methods=['POST'])
def stop_session():

    data = request.get_json()

    session_id = data.get("session_id")
    pothole_count = data.get("pothole_count", 0)

    if not session_id:
        return jsonify({"error": "Session ID missing"}), 400

    end_live_session(session_id, pothole_count)

    return jsonify({
        "success": True,
        "message": "Live session saved successfully"
    })
@app.route('/live-session-history', methods=['GET'])
def live_session_history():
    records = get_live_session_history()

    return jsonify(records)

# DASHBOARD STATISTICS
@app.route('/dashboard-stats')
def dashboard_stats():

    stats = get_stats()

    return jsonify(stats)


# DETECTION HISTORY
@app.route('/detection-history')
def detection_history():

    history = get_recent_detections()

    return jsonify(history)

if __name__ == '__main__':

    app.run(
        debug=True,
        use_reloader=False
    )
