"""
SQLite-backed persistent job history for MaxarFootprintsExtraction (v4.0 Dual Source).
"""

from __future__ import annotations

import json
import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = BASE_DIR / "outputs"
DB_PATH = OUTPUTS_DIR / "history.db"

_db_lock = threading.Lock()


def _connect() -> sqlite3.Connection:
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create/migrate the jobs table and recover interrupted jobs."""
    with _db_lock:
        with _connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS jobs (
                    job_id TEXT PRIMARY KEY,
                    created_at TEXT NOT NULL,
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
            # Safe schema migration for existing v2/v3 databases
            cols = {
                row["name"]
                for row in conn.execute("PRAGMA table_info(jobs)").fetchall()
            }
            if "data_source" not in cols:
                conn.execute(
                    "ALTER TABLE jobs ADD COLUMN data_source TEXT NOT NULL DEFAULT 'maxar'"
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
        "created_at": row["created_at"],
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
    """Insert or update a job record in SQLite."""
    now_iso = job.get("created_at") or datetime.now(timezone.utc).isoformat()
    job["created_at"] = now_iso

    with _db_lock:
        with _connect() as conn:
            conn.execute(
                """
                INSERT INTO jobs (
                    job_id, created_at, label, country, has_aoi, aoi_geojson,
                    data_source, clip_mode, output_format, target_crs, resolved_crs,
                    add_metrics, clean_geometries, filters_json,
                    status, progress, step, message, logs_json, result_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(job_id) DO UPDATE SET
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
                    now_iso,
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


def get_job(job_id: str) -> dict[str, Any] | None:
    """Retrieve a single job by ID."""
    with _db_lock:
        with _connect() as conn:
            row = conn.execute(
                "SELECT * FROM jobs WHERE job_id = ?", (job_id,)
            ).fetchone()
            return _row_to_dict(row) if row else None


def list_jobs(limit: int = 50) -> list[dict[str, Any]]:
    """Return recent jobs ordered newest first (without heavy aoi_geojson/logs payloads)."""
    with _db_lock:
        with _connect() as conn:
            rows = conn.execute(
                "SELECT * FROM jobs ORDER BY created_at DESC LIMIT ?", (limit,)
            ).fetchall()
            items = []
            for r in rows:
                d = _row_to_dict(r)
                d.pop("aoi_geojson", None)
                d["logs"] = d["logs"][-3:]
                items.append(d)
            return items


def delete_job_record(job_id: str) -> bool:
    """Remove a job record from SQLite."""
    with _db_lock:
        with _connect() as conn:
            cur = conn.execute("DELETE FROM jobs WHERE job_id = ?", (job_id,))
            conn.commit()
            return cur.rowcount > 0
