"""Shared test helpers for Ethical Edge labs.

Every lab folder has its own vulnerable/patched modules. The `lab` fixture
loads a module from the *same folder as the test file*, so each lab is
self-contained and two labs can both have a file called `vulnerable.py`.
"""
import importlib.util
import re
import sys

import pytest


@pytest.fixture
def lab(request):
    here = request.path.parent

    def load(name):
        modname = "lab_" + re.sub(r"\W", "_", f"{here.name}_{name}")
        spec = importlib.util.spec_from_file_location(modname, here / f"{name}.py")
        mod = importlib.util.module_from_spec(spec)
        sys.modules[modname] = mod
        spec.loader.exec_module(mod)
        return mod

    return load


@pytest.fixture
def here(request):
    return request.path.parent
