def test_subject_crud_and_topic_count(client, auth):
    H = auth["headers"]

    created = client.post(
        "/api/subjects", json={"name": "DBMS", "color": "#10B981"}, headers=H
    )
    assert created.status_code == 201
    sid = created.json()["id"]
    assert created.json()["topic_count"] == 0

    # add a topic to the subject
    client.post(
        "/api/topics",
        json={"name": "Norm", "subject_id": sid, "study_date": "2026-07-15", "difficulty": "easy"},
        headers=H,
    )
    listing = client.get("/api/subjects", headers=H).json()
    assert listing[0]["topic_count"] == 1

    # update
    upd = client.patch(f"/api/subjects/{sid}", json={"name": "Databases"}, headers=H)
    assert upd.json()["name"] == "Databases"

    # delete
    assert client.delete(f"/api/subjects/{sid}", headers=H).status_code == 204
    assert client.get("/api/subjects", headers=H).json() == []


def test_cannot_access_other_users_subject(client, auth):
    other = client.post(
        "/api/auth/register", json={"email": "other@b.com", "password": "password123"}
    ).json()
    oh = {"Authorization": f"Bearer {other['access_token']}"}
    sid = client.post("/api/subjects", json={"name": "Secret"}, headers=oh).json()["id"]

    r = client.patch(f"/api/subjects/{sid}", json={"name": "Hacked"}, headers=auth["headers"])
    assert r.status_code == 404
