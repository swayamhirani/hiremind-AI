"""File parser service — extract text from PDF and DOCX resumes."""
import io
from typing import Tuple

def parse_file(file_bytes: bytes, filename: str) -> Tuple[str, str]:
    """
    Parse uploaded resume file and return (text, error).
    Supports PDF (pdfplumber) and DOCX (python-docx).
    """
    ext = filename.lower().split(".")[-1]

    if ext == "pdf":
        return _parse_pdf(file_bytes)
    elif ext in ("docx", "doc"):
        return _parse_docx(file_bytes)
    else:
        return "", f"Unsupported file type: .{ext}. Please upload PDF or DOCX."

def _parse_pdf(file_bytes: bytes) -> Tuple[str, str]:
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            text = ""
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        if not text.strip():
            return "", "PDF appears to be image-based (scanned). Please upload a text-based PDF."
        return text.strip(), ""
    except Exception as e:
        return "", f"Failed to parse PDF: {str(e)}"

def _parse_docx(file_bytes: bytes) -> Tuple[str, str]:
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
        if not text.strip():
            return "", "DOCX file appears to be empty."
        return text.strip(), ""
    except Exception as e:
        return "", f"Failed to parse DOCX: {str(e)}"
