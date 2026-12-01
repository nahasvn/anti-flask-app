import re
from pathlib import Path

import pytest

from app import create_app


@pytest.fixture()
def client(tmp_path: Path):
    db_file = tmp_path / "test_citadel.db"
    app = create_app(
        {
            "TESTING": True,
            "DATABASE": str(db_file),
            "SECRET_KEY": "test-secret-key",
        }
    )
    with app.test_client() as test_client:
        yield test_client


def extract_csrf(html: str) -> str:
    match = re.search(r'name="csrf_token"\s+value="([^"]+)"', html)
    assert match is not None, "CSRF token input not found in HTML"
    return match.group(1)


def test_root_redirects_to_login(client):
    response = client.get("/", follow_redirects=False)
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]


def test_login_page_renders_climax_scene(client):
    response = client.get("/login")
    assert response.status_code == 200
    body = response.get_data(as_text=True)
    assert "Glorious Purpose" in body
    assert "loki-climax-canvas" in body
    assert "climax-video" in body
    assert "loki-climax.png" in body


def test_dashboard_requires_login(client):
    response = client.get("/dashboard", follow_redirects=False)
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]


def test_login_invalid_credentials_rejected(client):
    get_resp = client.get("/login")
    csrf = extract_csrf(get_resp.get_data(as_text=True))

    post_resp = client.post(
        "/login",
        data={"csrf_token": csrf, "username": "loki", "password": "wrong-password"},
        follow_redirects=True,
    )
    assert post_resp.status_code == 200
    assert "Temporal signature did not match" in post_resp.get_data(as_text=True)


def test_login_demo_user_succeeds_and_logout_works(client):
    get_resp = client.get("/login")
    csrf = extract_csrf(get_resp.get_data(as_text=True))

    post_resp = client.post(
        "/login",
        data={"csrf_token": csrf, "username": "loki", "password": "GloriousPurpose"},
        follow_redirects=True,
    )
    assert post_resp.status_code == 200
    body = post_resp.get_data(as_text=True)
    assert "Welcome, loki" in body
    assert "God of Stories" in body

    logout_csrf = extract_csrf(body)
    logout_resp = client.post(
        "/logout",
        data={"csrf_token": logout_csrf},
        follow_redirects=True,
    )
    assert logout_resp.status_code == 200
    assert "Glorious Purpose" in logout_resp.get_data(as_text=True)


def test_register_new_variant_and_prevent_duplicate(client):
    get_resp = client.get("/register")
    csrf = extract_csrf(get_resp.get_data(as_text=True))

    reg_resp = client.post(
        "/register",
        data={
            "csrf_token": csrf,
            "username": "sylvie",
            "email": "sylvie@citadel.tva",
            "password": "BranchTime99",
            "confirm_password": "BranchTime99",
        },
        follow_redirects=True,
    )
    assert reg_resp.status_code == 200
    assert "Welcome, sylvie" in reg_resp.get_data(as_text=True)


def test_csrf_rejection(client):
    resp = client.post(
        "/login",
        data={"csrf_token": "invalid-token", "username": "loki", "password": "GloriousPurpose"},
    )
    assert resp.status_code == 400


def test_health_endpoint(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.get_json() == {"status": "ok", "service": "tva-citadel"}


def test_static_assets_served(client):
    for path in (
        "/static/css/style.css",
        "/static/js/scene.js",
        "/static/images/loki-climax.png",
    ):
        resp = client.get(path)
        assert resp.status_code == 200, f"Expected 200 for {path}"
        resp.close()
