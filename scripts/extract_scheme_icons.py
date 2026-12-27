"""Stage the supplied sheet's icon artwork in a temporary folder for review.

No uploads or database changes are performed. Coordinates match the supplied
1536 x 1024 sheet. Labels remain in the review CSV, outside the crop.
"""
import argparse
import csv
import json
import tempfile
from pathlib import Path

from PIL import Image

REVIEW = Path(__file__).resolve().parents[1] / "docs" / "scheme-image-review.csv"
CENTERS = {"Andhra Pradesh": [85, 235, 385, 535, 685],
           "Telangana": [850, 1000, 1150, 1300, 1450]}
ROWS = [(308, 405), (475, 555), (632, 716), (790, 859)]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("sheet", type=Path)
    args = parser.parse_args()
    destination = Path(tempfile.mkdtemp(prefix="schemesaathi-icon-review-"))
    with Image.open(args.sheet) as sheet:
        if sheet.size != (1536, 1024):
            raise ValueError("Expected the original 1536 x 1024 image sheet")
        with REVIEW.open(encoding="utf-8", newline="") as file:
            rows = list(csv.DictReader(file))
        if len(rows) != 40:
            raise ValueError("Expected 40 review entries")
        manifest = []
        for row in rows:
            r, c = int(row["row"]) - 1, int(row["column"]) - 1
            x = CENTERS[row["state"]][c]
            y1, y2 = ROWS[r]
            filename = f"{'ap' if row['state'] == 'Andhra Pradesh' else 'ts'}-r{r+1}-c{c+1}.webp"
            sheet.crop((x-65, y1, x+65, y2)).save(destination / filename, "WEBP", lossless=True)
            manifest.append({**row, "file": filename})
        (destination / "review.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Temporary review images: {destination}")


if __name__ == "__main__":
    main()
