import os
import uuid
import hashlib

from pathlib import Path
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.api.security_ext import current_account, require_roles

router = APIRouter(prefix="/api/v2/files", tags=["File Management"])

STORAGE = Path(os.getenv("CARELINK_STORAGE", "./uploads"))
STORAGE.mkdir(parents=True, exist_ok=True)

MAX_SIZE = 10 * 1024 * 1024
ALLOWED = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png"
}

@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    account=Depends(current_account)
):
    if file.content_type not in ALLOWED:
        raise HTTPException(415, "PDF, JPG, PNG 파일만 허용됩니다.")

    content = await file.read(MAX_SIZE + 1)

    if len(content) > MAX_SIZE:
        raise HTTPException(413, "파일 크기는 10MB 이하여야 합니다.")

    if not content:
        raise HTTPException(400, "빈 파일은 업로드할 수 없습니다.")

    # Verify basic file signatures
    valid = (
        (file.content_type == "application/pdf" and content.startswith(b"%PDF-"))
        or (file.content_type == "image/jpeg" and content.startswith(b"\xff\xd8\xff"))
        or (file.content_type == "image/png" and content.startswith(b"\x89PNG\r\n\x1a\n"))
    )

    if not valid:
        raise HTTPException(415, "파일 형식이 올바르지 않습니다.")

    file_id = uuid.uuid4().hex
    extension = ALLOWED[file.content_type]

    # Isolate files by center
    folder = STORAGE / str(account.center_id)
    folder.mkdir(parents=True, exist_ok=True)

    destination = folder / f"{file_id}{extension}"
    destination.write_bytes(content)

    return {
        "success": True,
        "file_id": file_id,
        "filename": file.filename,
        "size": len(content),
        "sha256": hashlib.sha256(content).hexdigest(),
        "storage_key": f"{account.center_id}/{file_id}{extension}"
    }


@router.get("/health")
def file_health(account=Depends(current_account)):
    return {"success": True, "storage": "local", "center_id": account.center_id}
