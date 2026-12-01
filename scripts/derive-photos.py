"""Create metadata-free portfolio images from the untracked assets-source folder."""

import json
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets-source"
OUTPUT = ROOT / "src" / "assets" / "photos" / "derived"


def crop(image, fractions, aspect=None):
    width, height = image.size
    x, y, w, h = fractions
    left, top = round(x * width), round(y * height)
    right, bottom = round((x + w) * width), round((y + h) * height)
    if aspect is not None:
        crop_width, crop_height = right - left, bottom - top
        new_width = min(crop_width, int(crop_height * aspect))
        new_height = min(crop_height, int(crop_width / aspect))
        left += (crop_width - new_width) // 2
        top += (crop_height - new_height) // 2
        right, bottom = left + new_width, top + new_height
    return image.crop((left, top, right, bottom))


def blur_lobby(image):
    width, height = image.size
    # Apply the blur before cropping and resizing. The left and transition
    # zones are measured in source pixels and never exported as layers.
    blurred = image.filter(ImageFilter.GaussianBlur(radius=32 * width / 1280))
    strength = [
        min(255, max(0, round((.66 - x / width) / .08 * 255)))
        for x in range(width)
    ]
    line = Image.new("L", (width, 1))
    line.putdata(strength)
    composite = Image.composite(blurred, image, line.resize((width, height)))
    return crop(composite, (0, 0, .96, 1))


def save(image, name, widths):
    variants = []
    for width in sorted({min(value, image.width) for value in widths}):
        height = round(image.height * width / image.width)
        resized = image.resize((width, height), Image.Resampling.LANCZOS)
        clean = Image.new("RGB", resized.size)
        clean.paste(resized)
        stem = f"{name}-{width}"
        budget = 10_000 if name == "portrait-chip" else 80_000
        for extension, file_format, preferred, options in (
            ("webp", "WEBP", 80, {"method": 6}),
            ("jpg", "JPEG", 82, {"optimize": True, "progressive": True}),
        ):
            for quality in range(preferred, 25, -2):
                encoded = BytesIO()
                clean.save(encoded, format=file_format, quality=quality, **options)
                if encoded.tell() < budget:
                    break
            (OUTPUT / f"{stem}.{extension}").write_bytes(encoded.getvalue())
        variants.append({"file": stem, "width": width, "height": height})
    return variants


def derive():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for name in ("portrait", "speaker", "lobby"):
        source = SOURCE / f"{name}.jpg"
        if not source.is_file():
            continue
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
        if name == "portrait":
            chip = crop(image, (.32, .25, .36, .36), 1)
            card = crop(image, (.14, .06, .72, .90), .8)
            manifest["portraitChip"] = save(chip, "portrait-chip", (128, 256))
            manifest["portraitCard"] = save(card, "portrait-card", (520, card.width))
        elif name == "speaker":
            card = crop(image, (.234, 0, .533, 1), .8)
            manifest["speakerCard"] = save(card, "speaker-card", (card.width,))
        else:
            manifest["lobbyBlur"] = save(blur_lobby(image), "lobby-blur", (960,))

    (OUTPUT / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )
    # Remove superseded variants so a stale photo cannot enter a later build.
    expected = {variant["file"] for variants in manifest.values() for variant in variants}
    for pattern in ("portrait-chip-*", "portrait-card-*", "speaker-card-*", "lobby-blur-*"):
        for file in OUTPUT.glob(pattern):
            if file.is_file() and file.suffix in {".jpg", ".webp"} and file.stem not in expected:
                file.unlink()


if __name__ == "__main__":
    derive()
