import os
import cv2
import base64
import numpy as np
import logging

# Configure basic logging for the ML module
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger('FaceUtils')

# --- ENVIRONMENT HARDENING ---
# 1. Disable GPU execution to prevent CUDA/VRAM allocation errors on startup
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"
# 2. Suppress excessive TensorFlow OneDNN/C++ warnings
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

# Global state to track if the model loaded successfully
MODEL_READY = False
DEEPFACE_ERROR = None

try:
    logger.info("Initializing TensorFlow and DeepFace...")
    from deepface import DeepFace
    
    # --- MODEL PRE-CACHING ---
    # Force DeepFace to load the Facenet model into memory immediately upon startup.
    # This prevents the first user request from hanging or failing due to lazy loading.
    # We use a dummy 1x1 image just to trigger the initialization cascade inside DeepFace.
    dummy_img = np.zeros((100, 100, 3), dtype=np.uint8)
    logger.info("Triggering initial model weights load into memory. This may take a moment...")
    _ = DeepFace.represent(
        img_path=dummy_img,
        model_name="Facenet",
        detector_backend="opencv",
        enforce_detection=False
    )
    
    MODEL_READY = True
    logger.info("DeepFace Facenet model loaded and ready for inference.")
except Exception as e:
    MODEL_READY = False
    DEEPFACE_ERROR = str(e)
    logger.error(f"CRITICAL: Failed to initialize face recognition model: {DEEPFACE_ERROR}")
    logger.error("Face scanning features will be disabled until this service is restarted correctly.")

def is_model_ready():
    """Returns True if the ML model is successfully loaded in memory."""
    return MODEL_READY, DEEPFACE_ERROR

def get_embedding(img):
    if not MODEL_READY:
        return None, f"Face service is currently down (Init Error: {DEEPFACE_ERROR})"

    try:
        # Handle Base64 string
        if isinstance(img, str):
            if img.startswith("data:image"):
                img = img.split(",")[1]
            
            # Decode base64 string to numpy array
            logger.debug(f"Processing base64 string length: {len(img)}")
            img_bytes = base64.b64decode(img)
            nparr = np.frombuffer(img_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if img is None:
                logger.error("cv2.imdecode returned None. Invalid image data provided.")
                return None, "Failed to decode image"

        if img is None:
            return None, "Failed to decode image"

        # Use Facenet model (reliable) with opencv detector (fast)
        result = DeepFace.represent(
            img_path=img,
            model_name="Facenet",
            detector_backend="opencv", 
            enforce_detection=True 
        )
        
        if not result:
             return None, "No face detected in the provided image."
             
        if len(result) > 1:
             return None, "Multiple faces detected. Please ensure only ONE face is in the frame."
             
        return result[0]["embedding"], None
    except Exception as e:
        logger.error(f"Error during face embedding generation: {str(e)}")
        return None, f"Embedding generation failed: {str(e)}"


def verify_embeddings(stored, live, threshold=0.30):
    stored = np.array(stored)
    live = np.array(live)
    
    # Cosine Distance = 1 - Cosine Similarity
    # Robust for face recognition (ignores lighting magnitude differences)
    dot = np.dot(stored, live)
    norm_stored = np.linalg.norm(stored)
    norm_live = np.linalg.norm(live)
    cosine_similarity = dot / (norm_stored * norm_live)
    distance = 1 - cosine_similarity
    
    print(f"DEBUG: Face Verification - Distance: {distance:.4f}, Threshold: {threshold}")
    
    # Threshold for Facenet + Cosine:
    # - Typical range: 0.30-0.40 for good security
    # - Lower = more strict (reduces false positives but may reject valid users)
    # - Higher = more lenient (may accept different faces)
    # We use 0.35 as a balanced threshold for webcam quality while maintaining security
    return bool(distance < threshold)
