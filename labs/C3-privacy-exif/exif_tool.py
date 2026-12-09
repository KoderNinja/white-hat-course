"""Capstone C3 — see and strip the hidden location data in your photos.
Usage: python exif_tool.py demo         (makes a sample photo with GPS)
       python exif_tool.py show photo.jpg
       python exif_tool.py strip photo.jpg clean.jpg"""
import sys
from PIL import Image

GPS_TAG, MAKE, MODEL, DATETIME = 0x8825, 0x010F, 0x0110, 0x0132


def make_demo(path="demo.jpg"):
    img = Image.new("RGB", (64, 48), (200, 120, 40))
    exif = Image.Exif()
    exif[MAKE], exif[MODEL], exif[DATETIME] = "LabPhone", "LP-15", "2026:12:08 07:42:10"
    exif.get_ifd(GPS_TAG).update({1: "N", 2: (40.0, 44.0, 54.36), 3: "W", 4: (73.0, 59.0, 8.36)})
    img.save(path, exif=exif)
    return path


def _deg(dms, ref):
    d = float(dms[0]) + float(dms[1]) / 60 + float(dms[2]) / 3600
    return -d if ref in ("S", "W") else d


def show(path):
    exif = Image.open(path).getexif()
    info = {"camera": f"{exif.get(MAKE, '')} {exif.get(MODEL, '')}".strip() or None, "taken": exif.get(DATETIME)}
    gps = exif.get_ifd(GPS_TAG)
    if gps and 2 in gps and 4 in gps:
        info["gps"] = (round(_deg(gps[2], gps[1]), 5), round(_deg(gps[4], gps[3]), 5))
    return info


def strip(src, dst):
    img = Image.open(src)
    clean = Image.new(img.mode, img.size)
    clean.paste(img)                             # copy pixels only, leave every tag behind
    clean.save(dst, quality=95)
    return dst


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "demo":
        p = make_demo(); print("wrote", p, show(p))
    elif cmd == "show":
        info = show(sys.argv[2]); print(info)
        if "gps" in info:
            print(f"Anyone with this file can see where it was taken: https://maps.apple.com/?ll={info['gps'][0]},{info['gps'][1]}")
    elif cmd == "strip":
        print("clean copy:", strip(sys.argv[2], sys.argv[3]), show(sys.argv[3]))
