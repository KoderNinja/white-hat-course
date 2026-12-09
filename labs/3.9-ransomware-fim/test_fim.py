def test_naive_monitor_misses_it(lab, tmp_path):
    sim, naive = lab("simulate"), lab("vulnerable")
    box = sim.make_sandbox(tmp_path / "box")
    base = naive.baseline(box)
    sim.scramble(box)
    assert naive.check(box, base) == []            # same number of files (+1 note), no alert


def test_fim_catches_it(lab, tmp_path):
    sim, fim = lab("simulate"), lab("monitor")
    box = sim.make_sandbox(tmp_path / "box")
    base = fim.baseline(box)
    assert fim.check(box, base) == []              # quiet when nothing happened
    sim.scramble(box)
    alerts = " | ".join(m for _, m in fim.check(box, base))
    for s in ["canary", "changed or vanished", "ransomware-style", "look random", "ransom note"]:
        assert s in alerts


def test_simulator_refuses_real_folders(lab, tmp_path):
    import pytest
    (tmp_path / "real.txt").write_text("my stuff")
    with pytest.raises(SystemExit):
        lab("simulate").scramble(tmp_path)
    assert (tmp_path / "real.txt").read_text() == "my stuff"
