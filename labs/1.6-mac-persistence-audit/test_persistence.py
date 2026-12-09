import plistlib


def make_agents(folder):
    folder.mkdir()
    fake = {"Label": "com.apple.softwareupdate.helper",
            "ProgramArguments": ["/Users/alex/.cache/.sys/updater", "--quiet"],
            "RunAtLoad": True, "KeepAlive": True}
    real = {"Label": "com.apple.real", "Program": "/usr/libexec/real", "RunAtLoad": True}
    app = {"Label": "com.dropbox.updater", "Program": "/Applications/Dropbox.app/Contents/MacOS/updater"}
    for name, pl in [("fake", fake), ("real", real), ("app", app)]:
        (folder / f"{name}.plist").write_bytes(plistlib.dumps(pl))
    return folder


def test_name_spoof_fools_vulnerable(lab, tmp_path):
    res = dict(lab("vulnerable").audit([make_agents(tmp_path / "LaunchAgents")]))
    assert res["com.apple.softwareupdate.helper"] == "trusted"


def test_patched_catches_spoof(lab, tmp_path):
    res = {l: v for l, v, _ in lab("patched").audit([make_agents(tmp_path / "LaunchAgents")])}
    assert res["com.apple.softwareupdate.helper"] == "SUSPICIOUS"
    assert res["com.apple.real"] == "ok" and res["com.dropbox.updater"] == "ok"
