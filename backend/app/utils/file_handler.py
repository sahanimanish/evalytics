import os
import uuid
from fastapi import UploadFile
import pandas as pd

UPLOAD_DIR = "uploads"

async def save_upload_file(upload_file: UploadFile) -> str:
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
    
    ext = os.path.splitext(upload_file.filename)[1]
    filename = f"{uuid.uuid4()}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as f:
        f.write(await upload_file.read())
        
    return file_path

async def get_file_info(file_path: str) -> tuple[int, list[str]]:
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".csv":
        df = pd.read_csv(file_path)
    elif ext in [".xlsx", ".xls"]:
        df = pd.read_excel(file_path)
    elif ext == ".json":
        df = pd.read_json(file_path, lines=True)
    else:
        raise ValueError(f"Unsupported file type: {ext}")
        
    return len(df), df.columns.tolist()