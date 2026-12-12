from ultralytics import YOLO

# Load trained model
model = YOLO("runs/detect/train-2/weights/best.pt")

# Test image
results = model.predict(
    source="test.jpg",
    conf=0.25,
    save=True,
    show=True
)

print("Pothole Detection Completed!")