from ultralytics import YOLO


def train_model():

    # Load YOLO model
    model = YOLO("yolo11n.pt")

    # Start training
    model.train(
        data="data.yaml",
        epochs=100,
        imgsz=640,
        batch=4,
        device=0,
        workers=0
    )


if __name__ == "__main__":
    train_model()