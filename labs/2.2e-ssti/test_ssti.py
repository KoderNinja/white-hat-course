def get(mod, name):
    return mod.app.test_client().get("/greet", query_string={"name": name}).data.decode()


def test_math_is_evaluated_on_vulnerable(lab):
    assert "Hello 49!" in get(lab("vulnerable"), "{{7*7}}")


def test_config_leaks_on_vulnerable(lab):
    assert "lab-secret-signing-key" in get(lab("vulnerable"), "{{config.SECRET_KEY}}")


def test_patched_treats_input_as_text(lab):
    p = lab("patched")
    assert "Hello {{7*7}}!" in get(p, "{{7*7}}")
    assert "lab-secret" not in get(p, "{{config.SECRET_KEY}}")
    assert "&lt;b&gt;" in get(p, "<b>hi</b>")
