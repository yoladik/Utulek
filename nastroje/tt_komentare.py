"""Stáhne statistiky a VŠECHNY komentáře TikTok videa (bez vidIQ, bez přihlášení) a uloží CSV autor,text.
Použití: python3 nastroje/tt_komentare.py VIDEO_ID_NEBO_URL hra/komentare/dil-XX-tt.csv
         python3 nastroje/tt_komentare.py --seznam [@utulekuferdy]     # poslední videa profilu (ID, název, čísla)
Potřebuje: pip install "yt-dlp[default,curl-cffi]"  (curl_cffi se vydává za Chrome, jinak TikTok nic nevrátí)."""
import csv, json, re, subprocess, sys, time
from curl_cffi import requests

PROFIL = "utulekuferdy"


def statistiky(url):
    out = subprocess.run(["yt-dlp", "--skip-download", "--impersonate", "chrome", "-J", url], capture_output=True, text=True, timeout=180)
    d = json.loads(out.stdout)
    return d


def sledujici(profil):
    h = requests.get(f"https://www.tiktok.com/@{profil}", impersonate="chrome", timeout=30).text
    m = re.search(r'"followerCount":(\d+)', h)
    return int(m.group(1)) if m else None


def seznam(profil):
    print("Sledující:", sledujici(profil))
    out = subprocess.run(["yt-dlp", "--flat-playlist", "--impersonate", "chrome", "-J", "--playlist-items", "1-10",
                          f"https://www.tiktok.com/@{profil}"], capture_output=True, text=True, timeout=300)
    for e in json.loads(out.stdout).get("entries", []):
        print(e.get("id"), "|", (e.get("title") or "")[:60], "| zhl.", e.get("view_count"), "lajky", e.get("like_count"),
              "kom.", e.get("comment_count"), "sdíl.", e.get("repost_count"))


def komentare(video_id, url):
    s = requests.Session(impersonate="chrome")
    s.get(url, timeout=30)                                            # cookies jako běžný prohlížeč
    vse, cursor = [], 0
    while True:
        r = s.get("https://www.tiktok.com/api/comment/list/", params={"aid": 1988, "aweme_id": video_id, "count": 50, "cursor": cursor},
                  headers={"referer": url}, timeout=30).json()
        for c in r.get("comments") or []:
            u = c.get("user") or {}
            vse.append({"autor": "@" + (u.get("unique_id") or u.get("nickname") or "?"), "jmeno": u.get("nickname"),
                        "text": c.get("text") or "", "cas": c.get("create_time"), "odpovedi": c.get("reply_comment_total", 0)})
        if not r.get("has_more"): break
        cursor = r.get("cursor", cursor + 50); time.sleep(0.6)
    return vse


def main():
    if sys.argv[1] == "--seznam":
        return seznam((sys.argv[2] if len(sys.argv) > 2 else PROFIL).lstrip("@"))
    arg, vystup = sys.argv[1], sys.argv[2]
    video_id = re.search(r"(\d{15,})", arg).group(1)
    url = arg if arg.startswith("http") else f"https://www.tiktok.com/@{PROFIL}/video/{video_id}"
    d = statistiky(url)
    print(f"{(d.get('title') or '')[:60]}\n  zhlédnutí {d.get('view_count')}, lajky {d.get('like_count')}, komentáře {d.get('comment_count')}, "
          f"sdílení {d.get('repost_count')}, uložení {d.get('save_count')}")
    kom = sorted(komentare(video_id, url), key=lambda k: k["cas"] or 0)
    kom = [k for k in kom if k["autor"].lstrip("@") != PROFIL]          # bez odpovědí kanálu
    with open(vystup, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["autor", "text"]); w.writerows([[k["autor"], k["text"]] for k in kom])
    print(f"  staženo {len(kom)} komentářů od {len({k['autor'] for k in kom})} lidí → {vystup}")


if __name__ == "__main__":
    main()
