import contextlib
import io
import unittest
from uba import TARGET, run


class Controle(unittest.TestCase):
    def setUp(self):
        self.sha = "a" * 40
        self.calls = []
        self.target = dict(name=TARGET, buildtargetid="test", platform="webgl", enabled=True,
                           settings=dict(autoBuild=False, scm=dict(branch="main")))

    def fake(self, path, data=None):
        self.calls.append((path, data))
        if not path:
            return [self.target]
        return [{"build": 1}] if data else []

    def test_lecture_seule(self):
        run("verifier", self.sha, self.fake)
        self.assertEqual(self.calls, [("", None), ("/test/builds?per_page=1", None)])

    def test_cible(self):
        for k, v in [("name", "autre"), ("platform", "ios"), ("enabled", False),
                     ("buildtargetid", "../"), ("settings", dict(autoBuild=True)),
                     ("settings", dict(autoBuild=False, scm=dict(branch="autre")))]:
            with self.subTest(k=k, v=v), self.assertRaises(SystemExit):
                self.target = {**self.target, k: v}
                try:
                    run("compiler", self.sha, self.fake)
                finally:
                    self.assertEqual(self.calls, [("", None)])
                    self.setUp()

    def test_envoi_unique(self):
        run("compiler", self.sha, self.fake)
        self.assertEqual(self.calls, [("", None), ("/test/builds", dict(clean=False, branch="main", commit=self.sha))])

    def test_refus(self):
        for mode, sha in [("auto", self.sha), ("compiler", "main")]:
            with self.assertRaises(SystemExit):
                run(mode, sha, self.fake)
        self.assertFalse(self.calls)


if __name__ == "__main__":
    with contextlib.redirect_stdout(io.StringIO()):
        unittest.main()
