"""Tests for the opencode port: the rule card and the installer."""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INSTALLER = os.path.join(KIT, "opencode", "install-opencode.py")
READER_HOOKS = {
    "PreToolUse": [{"matcher": "Bash", "hooks": [{"type": "command", "command": "guard.sh"}]}],
    "PostToolUse": [{"matcher": "Edit", "hooks": [{"type": "command", "command": "format.sh"}]}],
    "Other": [{"hooks": [{"type": "command", "command": "other.sh"}]}],
}


def rules(name):
    with open(os.path.join(KIT, "hooks", name), encoding="utf-8") as fh:
        card = re.search(r"LAYER 1.*?(?=\n\nLint the draft)", fh.read(), re.S)
    return card.group(0)


class RuleCard(unittest.TestCase):
    def test_both_clients_get_the_same_rules(self):
        self.assertEqual(rules("oc-inject.py"), rules("ste-inject.py"))


@unittest.skipIf(os.name == "nt", "the installer makes symbolic links")
class Installer(unittest.TestCase):
    def setUp(self):
        home = tempfile.TemporaryDirectory()
        self.addCleanup(home.cleanup)
        self.env = {**os.environ, "HOME": home.name}
        self.folder = os.path.join(home.name, ".config", "opencode")
        os.makedirs(self.folder)
        with open(self.path("hooks.json"), "w", encoding="utf-8") as fh:
            json.dump({"hooks": READER_HOOKS}, fh)

    def path(self, name):
        return os.path.join(self.folder, name)

    def run_installer(self, *args):
        subprocess.run([sys.executable, INSTALLER, *args], env=self.env,
                       check=True, capture_output=True)
        with open(self.path("hooks.json"), encoding="utf-8") as fh:
            return json.load(fh)["hooks"]

    def test_install_keeps_the_hooks_of_the_reader(self):
        hooks = self.run_installer()
        for event, groups in READER_HOOKS.items():
            self.assertEqual(hooks[event][:1], groups)
        self.assertEqual(len(hooks["PreToolUse"]), 2)

    def test_a_second_install_adds_nothing(self):
        self.assertEqual(self.run_installer(), self.run_installer())

    def test_uninstall_leaves_only_the_hooks_of_the_reader(self):
        self.run_installer()
        self.assertEqual(self.run_installer("--uninstall"), READER_HOOKS)

    def test_a_dry_run_writes_nothing(self):
        self.assertEqual(self.run_installer("--dry-run"), READER_HOOKS)


if __name__ == "__main__":
    unittest.main()
