"""Vérifie la cible WebGL. Aucun lancement implicite et aucune relance réseau."""
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request

API = "https://build-automation.services.api.unity.com/v2/orgs/3574485737819/projects/043b3ca2-0e23-4e9f-a168-e4ab5c16de88/buildtargets"
TARGET = "Lasnier-Kart-Unity-Test"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def request(path, data=None):
    key, secret = os.getenv("UNITY_KEY_ID"), os.getenv("UNITY_SECRET_KEY")
    if not key or not secret:
        raise SystemExit("Configurer les deux secrets Unity dans GitHub Actions.")
    token = base64.b64encode(f"{key}:{secret}".encode()).decode()
    body = None if data is None else json.dumps(data).encode()
    req = urllib.request.Request(API + path, data=body, headers={
        "Authorization": "Basic " + token, "Content-Type": "application/json",
        "Accept": "application/json",
    })
    try:
        with urllib.request.build_opener(NoRedirect).open(req, timeout=30) as response:
            return json.load(response)
    except urllib.error.HTTPError as err:
        raise SystemExit(f"Unity HTTP {err.code}. Vérifier l’historique avant toute relance.") from None
    except (OSError, ValueError):
        raise SystemExit("Réponse Unity incertaine. Vérifier l’historique avant toute relance.") from None


def run(mode, sha, api=request):
    if mode not in ("verifier", "compiler") or not re.fullmatch("[0-9a-f]{40}", sha):
        raise SystemExit("Mode ou révision invalide.")
    targets = [t for t in api("") if t["name"] == TARGET]
    if len(targets) != 1:
        raise SystemExit("Cible absente ou ambiguë.")
    t = targets[0]
    key = t["buildtargetid"]
    settings = t["settings"]
    if (not re.fullmatch(r"[A-Za-z0-9_-]+", key) or t["platform"] != "webgl"
            or t.get("enabled") is not True or settings.get("autoBuild") is not False
            or settings["scm"]["branch"] != "main"):
        raise SystemExit("Vérifier la cible WebGL manuelle et la branche main.")
    print("Cible WebGL main accessible. Déclenchement manuel.")
    path = "/" + key + "/builds"
    if mode == "verifier":
        builds = api(path + "?per_page=1")
        if builds:
            status = builds[0]["buildStatus"]
            if re.fullmatch(r"[a-zA-Z0-9_ -]{1,50}", status):
                print("Dernier état Unity", status)
        else:
            print("Historique vide.")
        return
    result = api(path, {"clean": False, "branch": "main", "commit": sha})
    if not isinstance(result, list) or len(result) != 1 or not isinstance(result[0].get("build"), int):
        raise SystemExit("Vérifier la réponse dans Unity avant toute relance.")
    print("Demande reçue par Unity, numéro", result[0]["build"], "Résultat à vérifier dans Build history.")


if __name__ == "__main__":
    run(sys.argv[1], os.environ["GITHUB_SHA"])
