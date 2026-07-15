import pytest


@pytest.fixture()
def seeded(client, auth):
    H = auth["headers"]
    sid = client.post("/api/subjects", json={"name": "OS"}, headers=H).json()["id"]
    client.post(
        "/api/topics",
        json={"name": "Paging", "subject_id": sid, "study_date": "2026-07-15", "difficulty": "hard"},
        headers=H,
    )
    client.post(
        "/api/topics",
        json={"name": "Scheduling", "study_date": "2026-07-10", "difficulty": "easy"},
        headers=H,
    )
    return H, sid


def test_list_and_search(client, seeded):
    H, _ = seeded
    all_topics = client.get("/api/topics", headers=H).json()
    assert len(all_topics) == 2

    found = client.get("/api/topics?q=pag", headers=H).json()
    assert [t["name"] for t in found] == ["Paging"]


def test_filter_by_subject_and_difficulty(client, seeded):
    H, sid = seeded
    by_subject = client.get(f"/api/topics?subject_id={sid}", headers=H).json()
    assert [t["name"] for t in by_subject] == ["Paging"]

    hard = client.get("/api/topics?difficulty=hard", headers=H).json()
    assert [t["name"] for t in hard] == ["Paging"]


def test_get_update_delete_topic(client, seeded):
    H, _ = seeded
    tid = client.get("/api/topics", headers=H).json()[0]["id"]

    detail = client.get(f"/api/topics/{tid}", headers=H)
    assert detail.status_code == 200
    assert "revisions" in detail.json()

    client.patch(f"/api/topics/{tid}", json={"is_pinned": True}, headers=H)
    assert client.get(f"/api/topics/{tid}", headers=H).json()["is_pinned"] is True

    assert client.delete(f"/api/topics/{tid}", headers=H).status_code == 204
    assert client.get(f"/api/topics/{tid}", headers=H).status_code == 404


def test_pinned_topics_sort_first(client, seeded):
    H, _ = seeded
    topics = client.get("/api/topics", headers=H).json()
    # pin the older one
    older = next(t for t in topics if t["name"] == "Scheduling")
    client.patch(f"/api/topics/{older['id']}", json={"is_pinned": True}, headers=H)
    ordered = client.get("/api/topics", headers=H).json()
    assert ordered[0]["name"] == "Scheduling"
