"use client";

import { useState } from "react";

const collectDataCode = `import cv2
import mediapipe as mp
import csv
from pathlib import Path

from gesture_classifier import extract_features


# =====================================================
# 1. FILE LOCATIONS
# =====================================================

BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "hand_landmarker.task"
DATA_DIR = BASE_DIR / "data"

DATA_DIR.mkdir(exist_ok=True)

CSV_PATH = DATA_DIR / "gestures.csv"


# =====================================================
# 2. GESTURE LABELS
# =====================================================

GESTURES = {
    ord('1'): "OPEN_PALM",
    ord('2'): "CLOSED_FIST",
    ord('3'): "THUMBS_UP",
    ord('4'): "PEACE",
    ord('5'): "ROCK",
    ord('6'): "THUMBS_DOWN",
    ord('7'): "THE_BIRD"
}


# =====================================================
# 3. MEDIAPIPE INITIALIZATION
# =====================================================

BaseOptions = mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

options = HandLandmarkerOptions(
    base_options=BaseOptions(
        model_asset_path=str(MODEL_PATH)
    ),
    running_mode=VisionRunningMode.VIDEO,
    num_hands=2
)

landmarker = HandLandmarker.create_from_options(options)


# =====================================================
# 4. OPEN WEBCAM
# =====================================================

cap = cv2.VideoCapture(1)

if not cap.isOpened():
    raise RuntimeError("Could not open webcam")


# =====================================================
# 5. INITIALIZE CSV
# =====================================================

if not CSV_PATH.exists():
    with open(CSV_PATH, "w", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(
            [f"feature_{i}" for i in range(63)] + ["label"]
        )


print("DATA COLLECTION STARTED")


# =====================================================
# 6. DATA COLLECTION
# =====================================================

timestamp = 0
samples_collected = 0

try:
    while True:

        ret, frame = cap.read()

        if not ret:
            break

        frame = cv2.flip(frame, 1)

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB,
            data=rgb
        )

        timestamp += 33

        results = landmarker.detect_for_video(
            mp_image, timestamp
        )

        key = cv2.waitKey(1) & 0xFF

        # =============================================
        # 7. DRAW HAND LANDMARKS
        # =============================================

        if results.hand_landmarks:

            for hand in results.hand_landmarks:

                for landmark in hand:

                    x = int(landmark.x * frame.shape[1])
                    y = int(landmark.y * frame.shape[0])

                    cv2.circle(
                        frame,
                        (x, y),
                        4,
                        (0, 255, 0),
                        -1
                    )

        # =============================================
        # 8. COLLECT SAMPLES
        # =============================================

        if key in GESTURES and results.hand_landmarks:

            hand = results.hand_landmarks[0]

            features = extract_features(hand)

            label = GESTURES[key]

            with open(CSV_PATH, "a", newline="") as file:

                writer = csv.writer(file)

                writer.writerow(
                    features.tolist() + [label]
                )

            samples_collected += 1

            print(
                f"Collected {label}: "
                f"{samples_collected} total samples"
            )

        # =============================================
        # 9. DISPLAY INSTRUCTIONS
        # =============================================

        instructions = [
            "GESTURE COLLECTION",
            "",
            "1 - OPEN PALM",
            "2 - CLOSED FIST",
            "3 - THUMBS UP",
            "4 - PEACE",
            "5 - ROCK",
            "6 - THUMBS DOWN",
            "7 - THE BIRD"
            "",
            "Q - QUIT"
        ]

        y_position = 35

        for instruction in instructions:

            cv2.putText(
                frame,
                instruction,
                (20, y_position),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                (0, 255, 0),
                2
            )

            y_position += 30

        # Sample counter
        cv2.putText(
            frame,
            f"Samples collected: {samples_collected}",
            (20, frame.shape[0] - 25),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 255),
            2
        )

        cv2.imshow("Gesture Data Collection", frame)

        if key == ord('q'):
            break

finally:
    cap.release()
    landmarker.close()
    cv2.destroyAllWindows()
`;

const trainModelCode = `import pandas as pd
import torch
import torch.nn as nn
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

BASE_DIR = Path(__file__).parent
DATA_PATH = BASE_DIR / "data" / "gestures.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)

# Load the collected gesture data
data = pd.read_csv(DATA_PATH)

X = data.drop(columns=["label"]).values
y = data["label"].values

# Convert gesture names into numerical labels
encoder = LabelEncoder()
y = encoder.fit_transform(y)

X = torch.tensor(X, dtype=torch.float32)
y = torch.tensor(y, dtype=torch.long)

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Define the neural network
class GestureModel(nn.Module):
    def __init__(self, num_classes):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(63, 128),
            nn.ReLU(),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Linear(64, num_classes)
        )

    def forward(self, x):
        return self.network(x)


model = GestureModel(num_classes=len(encoder.classes_))

# Configure training
loss_function = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)

# Train the model
epochs = 100

for epoch in range(epochs):
    model.train()

    predictions = model(X_train)
    loss = loss_function(predictions, y_train)

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    if (epoch + 1) % 10 == 0:
        print(f"Epoch {epoch + 1}/{epochs}, Loss: {loss.item():.4f}")

# Evaluate the model
model.eval()

with torch.no_grad():
    predictions = model(X_test)
    predicted_classes = torch.argmax(predictions, dim=1)
    accuracy = (predicted_classes == y_test).float().mean()

print(f"\\nTest accuracy: {accuracy.item() * 100:.2f}%")

# Save the trained model and its gesture labels
torch.save({
    "model_state_dict": model.state_dict(),
    "classes": encoder.classes_.tolist()
}, MODEL_DIR / "gesture_model.pth")

print("Model saved successfully!")
print("Recognized gestures:", encoder.classes_)
`;

const computerVisionCode = `import cv2
import mediapipe as mp
import time
import torch
import torch.nn as nn
from pathlib import Path
from gesture_classifier import extract_features, detect_heart


# =====================================================
# 1. DEFINE NEURAL NETWORK
# =====================================================

class GestureModel(nn.Module):
    def __init__(self, num_classes):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(63, 128),
            nn.ReLU(),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Linear(64, num_classes)
        )

    def forward(self, x):
        return self.network(x)


# =====================================================
# 2. LOAD TRAINED MODEL
# =====================================================

BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "models" / "gesture_model.pth"

checkpoint = torch.load(
    MODEL_PATH,
    map_location="cpu",
    weights_only=True
)

classes = checkpoint["classes"]

model = GestureModel(num_classes=len(classes))
model.load_state_dict(checkpoint["model_state_dict"])
model.eval()

print("Neural network loaded!")
print("Recognized gestures:", classes)


# =====================================================
# 3. INITIALIZE MEDIAPIPE
# =====================================================

BaseOptions = mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

options = HandLandmarkerOptions(
    base_options=BaseOptions(
        model_asset_path=str(BASE_DIR / "hand_landmarker.task")
    ),
    running_mode=VisionRunningMode.VIDEO,
    num_hands=2,
    min_hand_detection_confidence=0.7,
    min_tracking_confidence=0.7
)


# =====================================================
# 4. INITIALIZE WEBCAM
# =====================================================

cap = cv2.VideoCapture(1)


# =====================================================
# 5. HAND CONNECTIONS
# =====================================================

connections = [
    # Thumb
    (0, 1), (1, 2), (2, 3), (3, 4),

    # Index finger
    (0, 5), (5, 6), (6, 7), (7, 8),

    # Middle finger
    (9, 10), (10, 11), (11, 12),

    # Ring finger
    (13, 14), (14, 15), (15, 16),

    # Pinky
    (0, 17), (17, 18), (18, 19), (19, 20),

    # Palm
    (5, 9), (9, 13), (13, 17)
]


# =====================================================
# 6. RUN HAND TRACKING
# =====================================================

with HandLandmarker.create_from_options(options) as landmarker:

    while cap.isOpened():

        success, frame = cap.read()

        if not success:
            break

        # Mirror webcam image
        frame = cv2.flip(frame, 1)

        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(
            frame, cv2.COLOR_BGR2RGB
        )

        # Create MediaPipe image
        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB,
            data=rgb_frame
        )

        # Timestamp
        timestamp_ms = int(time.monotonic() * 1000)

        # Detect hands
        results = landmarker.detect_for_video(
            mp_image, timestamp_ms
        )

        h, w, _ = frame.shape

        # Track which corners have received a label
        left_text = None
        right_text = None

        # Store both hands for heart detection
        left_hand = None
        right_hand = None

        # =============================================
        # 7. PROCESS DETECTED HANDS
        # =============================================

        if results.hand_landmarks:

            for i, hand in enumerate(results.hand_landmarks):

                # Identify handedness
                hand_label = (
                    results.handedness[i][0].category_name
                )

                # Correct for mirrored webcam image
                hand_label = (
                    "Right" if hand_label == "Left" else "Left"
                )

                # Save hand landmarks
                if hand_label == "Left":
                    left_hand = hand
                else:
                    right_hand = hand

                # =====================================
                # 8. RECOGNIZE SINGLE-HAND GESTURE
                # =====================================

                features = extract_features(hand)

                input_tensor = torch.tensor(
                    features,
                    dtype=torch.float32
                ).unsqueeze(0)

                with torch.no_grad():

                    output = model(input_tensor)

                    probabilities = torch.softmax(
                        output, dim=1
                    )

                    predicted_index = torch.argmax(
                        probabilities, dim=1
                    ).item()

                gesture = classes[predicted_index]

                confidence = probabilities[0][
                    predicted_index
                ].item()

                # =====================================
                # 9. PREPARE CORNER DISPLAY TEXT
                # =====================================

                display_text = (
                    f"{hand_label}: {gesture} "
                    f"({confidence * 100:.1f}%)"
                )

                if hand_label == "Left":
                    left_text = display_text
                else:
                    right_text = display_text

                # =====================================
                # 10. DRAW LANDMARKS
                # =====================================

                for lm in hand:

                    x = int(lm.x * w)
                    y = int(lm.y * h)

                    cv2.circle(
                        frame,
                        (x, y),
                        5,
                        (0, 255, 0),
                        -1
                    )

                # =====================================
                # 11. DRAW HAND CONNECTIONS
                # =====================================

                for start, end in connections:

                    x1 = int(hand[start].x * w)
                    y1 = int(hand[start].y * h)

                    x2 = int(hand[end].x * w)
                    y2 = int(hand[end].y * h)

                    cv2.line(
                        frame,
                        (x1, y1),
                        (x2, y2),
                        (255, 0, 255),
                        2
                    )

        # =============================================
        # 12. DETECT TWO-HANDED HEART
        # =============================================

        heart_detected = False

        if left_hand is not None and right_hand is not None:

            heart_detected = detect_heart(
                left_hand,
                right_hand
            )

        # =============================================
        # 13. DISPLAY HEART OR INDIVIDUAL GESTURES
        # =============================================

        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.5
        thickness = 2
        color = (255, 0, 0)

        if heart_detected:

            cv2.putText(
                frame,
                "HEART <3",
                (w // 2 - 90, 50),
                font,
                1.2,
                (0, 0, 255),
                3
            )

        else:

            if left_text is not None:

                cv2.putText(
                    frame,
                    left_text,
                    (30, 50),
                    font,
                    font_scale,
                    color,
                    thickness
                )

            if right_text is not None:

                text_size = cv2.getTextSize(
                    right_text,
                    font,
                    font_scale,
                    thickness
                )[0]

                right_x = w - text_size[0] - 30

                cv2.putText(
                    frame,
                    right_text,
                    (right_x, 50),
                    font,
                    font_scale,
                    color,
                    thickness
                )

        # Display webcam
        cv2.imshow("Hand Tracking", frame)

        if cv2.waitKey(1) & 0xFF == ord('q'):
            break


# =====================================================
# 14. CLEANUP
# =====================================================

cap.release()
cv2.destroyAllWindows()
`;

function CodeBlock({ filename, code }: { filename: string; code: string }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="mt-8 flex justify-center">
      <div className="project-card w-full max-w-4xl overflow-hidden rounded-xl">
        {/* Code Header */}
        <div className="border-b border-[var(--accent)]/15 bg-[var(--surface)] px-4 py-3 sm:px-7">
          <span className="mono-label text-sm text-[var(--accent-secondary)]">
            {filename}
          </span>
        </div>

        {/* Code */}
        <div
          className={`relative overflow-hidden transition-all duration-500 ${
            isExpanded ? "max-h-[10000px]" : "max-h-[250px]"
          }`}
        >
          <pre className="overflow-x-auto p-3 sm:p-7">
            <code className="font-mono text-[10px] leading-[1.35] text-[#E4E1F5] sm:text-[13px]">
              {code}
            </code>
          </pre>

          {/* Fade effect */}
          {!isExpanded && (
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[var(--surface)] to-transparent" />
          )}
        </div>

        {/* Expand Button */}
        <div className="border-t border-[var(--accent)]/15 bg-[var(--surface)] p-3 text-center">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="rounded-lg px-5 py-2 text-sm font-medium text-[var(--accent-secondary)] transition hover:bg-[var(--accent)]/10 hover:text-white"
          >
            {isExpanded ? "Hide Code ↑" : "View Full Code ↓"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectHandGesture() {
  return (
    <main id="top" className="min-h-screen">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8 md:px-10">
        <div className="flex items-center">
          <span className="mono-label text-xs font-medium text-muted sm:text-sm">
            PROJECT
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            className="project-button inline-block rounded-lg border border-[var(--accent)]/50 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:text-white"
          >
            Home
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-6 sm:px-10 md:px-10">

        <p className="animate-in mono-label text-xs text-[var(--accent-secondary)]">
          / PROJECT
        </p>

        <h1 className="animate-in delay-1 gradient-text mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Computer Vision Hand Gesture Recognition
        </h1>

        {/* Project Demo */}
        <div className="mt-8 flex justify-center">
          <video
            src="/gestureDemo.mov"
            autoPlay
            muted
            loop
            playsInline
            controls
            className="glow-border w-full max-w-4xl rounded-xl object-contain"
          />
        </div>

        <p className="mt-6 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Purpose</span>
          : To develop a real-time hand gesture recognition system using
          computer vision and machine learning. The program tracks hand
          movements through a webcam, extracts hand landmark coordinates,
          and classifies different gestures using a custom-trained model.
        </p>

        <p className="mt-6 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Understanding the task</span>
          : I wanted to create a system capable of identifying different
          hand gestures without relying on predefined gesture recognition
          functionality. Instead, I developed a workflow that would allow
          me to collect my own gesture data, train a classification model,
          and use it to recognize gestures through a live camera feed.
          This involved several different stages:
        </p>

        <ol className="mt-6 space-y-4 text-base leading-7 text-muted sm:text-xl">
          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">Stage 1 - </span>
            <span>
              Hand tracking using MediaPipe to detect and identify 21
              individual hand landmarks.
            </span>
          </li>

          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">Stage 2 - </span>
            <span>
              Feature extraction by converting the detected hand landmarks
              into numerical coordinates that could be used as model inputs.
            </span>
          </li>

          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">Stage 3 - </span>
            <span>
              Dataset collection by recording different hand gestures and
              assigning labels to each sample.
            </span>
          </li>

          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">Stage 4 - </span>
            <span>
              Training a machine learning classifier using the collected
              gesture dataset.
            </span>
          </li>

          <li className="flex gap-2">
            <span className="shrink-0 text-[var(--accent)]">Stage 5 - </span>
            <span>
              Integrating the trained model into a live camera application
              to identify gestures in real time.
            </span>
          </li>
        </ol>

        <p className="mt-6 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Tools and Equipment</span>
          : I used Python as the primary programming language, alongside
          OpenCV for camera input and image processing, and MediaPipe for
          hand landmark detection. Additional libraries were used for
          numerical processing, dataset management, and machine learning.
          All development and testing was performed using a webcam and
          custom-collected gesture samples.
        </p>

        {/* Hand Tracking */}
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
          <img
            src="/hand-landmarks.svg"
            alt="MediaPipe hand landmark tracking"
            className="glow-border mx-auto w-full max-w-[300px] object-contain md:mx-0"
          />

          <p className="flex-1 text-base leading-7 text-muted sm:text-xl">
            <span className="text-[var(--accent-secondary)] underline">Hand Tracking</span>
            : I started by implementing hand tracking using MediaPipe.
            Rather than processing the entire image to identify a gesture,
            MediaPipe detects 21 individual landmarks across the hand,
            including the fingertips, joints, and wrist.

            <br />
            <br />

            Each landmark provides an X, Y, and Z coordinate, giving me
            a total of 63 numerical values to represent a detected hand.
            These coordinates form the foundation of the classification
            system, allowing the program to represent hand positions as
            structured numerical data rather than raw images.
          </p>
        </div>

        {/* Feature Extraction and Dataset */}
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
          <p className="flex-1 text-base leading-7 text-muted sm:text-xl">
            <span className="text-[var(--accent-secondary)] underline">Feature Extraction and Dataset Collection</span>
            : Once I had the hand tracking working, the next challenge
            was collecting data that could be used to train a classifier.
            I developed a Python-based data collection system that
            extracts the 63 landmark coordinates and associates them
            with a corresponding gesture label.

            <br />
            <br />

            Using keyboard inputs, I could assign labels to different
            gestures and record multiple samples into a CSV file.
            Each row contained the extracted landmark features alongside
            its corresponding label. This allowed me to build a custom
            dataset containing examples of the gestures I wanted the
            program to recognize.
          </p>
        </div>

        <p className="mt-6 text-base leading-7 text-muted sm:text-xl">
          One important consideration was ensuring that the dataset
          contained enough samples to represent each gesture consistently.
          I could also inspect and modify the CSV file directly, allowing
          me to remove incorrectly labelled samples and improve the quality
          of the training data.
        </p>

        {/* Data Collection Code */}
        <CodeBlock filename="collect_data.py" code={collectDataCode} />

        {/* Model Training */}
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">

          <p className="flex-1 text-base leading-7 text-muted sm:text-xl">
            <span className="text-[var(--accent-secondary)] underline">Model Training</span>
            : After collecting the gesture samples, I used the resulting
            dataset to train a machine learning classifier. Each sample
            consisted of the 63 extracted landmark coordinates, with its
            assigned gesture label serving as the expected classification.

            <br />
            <br />

            Separating the feature extraction process from the
            classification model also made the project easier to maintain.
            This allowed me to collect additional samples, update the
            dataset, and retrain the classifier without having to
            completely rebuild the hand tracking application.
          </p>
        </div>

        {/* Model Training Code */}
        <CodeBlock filename="train_model.py" code={trainModelCode} />

        {/* Real-Time Recognition */}
        <p className="mt-8 text-base leading-7 text-muted sm:text-xl">
          <span className="text-[var(--accent-secondary)] underline">Real-Time Gesture Recognition</span>
          : The final step was integrating the trained classifier with
          the live camera feed. With the webcam running, MediaPipe
          continuously detects the hand and extracts its landmark
          coordinates. These features are then passed into the trained
          classifier, which predicts the corresponding gesture.

          <br />
          <br />

          I displayed the predicted gesture directly on the camera
          interface, allowing me to see the classification results as
          I changed hand positions. This brought together the separate
          components of the project into a single application capable
          of tracking and identifying gestures in real time.
        </p>

        {/* Real-Time Recognition Code */}
        <CodeBlock filename="computerVision.py" code={computerVisionCode} />

        {/* Final Demo */}
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center">
          <video
            src="/gestureDemo.mov"
            autoPlay
            muted
            loop
            playsInline
            className="glow-border mx-auto w-full max-w-[450px] object-contain md:mx-0"
          />

          <p className="flex-1 text-base leading-7 text-muted sm:text-xl">
            <span className="text-[var(--accent-secondary)] underline">Final Implementation</span>
            : The completed application combines live hand tracking,
            landmark feature extraction, and machine learning-based
            classification. I was able to collect my own training data,
            correct incorrectly labelled samples, and test the resulting
            classifier through the webcam.

            <br />
            <br />

            Developing the project gave me practical experience working
            with computer vision pipelines, numerical feature extraction,
            dataset preparation, and machine learning. It also demonstrated
            how individual software components can be integrated into a
            functional real-time system.
          </p>
        </div>

        {/* Return to Top */}
        <div className="mt-16 flex justify-center pb-12">
          <a
            href="#top"
            className="project-button rounded-lg border border-[var(--accent)]/50 px-6 py-3 font-medium text-[var(--accent)] hover:text-white"
          >
            Return to Top ↑
          </a>
        </div>

      </div>
    </main>
  );
}