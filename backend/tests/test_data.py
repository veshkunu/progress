def test_export_then_import_roundtrip(client, auth):
    H = auth["headers"]
    sid = client.post("/api/subjects", json={"name": "Net"}, headers=H).json()["id"]
    client.post(
        "/api/topics",
        json={"name": "TCP", "subject_id": sid, "study_date": "2026-07-15", "difficulty": "medium"},
        headers=H,
    )

    export = client.get("/api/data/export", headers=H)
    assert export.status_code == 200
    assert "attachment" in export.headers["content-disposition"]
    csv_text = export.text
    assert "TCP" in csv_text

    # import into a second account
    other = client.post(
        "/api/auth/register", json={"email": "imp@b.com", "password": "password123"}
    ).json()
    oh = {"Authorization": f"Bearer {other['access_token']}"}
    res = client.post(
        "/api/data/import", files={"file": ("t.csv", csv_text, "text/csv")}, headers=oh
    )
    assert res.status_code == 200
    assert res.json()["created"] == 1

    topics = client.get("/api/topics", headers=oh).json()
    assert topics[0]["name"] == "TCP"
    # subject was recreated by name
    assert topics[0]["subject"]["name"] == "Net"


def test_import_rejects_non_csv(client, auth):
    r = client.post(
        "/api/data/import",
        files={"file": ("t.txt", "x", "text/plain")},
        headers=auth["headers"],
    )
    assert r.status_code == 400


def test_update_profile_and_delete_account(client, auth):
    H = auth["headers"]
    upd = client.patch("/api/users/me", json={"full_name": "Renamed", "theme": "dark"}, headers=H)
    assert upd.json()["full_name"] == "Renamed"
    assert upd.json()["theme"] == "dark"

    assert client.delete("/api/users/me", headers=H).status_code == 204
    assert client.get("/api/auth/me", headers=H).status_code == 401
