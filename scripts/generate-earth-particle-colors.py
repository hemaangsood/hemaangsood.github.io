"""Pre-sample the hero particle sphere's RGB points from public/earth.jpg.

Requires Pillow. Run from the repository root:
    python scripts/generate-earth-particle-colors.py
"""

import math
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "earth.jpg"
OUTPUT = ROOT / "public" / "earth-particle-samples.bin"
PARTICLE_COUNT = 12_000


def main() -> None:
    image = Image.open(SOURCE).convert("RGB")
    width, height = image.size
    samples = bytearray()
    golden_angle = math.pi * (3 - math.sqrt(5))

    for index in range(PARTICLE_COUNT):
        y = 1 - (index / (PARTICLE_COUNT - 1)) * 2
        radial = math.sqrt(1 - y * y)
        theta = golden_angle * index
        x = math.cos(theta) * radial
        z = math.sin(theta) * radial

        length = math.sqrt(x * x + y * y + z * z)
        nx, ny, nz = x / length, y / length, z / length
        u = 1 - (0.5 + math.atan2(nz, nx) / (2 * math.pi))
        v = 0.5 - math.asin(ny) / math.pi
        px = min(width - 1, math.floor(u * width))
        py = min(height - 1, math.floor(v * height))
        samples.extend(image.getpixel((px, py)))

    assert len(samples) == PARTICLE_COUNT * 3
    OUTPUT.write_bytes(samples)
    print(f"Wrote {len(samples):,} bytes to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
