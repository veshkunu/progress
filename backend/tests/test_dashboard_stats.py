from datetime import date


def _today_topic(client, headers):
    """Create a topic whose first revision falls today (study_date = today - 1)."""
    from datetime import timedelta

    study = (date.today() - timedelta(days=1)).isoformat()
    return client.post(
        "/api/topics",
        json={"name": "Today", "study_date": study, "difficulty": "easy"},
        headers=headers,
    ).json()


def test_dashboard_shape_and_today(client, auth):
    H = auth["headers"]
    topic = _today_topic(client, H)
    d = client.get("/api/dashboard", headers=H).json()

    assert d["greeting"] in ("Good morning", "Good afternoon", "Good evening")
    assert d["stats"]["topics_studied"] == 1
    assert d["stats"]["pending_today"] == 1
    assert len(d["today"]) == 1
    assert d["today"][0]["topic_name"] == "Today"


def test_dashboard_completion_and_recent(client, auth):
    H = auth["headers"]
    topic = _today_topic(client, H)
    rid = topic["revisions"][0]["id"]
    client.post(f"/api/revisions/{rid}/complete", headers=H)

    d = client.get("/api/dashboard", headers=H).json()
    assert d["stats"]["completion_rate"] == 100.0
    assert d["stats"]["revisions_completed"] == 1
    assert d["recent_activity"][0]["status"] == "completed"


def test_statistics_success_rate(client, auth):
    H = auth["headers"]
    topic = _today_topic(client, H)
    rid = topic["revisions"][0]["id"]
    client.post(f"/api/revisions/{rid}/complete", headers=H)

    s = client.get("/api/statistics", headers=H).json()
    assert s["summary"]["revisions_completed"] == 1
    assert s["success"]["completed"] == 1
    assert len(s["monthly"]) == 6
    assert len(s["weekly_study"]) == 7
