"""
SQLite-backed ephemeral session store for MaxarFootprintsExtraction (v4.1 Privacy-First).

Each anonymous browser gets its own isolated HttpOnly session_id cookie.
No accounts, emails, or passwords are used, and inactive sessions auto-expire after TTL.
"""

from __future__ import annotations

import json
import sqlite3
import threading
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = BASE_DIR / "outputs"
DB_PATH = OUTPUTS_DIR / "history.db"

SESSION_TTL_SECONDS = 2 * 60 * 60  # 2 hours

_db_lock = threading.Lock()


def _connect() -> sqlite3.Connection:
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db() -> None:
    """Create/migrate the jobs table with session_id isolation and recover interrupted jobs."""
    with _db_lock:
        with _connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS jobs (
                    job_id TEXT PRIMARY KEY,
                    session_id TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    last_accessed_at TEXT NOT NULL DEFAULT '',
                    label TEXT NOT NULL,
                    country TEXT,
                    has_aoi INTEGER NOT NULL DEFAULT 0,
                    aoi_geojson TEXT,
                    data_source TEXT NOT NULL DEFAULT 'maxar',
                    clip_mode TEXT NOT NULL DEFAULT 'clip',
                    output_format TEXT NOT NULL DEFAULT 'gpkg',
                    target_crs TEXT NOT NULL DEFAULT 'EPSG:4326',
                    resolved_crs TEXT,
                    add_metrics INTEGER NOT NULL DEFAULT 1,
                    clean_geometries INTEGER NOT NULL DEFAULT 1,
                    filters_json TEXT,
                    status TEXT NOT NULL,
                    progress INTEGER NOT NULL DEFAULT 0,
                    step TEXT NOT NULL DEFAULT 'queued',
                    message TEXT,
                    logs_json TEXT,
                    result_json TEXT
                )
                """
            )

            cols = {
                row["name"]
                for row in conn.execute("PRAGMA table_info(jobs)").fetchall()
            }
            if "data_source" not in cols:
                conn.execute(
                    "ALTER TABLE jobs ADD COLUMN data_source TEXT NOT NULL DEFAULT 'maxar'"
                )
            if "session_id" not in cols:
                conn.execute(
                    "ALTER TABLE jobs ADD COLUMN session_id TEXT NOT NULL DEFAULT ''"
                )
            if "last_accessed_at" not in cols:
                conn.execute(
                    "ALTER TABLE jobs ADD COLUMN last_accessed_at TEXT NOT NULL DEFAULT ''"
                )
                conn.execute(
                    "UPDATE jobs SET last_accessed_at = created_at WHERE last_accessed_at = ''"
                )

            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_jobs_session ON jobs(session_id, created_at DESC)"
            )

            # Mark jobs interrupted by a previous server shutdown as cancelled
            conn.execute(
                """
                UPDATE jobs
                SET status = 'cancelled',
                    step = 'cancelled',
                    message = 'Interrupted by server restart.'
                WHERE status IN ('queued', 'running', 'cancelling')
                """
            )
            conn.commit()


def _row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    keys = row.keys()
    return {
        "job_id": row["job_id"],
        "session_id": row["session_id"] if "session_id" in keys else "",
        "created_at": row["created_at"],
        "last_accessed_at": row["last_accessed_at"] if "last_accessed_at" in keys else row["created_at"],
        "label": row["label"],
        "country": row["country"],
        "has_aoi": bool(row["has_aoi"]),
        "aoi_geojson": json.loads(row["aoi_geojson"]) if row["aoi_geojson"] else None,
        "data_source": row["data_source"] if "data_source" in keys else "maxar",
        "clip_mode": row["clip_mode"],
        "output_format": row["output_format"],
        "target_crs": row["target_crs"],
        "resolved_crs": row["resolved_crs"],
        "add_metrics": bool(row["add_metrics"]),
        "clean_geometries": bool(row["clean_geometries"]),
        "filters": json.loads(row["filters_json"]) if row["filters_json"] else {},
        "status": row["status"],
        "progress": row["progress"],
        "step": row["step"],
        "message": row["message"] or "",
        "logs": json.loads(row["logs_json"]) if row["logs_json"] else [],
        "result": json.loads(row["result_json"]) if row["result_json"] else None,
    }


def save_job(job: dict[str, Any]) -> None:
    """Insert or update a session-scoped job record in SQLite."""
    now_iso = _utc_now_iso()
    if not job.get("created_at"):
        job["created_at"] = now_iso
    job["last_accessed_at"] = now_iso

    with _db_lock:
        with _connect() as conn:
            conn.execute(
                """
                INSERT INTO jobs (
                    job_id, session_id, created_at, last_accessed_at, label, country,
                    has_aoi, aoi_geojson, data_source, clip_mode, output_format,
                    target_crs, resolved_crs, add_metrics, clean_geometries,
                    filters_json, status, progress, step, message, logs_json, result_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(job_id) DO UPDATE SET
                    last_accessed_at = excluded.last_accessed_at,
                    label = excluded.label,
                    data_source = excluded.data_source,
                    output_format = excluded.output_format,
                    target_crs = excluded.target_crs,
                    resolved_crs = excluded.resolved_crs,
                    add_metrics = excluded.add_metrics,
                    clean_geometries = excluded.clean_geometries,
                    filters_json = excluded.filters_json,
                    status = excluded.status,
                    progress = excluded.progress,
                    step = excluded.step,
                    message = excluded.message,
                    logs_json = excluded.logs_json,
                    result_json = excluded.result_json
                """,
                (
                    job["job_id"],
                    job.get("session_id", ""),
                    job["created_at"],
                    job["last_accessed_at"],
                    job.get("label") or job.get("country") or "AOI",
                    job.get("country"),
                    1 if job.get("has_aoi") else 0,
                    json.dumps(job["aoi_geojson"]) if job.get("aoi_geojson") else None,
                    job.get("data_source", "maxar"),
                    job.get("clip_mode", "clip"),
                    job.get("output_format", "gpkg"),
                    job.get("target_crs", "EPSG:4326"),
                    job.get("resolved_crs"),
                    1 if job.get("add_metrics", True) else 0,
                    1 if job.get("clean_geometries", True) else 0,
                    json.dumps(job.get("filters") or {}),
                    job.get("status", "queued"),
                    int(job.get("progress", 0)),
                    job.get("step", "queued"),
                    job.get("message", ""),
                    json.dumps(job.get("logs") or []),
                    json.dumps(job["result"]) if job.get("result") is not None else None,
                ),
            )
            conn.commit()


def get_job(job_id: str, session_id: str | None = None) -> dict[str, Any] | None:
    """Retrieve a single job by ID, strictly enforcing session_id ownership when supplied."""
    with _db_lock:
        with _connect() as conn:
            if session_id is not None:
                row = conn.execute(
                    "SELECT * FROM jobs WHERE job_id = ? AND session_id = ?",
                    (job_id, session_id),
                ).fetchone()
            else:
                row = conn.execute(
                    "SELECT * FROM jobs WHERE job_id = ?", (job_id,)
                ).fetchone()
            if not row:
                return None
            # Touch last_accessed_at on access
            conn.execute(
                "UPDATE jobs SET last_accessed_at = ? WHERE job_id = ?",
                (_utc_now_iso(), job_id),
            )
            conn.commit()
            return _row_to_dict(row)


def list_jobs(session_id: str, limit: int = 50) -> list[dict[str, Any]]:
    """Return recent jobs belonging strictly to the given anonymous session_id."""
    with _db_lock:
        with _connect() as conn:
            rows = conn.execute(
                "SELECT * FROM jobs WHERE session_id = ? ORDER BY created_at DESC LIMIT ?",
                (session_id, limit),
            ).fetchall()
            items = []
            for r in rows:
                d = _row_to_dict(r)
                d.pop("aoi_geojson", None)
                d.pop("session_id", None)
                d["logs"] = d["logs"][-3:]
                items.append(d)
            return items


def delete_job_record(job_id: str, session_id: str | None = None) -> bool:
    """Remove a single job record from SQLite (optionally verifying session_id)."""
    with _db_lock:
        with _connect() as conn:
            if session_id is not None:
                cur = conn.execute(
                    "DELETE FROM jobs WHERE job_id = ? AND session_id = ?",
                    (job_id, session_id),
                )
            else:
                cur = conn.execute("DELETE FROM jobs WHERE job_id = ?", (job_id,))
            conn.commit()
            return cur.rowcount > 0


def delete_session_jobs(session_id: str) -> list[str]:
    """Delete all job records belonging to a session and return their job IDs."""
    with _db_lock:
        with _connect() as conn:
            rows = conn.execute(
                "SELECT job_id FROM jobs WHERE session_id = ?", (session_id,)
            ).fetchall()
            ids = [r["job_id"] for r in rows]
            conn.execute("DELETE FROM jobs WHERE session_id = ?", (session_id,))
            conn.commit()
            return ids


def pop_expired_jobs(ttl_seconds: int = SESSION_TTL_SECONDS) -> list[str]:
    """Delete all expired (or legacy unowned) job records older than ttl_seconds and return their IDs."""
    cutoff = (datetime.now(timezone.utc) - timedelta(seconds=ttl_seconds)).isoformat()
    with _db_lock:
        with _connect() as conn:
            rows = conn.execute(
                """
                SELECT job_id FROM jobs
                WHERE (
                    session_id = ''
                    OR (last_accessed_at != '' AND last_accessed_at < ?)
                    OR (last_accessed_at = '' AND created_at < ?)
                )
                AND status NOT IN ('queued', 'running')
                """,
                (cutoff, cutoff),
            ).fetchall()
            ids = [r["job_id"] for r in rows]
            if ids:
                placeholders = ",".join("?" for _ in ids)
                conn.execute(f"DELETE FROM jobs WHERE job_id IN ({placeholders})", ids)
                conn.commit()
            return ids
