import os
import datetime
from functools import wraps

from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import bcrypt
import jwt

# ===== Config =====
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/AlankarBeddingHouse")
SECRET_KEY = os.getenv("SECRET_KEY", "CHANGE_ME_SECRET_KEY")

client = MongoClient(MONGO_URI)
db = client["AlankarBeddingHouse"]  # Ensure correct DB name

users_col = db["users"]
products_col = db["products"]
orders_col = db["orders"]

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})


# ===== Helpers =====
def hash_password(password: str) -> bytes:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())


def check_password(password: str, hashed: bytes) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), hashed)
    except Exception:
        return False


def create_token(user_doc):
    payload = {
        "user_id": str(user_doc["_id"]),
        "phone": user_doc["phone"],
        "role": user_doc.get("role", "user"),
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=2),
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    return token.decode("utf-8") if isinstance(token, bytes) else token


# ===== Middleware =====
def token_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        token = None
        if auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return jsonify({"message": "Token missing"}), 401
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            user = users_col.find_one({"_id": ObjectId(data["user_id"])})
            if not user:
                raise ValueError("User not found")
        except Exception as e:
            return jsonify({"message": "Token invalid", "error": str(e)}), 401
        return f(user, *args, **kwargs)
    return wrapper


def admin_required(f):
    @wraps(f)
    def wrapper(current_user, *args, **kwargs):
        if current_user.get("role") != "admin":
            return jsonify({"message": "Admin access required"}), 403
        return f(current_user, *args, **kwargs)
    return wrapper


# ===== Convert Product =====
def product_to_dict(doc):
    return {
        "id": str(doc["_id"]),
        "name": doc.get("name"),
        "price": doc.get("price"),
        "category": doc.get("category"),
        "description": doc.get("description"),
        "firmness": doc.get("firmness"),
        "size": doc.get("size"),
        "thickness": doc.get("thickness"),
        "tag": doc.get("tag"),
        "rating": doc.get("rating"),
        "image": doc.get("image"),
    }


# ===== Authentication =====
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(force=True)
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""

    if not phone or not password:
        return jsonify({"message": "Phone & password required"}), 400

    if users_col.find_one({"phone": phone}):
        return jsonify({"message": "Phone already registered"}), 400

    user_doc = {
        "phone": phone,
        "password_hash": hash_password(password),
        "role": "user",
        "created_at": datetime.datetime.utcnow(),
    }
    users_col.insert_one(user_doc)
    token = create_token(user_doc)
    return jsonify({"message": "Registered", "token": token}), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(force=True)
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""

    user = users_col.find_one({"phone": phone})
    if not user or not check_password(password, user["password_hash"]):
        return jsonify({"message": "Invalid phone or password"}), 401

    token = create_token(user)
    return jsonify({"message": "Login successful", "token": token, "role": user["role"]})


# ===== Debug Routes =====

@app.route("/api/_debug/reset_admin", methods=["POST"])
def reset_admin():
    users_col.delete_many({})
    admin_doc = {
        "phone": "7483816005",
        "password_hash": hash_password("admin123"),
        "role": "admin",
        "created_at": datetime.datetime.utcnow(),
    }
    users_col.insert_one(admin_doc)
    return jsonify({"message": "Admin reset", "phone": "7483816005", "password": "admin123"})


@app.route("/api/_debug/users", methods=["GET"])
def debug_users():
    users = list(users_col.find({}))
    for u in users:
        u["_id"] = str(u["_id"])
        if isinstance(u.get("password_hash"), bytes):
            u["password_hash"] = u["password_hash"].decode("utf-8", errors="ignore")
    return jsonify(users)


# ===== Products =====
@app.route("/api/products", methods=["GET"])
def list_products():
    docs = products_col.find({})
    return jsonify([product_to_dict(d) for d in docs])


@app.route("/api/admin/products", methods=["POST"])
@token_required
@admin_required
def create_product(current_user):
    data = request.get_json(force=True)
    res = products_col.insert_one(data)
    data["_id"] = res.inserted_id
    return jsonify(product_to_dict(data)), 201


# ===== Health Check =====
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


# ===== Run App =====
if __name__ == "__main__":
    app.run(port=5000, debug=True)
