import hmac
import os
import secrets
import sqlite3
from functools import wraps
from pathlib import Path

from flask import (
    Flask,
    abort,
    flash,
    g,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = BASE_DIR / "instance"
DB_PATH = INSTANCE_DIR / "tva_citadel.db"

DEMO_USERNAME = "loki"
DEMO_PASSWORD = "GloriousPurpose"


def create_app(test_config: dict | None = None) -> Flask:
    """Create and configure the Flask application."""
    app = Flask(__name__, instance_path=str(INSTANCE_DIR))
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32),
        DATABASE=str(DB_PATH),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
    )
    if test_config:
        app.config.update(test_config)

    INSTANCE_DIR.mkdir(parents=True, exist_ok=True)
    init_db(app.config["DATABASE"])

    @app.teardown_appcontext
    def close_db(exception: BaseException | None = None) -> None:
        db = g.pop("db", None)
        if db is not None:
            db.close()

    @app.context_processor
    def inject_scene_assets() -> dict:
        """Expose available background video/image assets and CSRF token to templates."""
        video_dir = BASE_DIR / "static" / "videos"
        video_mp4 = video_dir / "loki-climax.mp4"
        video_webm = video_dir / "loki-climax.webm"
        image_path = BASE_DIR / "static" / "images" / "loki-climax.png"

        return {
            "has_mp4": video_mp4.is_file(),
            "has_webm": video_webm.is_file(),
            "has_bg_image": image_path.is_file(),
            "csrf_token": get_csrf_token(),
            "demo_username": DEMO_USERNAME,
            "demo_password": DEMO_PASSWORD,
        }

    def get_db() -> sqlite3.Connection:
        if "db" not in g:
            conn = sqlite3.connect(app.config["DATABASE"])
            conn.row_factory = sqlite3.Row
            g.db = conn
        return g.db

    def get_csrf_token() -> str:
        token = session.get("_csrf_token")
        if not token:
            token = secrets.token_urlsafe(32)
            session["_csrf_token"] = token
        return token

    def validate_csrf() -> None:
        expected = session.get("_csrf_token", "")
        submitted = request.form.get("csrf_token", "")
        if not expected or not submitted or not hmac.compare_digest(expected, submitted):
            abort(400, description="Invalid or missing CSRF token.")

    def login_required(view):
        @wraps(view)
        def wrapped_view(**kwargs):
            if session.get("user_id") is None:
                flash("Please sign in to enter the Temporal Citadel.", "info")
                return redirect(url_for("login", next=request.path))
            return view(**kwargs)

        return wrapped_view

    @app.route("/")
    def index():
        if session.get("user_id") is not None:
            return redirect(url_for("dashboard"))
        return redirect(url_for("login"))

    @app.route("/login", methods=("GET", "POST"))
    def login():
        if session.get("user_id") is not None:
            return redirect(url_for("dashboard"))

        error = None
        username_value = ""

        if request.method == "POST":
            validate_csrf()
            username_value = request.form.get("username", "").strip()
            password = request.form.get("password", "")
            remember = request.form.get("remember") == "on"

            if not username_value or not password:
                error = "Enter both your Variant ID and access key."
            else:
                db = get_db()
                user = db.execute(
                    "SELECT id, username, email, password_hash, role FROM users WHERE LOWER(username) = LOWER(?)",
                    (username_value,),
                ).fetchone()

                if user is None or not check_password_hash(user["password_hash"], password):
                    error = "Access denied. Temporal signature did not match."
                else:
                    session.clear()
                    session["user_id"] = user["id"]
                    session["username"] = user["username"]
                    session["role"] = user["role"]
                    session.permanent = remember
                    get_csrf_token()

                    next_url = request.args.get("next", "")
                    if next_url and next_url.startswith("/") and not next_url.startswith("//"):
                        return redirect(next_url)
                    return redirect(url_for("dashboard"))

        return render_template("login.html", error=error, username_value=username_value)

    @app.route("/register", methods=("GET", "POST"))
    def register():
        if session.get("user_id") is not None:
            return redirect(url_for("dashboard"))

        error = None
        username_value = ""
        email_value = ""

        if request.method == "POST":
            validate_csrf()
            username_value = request.form.get("username", "").strip()
            email_value = request.form.get("email", "").strip()
            password = request.form.get("password", "")
            confirm_password = request.form.get("confirm_password", "")

            if len(username_value) < 3:
                error = "Variant ID must be at least 3 characters."
            elif "@" not in email_value or "." not in email_value:
                error = "Enter a valid temporal communication email."
            elif len(password) < 6:
                error = "Access key must be at least 6 characters."
            elif password != confirm_password:
                error = "Access keys do not match."
            else:
                db = get_db()
                existing = db.execute(
                    "SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)",
                    (username_value, email_value),
                ).fetchone()
                if existing is not None:
                    error = "That Variant ID or email is already registered on the timeline."
                else:
                    cursor = db.execute(
                        "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
                        (
                            username_value,
                            email_value,
                            generate_password_hash(password),
                            "Timeline Watcher",
                        ),
                    )
                    db.commit()
                    session.clear()
                    session["user_id"] = cursor.lastrowid
                    session["username"] = username_value
                    session["role"] = "Timeline Watcher"
                    get_csrf_token()
                    flash("New variant anchored to the Sacred Timeline.", "success")
                    return redirect(url_for("dashboard"))

        return render_template(
            "register.html",
            error=error,
            username_value=username_value,
            email_value=email_value,
        )

    @app.route("/dashboard")
    @login_required
    def dashboard():
        db = get_db()
        user = db.execute(
            "SELECT id, username, email, role, created_at FROM users WHERE id = ?",
            (session["user_id"],),
        ).fetchone()
        if user is None:
            session.clear()
            return redirect(url_for("login"))

        branches = [
            {
                "id": "EARTH-616",
                "name": "Sacred Timeline Core",
                "status": "Stabilized",
                "energy": "99.4%",
                "tone": "emerald",
            },
            {
                "id": "BRANCH-L1130",
                "name": "End of Time Citadel",
                "status": "Ascendant",
                "energy": "100.0%",
                "tone": "gold",
            },
            {
                "id": "YGGDRASIL-09",
                "name": "World Tree Nexus",
                "status": "Weaving",
                "energy": "97.8%",
                "tone": "emerald",
            },
        ]
        return render_template("dashboard.html", user=user, branches=branches)

    @app.route("/logout", methods=("POST",))
    def logout():
        validate_csrf()
        session.clear()
        flash("You have stepped away from the Temporal Loom.", "info")
        return redirect(url_for("login"))

    @app.route("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "tva-citadel"})

    return app


def init_db(db_path: str) -> None:
    """Initialize SQLite tables and seed the default demo account if missing."""
    conn = sqlite3.connect(db_path)
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'Timeline Watcher',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        existing_demo = conn.execute(
            "SELECT id FROM users WHERE LOWER(username) = LOWER(?)",
            (DEMO_USERNAME,),
        ).fetchone()
        if existing_demo is None:
            conn.execute(
                "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
                (
                    DEMO_USERNAME,
                    "loki@citadel.tva",
                    generate_password_hash(DEMO_PASSWORD),
                    "God of Stories",
                ),
            )
        conn.commit()
    finally:
        conn.close()


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=True)
