import logging
import json
from pathlib import Path
from fastapi import FastAPI, Request, UploadFile, File, HTTPException
from pydantic import BaseModel
from datetime import datetime
from typing import Optional

UPLOAD_DIR = Path(__file__).parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("uvicorn")

app = FastAPI()

logs: list[dict] = []


class LogEntry(BaseModel):
    level: str
    message: str
    source: Optional[str] = None


@app.get("/")
def root():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.post("/logs")
def check_logs(entry: LogEntry):
    record = {
        "timestamp": datetime.utcnow().isoformat(),
        "level": entry.level,
        "message": entry.message,
        "source": entry.source,
    }
    logs.append(record)
    return {"received": True, "log": record, "total_logs": len(logs)}


@app.api_route("/inspect", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def inspect(request: Request):
    body_bytes = await request.body()
    try:
        body = await request.json()
    except Exception:
        body = body_bytes.decode("utf-8") or None

    record = {
        "timestamp": datetime.utcnow().isoformat(),
        "method": request.method,
        "url": str(request.url),
        "path": request.url.path,
        "query_params": dict(request.query_params),
        "path_params": dict(request.path_params),
        "headers": dict(request.headers),
        "client": {"host": request.client.host, "port": request.client.port},
        "body": body,
    }
    logs.append(record)
    logger.info("INSPECT\n%s", json.dumps(record, indent=2, ensure_ascii=False))
    return record


@app.post("/upload")
async def upload_zip(files: list[UploadFile] = File(...)):
    saved = []
    ALLOWED = (".zip", ".tar.gz", ".tgz", ".tar")
    for file in files:
        if not any(file.filename.endswith(ext) for ext in ALLOWED):
            raise HTTPException(status_code=400, detail=f"{file.filename} não é um arquivo suportado ({', '.join(ALLOWED)})")
        dest = UPLOAD_DIR / file.filename
        dest.write_bytes(await file.read())
        saved.append({"filename": file.filename, "path": str(dest)})
    return {"saved": saved, "total": len(saved)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
