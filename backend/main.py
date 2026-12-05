"""
FastAPI backend for MaxarFootprintsExtraction web application.
"""

from __future__ import annotations

import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.extractor import list_available_countries, run_extraction_pipeline

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUTS_DIR = BASE_DIR / "outputs"
FRONTEND_DIR = BASE_DIR / "frontend"

OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Maxar Footprints Extraction", version="2.0.0")
executor = ThreadPoolExecutor(max_workers=2)

# In-memory job store
jobs: dict[str, dict[str, object]] = {}


class ExtractRequest(BaseModel):
    country: str = Field(..., min_length=1)
    output_format: Literal["geojson", "gpkg", "shp"] = "gpkg"
    max_tiles: int | None = Field(default=None, ge=1)


def _run_job(job_id: str, req: ExtractRequest) -> None:
    job = jobs[job_id]
    job["status"] = "running"

    def on_progress(percent: int, step: str, message: str) -> None:
        job["progress"] = percent
        job["step"] = step
        job["message"] = message
        logs: list[str] = job["logs"]  # type: ignore[assignment]
        logs.append(f"[{percent}%] {message}")

    try:
        result = run_extraction_pipeline(
            country=req.country,
            output_dir=OUTPUTS_DIR / job_id,
            output_format=req.output_format,
            max_tiles=req.max_tiles,
            progress_callback=on_progress,
        )
        job["status"] = "completed"
        job["progress"] = 100
        job["result"] = result
    except Exception as exc:
        job["status"] = "failed"
        job["message"] = str(exc)
        logs: list[str] = job["logs"]  # type: ignore[assignment]
        logs.append(f"[ERROR] {exc}")


@app.get("/api/countries")
def api_countries():
    try:
        return {"countries": list_available_countries()}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch countries: {exc}")


@app.post("/api/extract")
def api_extract(req: ExtractRequest):
    job_id = str(uuid.uuid4())[:8]
    jobs[job_id] = {
        "job_id": job_id,
        "country": req.country,
        "output_format": req.output_format,
        "max_tiles": req.max_tiles,
        "status": "queued",
        "progress": 0,
        "step": "queued",
        "message": "Job queued...",
        "logs": ["Job queued..."],
        "result": None,
    }
    executor.submit(_run_job, job_id, req)
    return {"job_id": job_id}


@app.get("/api/jobs/{job_id}")
def api_job_status(job_id: str):
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@app.get("/api/jobs/{job_id}/preview")
def api_job_preview(job_id: str):
    job = jobs.get(job_id)
    if not job or job.get("status") != "completed":
        raise HTTPException(status_code=404, detail="Preview not available")
    preview_file = Path(job["result"]["preview_file"])  # type: ignore[index]
    if not preview_file.exists():
        raise HTTPException(status_code=404, detail="Preview file missing")
    return FileResponse(preview_file, media_type="application/geo+json")


@app.get("/api/jobs/{job_id}/download")
def api_job_download(job_id: str):
    job = jobs.get(job_id)
    if not job or job.get("status") != "completed":
        raise HTTPException(status_code=404, detail="Download not available")
    output_file = Path(job["result"]["output_file"])  # type: ignore[index]
    if not output_file.exists():
        raise HTTPException(status_code=404, detail="Output file missing")
    return FileResponse(output_file, filename=output_file.name)


app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
