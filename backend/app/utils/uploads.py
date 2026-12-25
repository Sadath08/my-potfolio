import os
import uuid
from pathlib import Path
from werkzeug.utils import secure_filename
from PIL import Image, UnidentifiedImageError
from flask import current_app


ALLOWED_EXTENSIONS = {
    'images': {'png', 'jpg', 'jpeg', 'webp', 'gif'},
    'diagrams': {'png', 'jpg', 'jpeg', 'webp', 'pdf'},
    'profiles': {'png', 'jpg', 'jpeg', 'webp'},
    'certificates': {'png', 'jpg', 'jpeg', 'webp', 'pdf'},
    'documents': {'pdf', 'doc', 'docx', 'pptx'},
    'resumes': {'pdf'},
}

IMAGE_EXTS = {'png', 'jpg', 'jpeg', 'webp', 'gif'}


def get_ext(filename: str) -> str:
    if '.' not in filename:
        return ''
    return filename.rsplit('.', 1)[1].lower()


def _validate_image_file(file_stream) -> bool:
    pos = file_stream.tell()
    try:
        with Image.open(file_stream) as img:
            img.verify()
        file_stream.seek(pos)
        return True
    except (UnidentifiedImageError, OSError, ValueError):
        file_stream.seek(pos)
        return False


def _validate_pdf_header(file_stream) -> bool:
    pos = file_stream.tell()
    header = file_stream.read(5)
    file_stream.seek(pos)
    return header == b'%PDF-'


def save_uploaded_file(file_storage, folder: str) -> tuple[dict | None, str | None]:
    """Validate and save an uploaded file into backend/uploads/<folder>/.

    Returns (metadata_dict, error_message).
    """
    if folder not in ALLOWED_EXTENSIONS:
        return None, 'Invalid upload category.'
    if not file_storage or not file_storage.filename:
        return None, 'No file selected.'

    original_name = secure_filename(file_storage.filename) or 'file'
    ext = get_ext(original_name)
    if ext not in ALLOWED_EXTENSIONS[folder]:
        allowed = ', '.join(sorted(ALLOWED_EXTENSIONS[folder]))
        return None, f'File type not allowed. Allowed types: {allowed}.'

    # Content-level magic byte verification for images & PDFs
    if ext in IMAGE_EXTS:
        if not _validate_image_file(file_storage.stream):
            return None, 'Uploaded file is not a valid image.'
    elif ext == 'pdf':
        if not _validate_pdf_header(file_storage.stream):
            return None, 'Uploaded file is not a valid PDF document.'

    stored_name = f'{uuid.uuid4().hex}.{ext}'
    target_dir = Path(current_app.config['UPLOAD_FOLDER']) / folder
    target_dir.mkdir(parents=True, exist_ok=True)
    target_path = target_dir / stored_name

    file_storage.save(str(target_path))
    file_size = os.path.getsize(target_path)

    file_type = 'image' if ext in IMAGE_EXTS else ('pdf' if ext == 'pdf' else 'document')
    public_url = None if folder == 'resumes' else f'/api/uploads/{folder}/{stored_name}'

    return {
        'original_filename': original_name,
        'stored_filename': stored_name,
        'folder': folder,
        'file_size': file_size,
        'file_type': file_type,
        'url': public_url,
    }, None


def remove_uploaded_file(folder: str, stored_filename: str) -> None:
    if folder not in ALLOWED_EXTENSIONS or not stored_filename:
        return
    if '/' in stored_filename or '\\' in stored_filename or '..' in stored_filename:
        return
    target = Path(current_app.config['UPLOAD_FOLDER']) / folder / stored_filename
    if target.is_file():
        try:
            target.unlink()
        except OSError:
            pass
