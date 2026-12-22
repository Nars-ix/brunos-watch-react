"""
Script de migration unique : copie les 62 montres, 97 couleurs et toutes les photos
depuis l'ancienne base SQLite vers le projet Supabase de Bruno's Watch.

Usage :
  set SUPABASE_URL=https://xxxx.supabase.co
  set SUPABASE_SERVICE_ROLE_KEY=eyJ...
  python scripts/seed_supabase.py
"""
import json
import mimetypes
import os
import sqlite3
import sys
import urllib.error
import urllib.parse
import urllib.request

DJANGO_DIR = os.environ.get("WATCH_BACKEND_DIR", r"C:\Users\Narcisse HOUNKPE\Desktop\WATCH")
DB_PATH = os.path.join(DJANGO_DIR, "db.sqlite3")
MEDIA_DIR = os.path.join(DJANGO_DIR, "media")
BUCKET = "watch-media"


def api_request(url, method="GET", headers=None, data=None):
    req = urllib.request.Request(url, data=data, method=method)
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            body = resp.read()
            return resp.status, body.decode("utf-8") if body else ""
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"HTTP {e.code} sur {url}: {err_body}") from e


def upload_media_file(base_url, service_key, rel_path):
    if not rel_path:
        return None
    rel_clean = rel_path.replace("\\", "/").lstrip("/")
    local_path = os.path.join(MEDIA_DIR, rel_clean.replace("/", os.sep))
    if not os.path.isfile(local_path):
        print(f"  [!] Fichier manquant : {local_path}")
        return None

    mime_type, _ = mimetypes.guess_type(local_path)
    mime_type = mime_type or "image/png"

    with open(local_path, "rb") as f:
        raw_bytes = f.read()

    encoded_path = urllib.parse.quote(rel_clean, safe="/")
    upload_url = f"{base_url}/storage/v1/object/{BUCKET}/{encoded_path}"
    headers = {
        "apikey": service_key,
        "Content-Type": mime_type,
        "x-upsert": "true",
    }
    if service_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {service_key}"
    api_request(upload_url, method="POST", headers=headers, data=raw_bytes)
    return f"{base_url}/storage/v1/object/public/{BUCKET}/{encoded_path}"


def main():
    base_url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()

    if not base_url or not service_key:
        print("Erreur : définissez SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY.")
        sys.exit(1)

    if not os.path.isfile(DB_PATH):
        print(f"Erreur : base SQLite introuvable ({DB_PATH}).")
        sys.exit(1)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    watches = [
        dict(r)
        for r in conn.execute(
            "SELECT id, name, slug, price, gender, is_available, is_new, image, description, position "
            "FROM shop_watch ORDER BY position, name"
        )
    ]
    colors = [
        dict(r)
        for r in conn.execute(
            "SELECT id, watch_id, name, hex_color, image, position "
            "FROM shop_watchcolor ORDER BY position, id"
        )
    ]
    colors_by_watch = {}
    for c in colors:
        colors_by_watch.setdefault(c["watch_id"], []).append(c)

    rest_headers = {
        "apikey": service_key,
        "Content-Type": "application/json",
        "Prefer": "return=representation,resolution=merge-duplicates",
    }
    if service_key.startswith("eyJ"):
        rest_headers["Authorization"] = f"Bearer {service_key}"

    print(f"Migration de {len(watches)} montres et {len(colors)} couleurs vers {base_url}...")

    for idx, w in enumerate(watches, start=1):
        img_url = upload_media_file(base_url, service_key, w["image"])
        payload = {
            "name": w["name"],
            "slug": w["slug"],
            "price": int(w["price"]),
            "gender": w["gender"],
            "is_available": bool(w["is_available"]),
            "is_new": bool(w["is_new"]),
            "image_url": img_url,
            "description": w["description"] or "",
            "position": int(w["position"]),
        }
        _, resp_text = api_request(
            f"{base_url}/rest/v1/watches?on_conflict=slug",
            method="POST",
            headers=rest_headers,
            data=json.dumps(payload).encode("utf-8"),
        )
        inserted = json.loads(resp_text)
        new_watch_id = inserted[0]["id"]

        # Supprimer les anciennes couleurs si ré-exécution puis réinsérer
        delete_headers = {"apikey": service_key}
        if service_key.startswith("eyJ"):
            delete_headers["Authorization"] = f"Bearer {service_key}"
        api_request(
            f"{base_url}/rest/v1/watch_colors?watch_id=eq.{new_watch_id}",
            method="DELETE",
            headers=delete_headers,
        )

        watch_colors = colors_by_watch.get(w["id"], [])
        if watch_colors:
            color_rows = []
            for c in watch_colors:
                c_img_url = upload_media_file(base_url, service_key, c["image"])
                color_rows.append(
                    {
                        "watch_id": new_watch_id,
                        "name": c["name"],
                        "hex_color": c["hex_color"] or "#181B22",
                        "image_url": c_img_url,
                        "position": int(c["position"]),
                    }
                )
            api_request(
                f"{base_url}/rest/v1/watch_colors",
                method="POST",
                headers=rest_headers,
                data=json.dumps(color_rows).encode("utf-8"),
            )

        print(f"  [{idx}/{len(watches)}] {w['name']} ({len(watch_colors)} couleur(s))")

    print("Migration terminée avec succès !")


if __name__ == "__main__":
    main()
