from pathlib import Path
from datetime import datetime
import shutil

root = Path("src")
backup = Path("_symbol_backups") / datetime.now().strftime("%Y%m%d_%H%M%S")

codes = [
    0x2197, 0x2190, 0x2192, 0x2196,
    0x2630, 0x00D7, 0x00B7,
    0x2014, 0x2013, 0x2019,
    0x2018, 0x201C, 0x201D,
    0x2026, 0x2022, 0x2713,
    0x20B9, 0x00A9, 0x25B6
]

fixes = {}
for code in codes:
    correct = chr(code)
    try:
        wrong = correct.encode("utf-8").decode("cp1252")
        if wrong != correct:
            fixes[wrong] = correct
    except UnicodeError:
        pass

total = 0
for f in root.rglob("*"):
    if not f.is_file() or f.suffix not in (".jsx", ".js", ".css", ".html"):
        continue
    original = f.read_text(encoding="utf-8")
    updated = original
    for wrong, correct in fixes.items():
        updated = updated.replace(wrong, correct)

    if updated != original:
        dest = backup / f.relative_to(root)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dest)
        f.write_text(updated, encoding="utf-8")
        count = sum(original.count(w) for w in fixes)
        total += count
        print("FIXED:", f, "Symbols:", count)

print("TOTAL WRONG SYMBOLS FIXED:", total)

if total == 0:
    print("No matching corrupted symbols found. Check browser cache or other source files.")