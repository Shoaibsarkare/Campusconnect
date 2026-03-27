import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from face_utils import get_embedding, verify_embeddings, is_model_ready

# Configure basic logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger('FlaskApp')

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.before_request
def log_request_info():
    logger.info(f"Received {request.method} request to {request.path}")

# Legacy endpoints (kept for backward compatibility)
@app.route("/face/embedding", methods=["POST"])
def create_embedding():
    ready, err = is_model_ready()
    if not ready:
        return jsonify({"error": f"Service temporarily unavailable: {err}"}), 503

    img = request.json.get("image")
    embedding, error = get_embedding(img)
    if error:
        return jsonify({"error": error}), 400

    return jsonify({"embedding": embedding})


@app.route("/face/verify", methods=["POST"])
def verify_face():
    ready, err = is_model_ready()
    if not ready:
        return jsonify({"error": f"Service temporarily unavailable: {err}"}), 503

    stored = request.json.get("storedEmbedding")
    live = request.json.get("liveEmbedding")

    if not stored or not live:
        return jsonify({"error": "Missing embeddings"}), 400

    match = verify_embeddings(stored, live)
    return jsonify({"match": match})


# REGISTRATION endpoint
@app.route("/register-face", methods=["POST"])
def register_face():
    """
    Register a face by generating its embedding.
    Expected: { "userId": "student_id", "image": "base64_image" }
    Returns: { "embedding": [...], "userId": "student_id" }
    """
    ready, err = is_model_ready()
    if not ready:
        return jsonify({"error": f"Face scanning is offline. Please contact admin. ({err})"}), 503

    try:
        user_id = request.json.get("userId")
        image = request.json.get("image")

        if not user_id or not image:
            return jsonify({"error": "Missing userId or image"}), 400

        embedding, error = get_embedding(image)
        if error:
            return jsonify({"error": error}), 400

        logger.info(f"Successfully generated embedding for user: {user_id}")
        return jsonify({
            "success": True,
            "userId": user_id,
            "embedding": embedding,
            "message": f"Face registered successfully for {user_id}"
        })

    except Exception as e:
        logger.error(f"Error in /register-face for user {user_id}: {str(e)}")
        return jsonify({"error": "Internal server error during registration", "details": str(e)}), 500


# VERIFICATION endpoint
@app.route("/verify-face", methods=["POST"])
def verify_face_with_stored():
    """
    Verify a live face against a stored embedding.
    Expected: { "storedEmbedding": [...], "liveImage": "base64_image" }
    Returns: { "matched": true/false, "confidence": float }
    """
    ready, err = is_model_ready()
    if not ready:
        return jsonify({"error": f"Face scanning is offline. Please contact admin. ({err})"}), 503

    try:
        stored_embedding = request.json.get("storedEmbedding")
        live_image = request.json.get("liveImage")

        if not stored_embedding or not live_image:
            return jsonify({"error": "Missing storedEmbedding or liveImage"}), 400

        # Generate embedding from live image
        live_embedding, error = get_embedding(live_image)
        if error:
            return jsonify({"error": error}), 400

        # Verify embeddings
        matched = verify_embeddings(stored_embedding, live_embedding)
        
        logger.info(f"Face verification attempt: {'SUCCESS' if matched else 'FAILED'}")
        return jsonify({
            "success": True,
            "matched": matched,
            "message": "Face verified successfully" if matched else "Face verification failed"
        })

    except Exception as e:
        logger.error(f"Error in /verify-face: {str(e)}")
        return jsonify({"error": "Internal server error during verification", "details": str(e)}), 500


# HEALTH CHECK endpoints
@app.route("/health", methods=["GET"])
def health_check():
    """Basic health check to ensure the Flask API is responding."""
    return jsonify({"status": "healthy", "service": "Face Recognition API"})

@app.route("/face-status", methods=["GET"])
def face_status():
    """Detailed health check to verify if the ML models actually loaded."""
    ready, error = is_model_ready()
    return jsonify({
        "status": "ready" if ready else "degraded",
        "model_loaded": ready,
        "error": error
    }), 200 if ready else 503


if __name__ == "__main__":
    logger.info("Starting FaceService...")
    ready, errorMsg = is_model_ready()
    if ready:
        logger.info("✅ ML Environment is HEALTHY and READY.")
    else:
        logger.warning(f"⚠️ ML Environment is DEGRADED. Face scanning will fail: {errorMsg}")

    # Start the server using Waitress for production readiness on Windows
    # Avoids threading and WSGI issues associated with running standard Flask server
    from waitress import serve
    logger.info("Server listening on http://0.0.0.0:8000")
    serve(app, host="0.0.0.0", port=8000, threads=4)
