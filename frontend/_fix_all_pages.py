from pathlib import Path
from datetime import datetime
from ftfy import fix_encoding
import shutil

root = Path("src")
backup = Path("_complete_encoding_backup") / datetime.now().strftime("%Y%m%d_%H%M%S")

changed_files = 0

for file in root.rglob("*"):
    if not file.is_file() or file.suffix not in {".jsx", ".js", ".tsx", ".ts", ".css"}:
        continue

    original = file.read_text(encoding="utf-8")
    fixed = fix_encoding(original)

    if original != fixed:
        destination = backup / file.relative_to(root)
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(file, destination)
        file.write_text(fixed, encoding="utf-8")
        changed_files += 1
        print("REPAIRED:", file)

print("TOTAL FILES REPAIRED:", changed_files)
print("BACKUP:", backup if changed_files else "No changes needed")