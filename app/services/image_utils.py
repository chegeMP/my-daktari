import io

from PIL import Image, ImageOps

MAX_EDGE = 512
JPEG_QUALITY = 72
SKIP_REENCODE_BELOW_BYTES = 280_000


def prepare_image_for_vision(image_bytes: bytes, content_type: str) -> tuple[bytes, str]:
    """Resize and compress so Groq vision responds much faster."""
    ct = (content_type or "").lower()
    if ct == "image/jpg":
        ct = "image/jpeg"

    try:
        img = Image.open(io.BytesIO(image_bytes))
        img = ImageOps.exif_transpose(img)
    except Exception:
        return image_bytes, content_type

    w, h = img.size
    if (
        ct == "image/jpeg"
        and len(image_bytes) <= SKIP_REENCODE_BELOW_BYTES
        and max(w, h) <= MAX_EDGE
    ):
        return image_bytes, "image/jpeg"

    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")

    img.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.BILINEAR)

    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=JPEG_QUALITY, optimize=False)
    return buf.getvalue(), "image/jpeg"
