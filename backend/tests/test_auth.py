def test_register_returns_token_and_user(client):
    r = client.post(
        "/api/auth/register",
        json={"email": "a@b.com", "password": "password123", "full_name": "Ann"},
    )
    assert r.status_code == 201
    body = r.json()
    assert body["access_token"]
    assert body["user"]["email"] == "a@b.com"


def test_register_duplicate_email_conflicts(client):
    payload = {"email": "dup@b.com", "password": "password123"}
    client.post("/api/auth/register", json=payload)
    r = client.post("/api/auth/register", json=payload)
    assert r.status_code == 409


def test_register_seeds_default_patterns(client, auth):
    r = client.get("/api/patterns", headers=auth["headers"])
    names = [p["name"] for p in r.json()]
    assert "1-4-7" in names
    assert any(p["is_default"] for p in r.json())


def test_login_success_and_failure(client):
    client.post("/api/auth/register", json={"email": "l@b.com", "password": "password123"})
    ok = client.post("/api/auth/login", json={"email": "l@b.com", "password": "password123"})
    assert ok.status_code == 200
    bad = client.post("/api/auth/login", json={"email": "l@b.com", "password": "wrong"})
    assert bad.status_code == 401


def test_me_requires_auth(client, auth):
    assert client.get("/api/auth/me").status_code == 401
    r = client.get("/api/auth/me", headers=auth["headers"])
    assert r.status_code == 200
    assert r.json()["email"] == "test@example.com"


def test_forgot_and_reset_password(client):
    client.post("/api/auth/register", json={"email": "r@b.com", "password": "password123"})
    msg = client.post("/api/auth/forgot-password", json={"email": "r@b.com"}).json()["message"]
    token = msg.split("reset_token=")[1]
    reset = client.post(
        "/api/auth/reset-password", json={"token": token, "new_password": "newpass1234"}
    )
    assert reset.status_code == 200
    assert client.post(
        "/api/auth/login", json={"email": "r@b.com", "password": "newpass1234"}
    ).status_code == 200
