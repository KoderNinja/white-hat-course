# Capstone C3 — Going private: photo metadata

1. `python exif_tool.py demo` → makes `demo.jpg` with GPS + camera tags, and shows them.
2. Check one of **your own** photos (AirDrop one from your phone to the Mac): `python exif_tool.py show IMG_1234.jpg`
3. `python exif_tool.py strip IMG_1234.jpg clean.jpg` and show again: nothing left.
4. On iPhone: Share → Options → turn off Location before sending. Mac: `brew install exiftool` and `exiftool -all= photo.jpg` does the same.
5. `pytest -v`

**Takeaway:** photos can carry where and when you took them. Strip before you post.
