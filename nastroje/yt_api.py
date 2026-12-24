"""YouTube bez vidIQ – oficiální YouTube Data API v3 (zdarma, 10 000 jednotek denně; díl stojí ~5 jednotek).
Klíč: proměnná YOUTUBE_API_KEY, nebo uložený network secret pro www.googleapis.com (hlavička X-Goog-Api-Key).
Použití: python3 nastroje/yt_api.py videa                         # poslední videa kanálu: ID, zhl., lajky, komentáře
         python3 nastroje/yt_api.py VIDEO_ID hra/komentare/dil-XX-yt.csv   # čísla videa + všechny komentáře (i odpovědi) do CSV
Sdílení a přírůstek odběratelů za video API neukáže (jen YouTube Studio) – celkový počet odběratelů ano."""
import csv, json, os, sys, urllib.parse, urllib.request

KANAL = "UCv48cDL2wOdABrUxCooCRPA"


def get(cesta, **par):
    klic = os.environ.get("YOUTUBE_API_KEY")
    if klic: par["key"] = klic
    url = f"https://www.googleapis.com/youtube/v3/{cesta}?" + urllib.parse.urlencode(par)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"X-Goog-Api-Key": klic or "proxy"}), timeout=30) as r:
        return json.load(r)


def kanal():
    c = get("channels", part="statistics,contentDetails", id=KANAL)["items"][0]
    print(f"Odběratelé {c['statistics']['subscriberCount']}, videí {c['statistics']['videoCount']}")
    return c["contentDetails"]["relatedPlaylists"]["uploads"]


def videa():
    up = kanal()
    ids = [i["contentDetails"]["videoId"] for i in get("playlistItems", part="contentDetails", playlistId=up, maxResults=10)["items"]]
    for v in get("videos", part="snippet,statistics", id=",".join(ids))["items"]:
        st = v["statistics"]
        print(v["id"], "|", v["snippet"]["title"][:60], "| zhl.", st.get("viewCount"), "lajky", st.get("likeCount"), "kom.", st.get("commentCount"))


def komentare(video, vystup):
    v = get("videos", part="snippet,statistics", id=video)["items"][0]; st = v["statistics"]
    kanal()
    print(f"{v['snippet']['title'][:60]}\n  zhlédnutí {st.get('viewCount')}, lajky {st.get('likeCount')}, komentáře {st.get('commentCount')}")
    rows, token = [], None
    while True:
        par = dict(part="snippet,replies", videoId=video, maxResults=100, textFormat="plainText")
        if token: par["pageToken"] = token
        d = get("commentThreads", **par)
        for t in d.get("items", []):
            kom = [t["snippet"]["topLevelComment"]] + t.get("replies", {}).get("comments", [])
            for c in kom:
                s = c["snippet"]
                if s.get("authorChannelId", {}).get("value") == KANAL: continue      # odpovědi kanálu pryč
                rows.append((s["publishedAt"], s.get("authorDisplayName", "?"), s.get("textOriginal", "").replace("\n", " ")))
        token = d.get("nextPageToken")
        if not token: break
    rows.sort()
    with open(vystup, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["autor", "text"]); w.writerows([[a, t] for _, a, t in rows])
    print(f"  staženo {len(rows)} komentářů od {len({a for _, a, _ in rows})} lidí → {vystup}")


if __name__ == "__main__":
    videa() if sys.argv[1] == "videa" else komentare(sys.argv[1], sys.argv[2])
