import os
import random
import shutil

# Images ki list bana rahe hai
images = os.listdir("dataset/images")

# Images ko randomly mix kar rahe h
random.shuffle(images)

#3 groups banana
train = images[:int(len(images) * 0.8)]
val = images[int(len(images) * 0.8):int(len(images) * 0.9)]
test = images[int(len(images) * 0.9):]

# Creating folders
os.makedirs("dataset/images/train", exist_ok=True)
os.makedirs("dataset/images/val", exist_ok=True)
os.makedirs("dataset/images/test", exist_ok=True)

os.makedirs("dataset/labels/train", exist_ok=True)
os.makedirs("dataset/labels/val", exist_ok=True)
os.makedirs("dataset/labels/test", exist_ok=True)

# Moving training images and labels
for img in train:
    name = os.path.splitext(img)[0]

    shutil.move("dataset/images/" + img,
                "dataset/images/train/" + img)

    shutil.move("dataset/labels/" + name + ".txt",
                "dataset/labels/train/" + name + ".txt")


# Moving validation image and labels
for img in val:
    name = os.path.splitext(img)[0]

    shutil.move("dataset/images/" + img,
                "dataset/images/val/" + img)

    shutil.move("dataset/labels/" + name + ".txt",
                "dataset/labels/val/" + name + ".txt")


# Moving testing images and labels
for img in test:
    name = os.path.splitext(img)[0]

    shutil.move("dataset/images/" + img,
                "dataset/images/test/" + img)

    shutil.move("dataset/labels/" + name + ".txt",
                "dataset/labels/test/" + name + ".txt")

print("Dataset splitting completed!")