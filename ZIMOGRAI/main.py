
import asyncio
import json
import os
import random
import secrets
import sqlite3
import string
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = os.getenv("DATABASE_PATH", str(BASE_DIR / "zimograi.db"))
ROOMS: dict[str, dict[str, Any]] = {}
CONNECTIONS: dict[str, dict[str, WebSocket]] = {}
REACTION_TASKS: dict[str, asyncio.Task] = {}
SNOW_TASKS: dict[str, asyncio.Task] = {}

QUIZ = [
    {"q": "Яка рослина традиційно прикрашає оселю на Різдво?", "options": ["Ялинка", "Кактус", "Папороть", "Пшениця"], "answer": 0},
    {"q": "У якій країні розташована Лапландія?", "options": ["Фінляндія", "Італія", "Греція", "Португалія"], "answer": 0},
    {"q": "Скільки променів має звичайна сніжинка?", "options": ["Чотири", "П'ять", "Шість", "Вісім"], "answer": 2},
    {"q": "Яке явище створює кольорові смуги в небі біля полюсів?", "options": ["Туман", "Північне сяйво", "Веселка", "Блискавка"], "answer": 1},
    {"q": "Який місяць завершує календарний рік?", "options": ["Жовтень", "Листопад", "Грудень", "Січень"], "answer": 2},
    {"q": "Яка тварина традиційно везе сани Санти?", "options": ["Олень", "Пінгвін", "Ведмідь", "Лисиця"], "answer": 0},
    {"q": "Що таке іній?", "options": ["Кристали льоду на поверхні", "Різновид дощу", "Пилок рослин", "Пара з чайника"], "answer": 0},
    {"q": "Як називається перший день нового року?", "options": ["1 січня", "25 грудня", "31 грудня", "7 січня"], "answer": 0},
]
MELODIES = [
    {"title": "Jingle Bells", "notes": [659,659,659,659,659,659,659,784,523,587,659]},
    {"title": "We Wish You a Merry Christmas", "notes": [523,698,698,784,698,659,587,587,587,784,784,880]},
    {"title": "Deck the Halls", "notes": [784,698,659,587,523,587,659,523,587,659,698,587]},
    {"title": "Тиха ніч", "notes": [392,440,392,330,392,440,392,330,587,587,494,523]},
]

def db():
    con = sqlite3.connect(DB_PATH, timeout=20)
    con.row_factory = sqlite3.Row
    return con

def init_db():
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    with db() as con:
        con.execute("CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, state TEXT NOT NULL, updated REAL NOT NULL)")
        con.execute("CREATE TABLE IF NOT EXISTS results (id INTEGER PRIMARY KEY AUTOINCREMENT, room_code TEXT, player_name TEXT, score INTEGER, game_type TEXT, created REAL NOT NULL)")
        for row in con.execute("SELECT code,state FROM rooms"):
            try:
                ROOMS[row["code"]] = json.loads(row["state"])
            except Exception:
                pass

def persist(code: str):
    room = ROOMS.get(code)
    if not room:
        return
    with db() as con:
        con.execute("INSERT INTO rooms(code,state,updated) VALUES(?,?,?) ON CONFLICT(code) DO UPDATE SET state=excluded.state,updated=excluded.updated",
                    (code, json.dumps(room, ensure_ascii=False), time.time()))

def clean_name(value: str) -> str:
    name = " ".join(str(value or "").strip().split())[:24]
    return name or "Гравець"

def public_room(code: str):
    room = ROOMS[code]
    return {
        "code": code,
        "players": [{k: p.get(k) for k in ("id", "name", "host", "connected")} for p in room["players"]],
        "scores": room["scores"],
        "game": ({k: room["game"].get(k) for k in ("game_type", "index", "status")} if room.get("game") else None),
    }

def new_code():
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    for _ in range(100):
        code = "".join(secrets.choice(alphabet) for _ in range(6))
        if code not in ROOMS:
            return code
    raise RuntimeError("Could not allocate room code")

async def broadcast(code: str, payload: dict):
    dead = []
    for pid, ws in list(CONNECTIONS.get(code, {}).items()):
        try:
            await ws.send_json(payload)
        except Exception:
            dead.append(pid)
    for pid in dead:
        CONNECTIONS.get(code, {}).pop(pid, None)

async def broadcast_room(code: str, kind="room"):
    if code in ROOMS:
        await broadcast(code, {"type": kind, "room": public_room(code)})

def player_for(code: str, pid: str):
    return next((p for p in ROOMS[code]["players"] if p["id"] == pid), None)

def is_host(code: str, pid: str):
    p = player_for(code, pid)
    return bool(p and p.get("host"))

def round_payload(game: dict):
    item = game["items"][game["index"]]
    return {
        "type": "round",
        "game_type": game["game_type"],
        "index": game["index"],
        "total": len(game["items"]),
        "prompt": item["q"],
        "options": item["options"],
        "melody": item.get("notes"),
        "status": game.get("status"),
    }

async def start_game(code: str, game_type: str):
    room = ROOMS[code]
    if game_type == "quiz":
        items = QUIZ[:]
    elif game_type == "music":
        items = [{"q": "Яка це різдвяна мелодія?", "options": [m["title"] for m in MELODIES], "answer": i, "notes": m["notes"]} for i, m in enumerate(MELODIES)]
    elif game_type == "reaction":
        items = []
    elif game_type == "snowball":
        items = []
    else:
        return
    room["game"] = {"game_type": game_type, "items": items, "index": 0, "answered": [], "status": "playing", "throws": {}, "started_at": None}
    if game_type in ("quiz", "music"):
        await broadcast(code, round_payload(room["game"]))
    elif game_type == "reaction":
        room["game"]["status"] = "reaction_wait"
        await broadcast(code, {"type": "reaction_wait", "game_type": "reaction", "prompt": "Не натискай! Чекай на зелений сигнал…"})
        old = REACTION_TASKS.pop(code, None)
        if old:
            old.cancel()
        REACTION_TASKS[code] = asyncio.create_task(reaction_signal(code))
    else:
        room["game"]["status"] = "snowball"
        room["game"]["started_at"] = time.time()
        room["game"]["ends_at"] = time.time() + 20
        await broadcast(code, {"type": "snowball_start", "game_type": "snowball", "seconds_left": 20, "throws": {}})
        old = SNOW_TASKS.pop(code, None)
        if old:
            old.cancel()
        SNOW_TASKS[code] = asyncio.create_task(snow_timer(code))
    persist(code)
    await broadcast_room(code)

async def reaction_signal(code: str):
    await asyncio.sleep(random.uniform(1.8, 5.0))
    room = ROOMS.get(code)
    if not room or not room.get("game") or room["game"]["game_type"] != "reaction":
        return
    game = room["game"]
    game["status"] = "reaction_go"
    game["started_at"] = time.perf_counter()
    await broadcast(code, {"type": "reaction_go", "game_type": "reaction", "prompt": "ТИСНИ ЗАРАЗ!"})
    persist(code)

async def snow_timer(code: str):
    while code in ROOMS:
        room = ROOMS[code]
        game = room.get("game")
        if not game or game.get("game_type") != "snowball":
            return
        left = max(0, int(game.get("ends_at", time.time()) - time.time()))
        if left <= 0:
            game["status"] = "finished"
            await broadcast(code, {"type": "game_over", "message": "Час вийшов! Снігова битва завершена.", "room": public_room(code)})
            persist(code)
            return
        await broadcast(code, {"type": "snowball_start", "game_type": "snowball", "seconds_left": left, "throws": game.get("throws", {})})
        await asyncio.sleep(1)

async def next_round(code: str):
    room = ROOMS[code]
    game = room.get("game")
    if not game or game["game_type"] not in ("quiz", "music"):
        return
    if game["index"] + 1 >= len(game["items"]):
        game["status"] = "finished"
        await broadcast(code, {"type": "game_over", "message": "Усі раунди завершено! Дякуємо за гру.", "room": public_room(code)})
        persist(code)
        return
    game["index"] += 1
    game["answered"] = []
    game["status"] = "playing"
    await broadcast(code, round_payload(game))
    persist(code)

class CreateRoom(BaseModel):
    name: str = Field(default="Організатор", max_length=40)

class JoinRoom(BaseModel):
    name: str = Field(min_length=1, max_length=40)

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(title="ЗИМОГРАЙ multiplayer", version="1.0.0", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

@app.get("/")
async def index():
    return FileResponse(BASE_DIR / "index.html")

@app.get("/health")
async def health():
    return {"ok": True, "service": "zimograi", "rooms": len(ROOMS)}

@app.post("/api/rooms")
async def create_room(data: CreateRoom):
    code = new_code()
    pid = secrets.token_urlsafe(12)
    name = clean_name(data.name)
    ROOMS[code] = {"players": [{"id": pid, "name": name, "host": True, "connected": False}], "scores": {pid: 0}, "game": None, "created": time.time()}
    CONNECTIONS[code] = {}
    persist(code)
    return {"code": code, "player_id": pid}

@app.post("/api/rooms/{code}/join")
async def join_room(code: str, data: JoinRoom):
    code = code.upper()
    room = ROOMS.get(code)
    if not room:
        raise HTTPException(404, "Кімнату не знайдено. Перевір код.")
    if len(room["players"]) >= 40:
        raise HTTPException(409, "У кімнаті вже 40 учасників.")
    pid = secrets.token_urlsafe(12)
    room["players"].append({"id": pid, "name": clean_name(data.name), "host": False, "connected": False})
    room["scores"][pid] = 0
    persist(code)
    await broadcast_room(code)
    return {"player_id": pid, "code": code}

@app.get("/api/rooms/{code}")
async def room_info(code: str):
    code = code.upper()
    if code not in ROOMS:
        raise HTTPException(404, "Кімнату не знайдено")
    return public_room(code)

@app.websocket("/ws/{code}/{player_id}")
async def websocket_room(ws: WebSocket, code: str, player_id: str):
    code = code.upper()
    if code not in ROOMS or not player_for(code, player_id):
        await ws.close(code=1008)
        return
    await ws.accept()
    CONNECTIONS.setdefault(code, {})[player_id] = ws
    p = player_for(code, player_id)
    p["connected"] = True
    persist(code)
    await ws.send_json({"type": "snapshot", "room": public_room(code)})
    await broadcast_room(code)
    try:
        while True:
            msg = await ws.receive_json()
            kind = msg.get("type")
            room = ROOMS.get(code)
            if not room or not player_for(code, player_id):
                break
            game = room.get("game")
            if kind == "hello":
                p["name"] = clean_name(msg.get("name") or p["name"])
                persist(code)
                await broadcast_room(code)
            elif kind == "start" and is_host(code, player_id):
                await start_game(code, str(msg.get("game_type", "quiz")))
            elif kind == "next" and is_host(code, player_id):
                await next_round(code)
            elif kind == "answer" and game and game["game_type"] in ("quiz", "music") and game.get("status") == "playing":
                if player_id in game["answered"]:
                    continue
                game["answered"].append(player_id)
                item = game["items"][game["index"]]
                correct = int(msg.get("answer", -1)) == int(item["answer"])
                gained = 100 if correct else 0
                room["scores"][player_id] = int(room["scores"].get(player_id, 0)) + gained
                persist(code)
                await broadcast(code, {"type": "score", "room": public_room(code), "message": ("Правильно! +100 очок 🎉" if correct else "Цього разу без очок — наступний раунд!"), "last_player": player_id, "correct": correct})
            elif kind == "react" and game and game["game_type"] == "reaction":
                if game.get("status") == "reaction_wait":
                    room["scores"][player_id] = max(0, room["scores"].get(player_id, 0) - 25)
                    await ws.send_json({"type": "error", "message": "Фальстарт! Не поспішай 🙂 −25 очок"})
                    persist(code)
                    await broadcast_room(code)
                elif game.get("status") == "reaction_go" and player_id not in game.setdefault("answered", []):
                    game["answered"].append(player_id)
                    elapsed = max(1, int((time.perf_counter() - game["started_at"]) * 1000))
                    points = max(10, 1000 - elapsed)
                    room["scores"][player_id] = room["scores"].get(player_id, 0) + points
                    await broadcast(code, {"type": "score", "room": public_room(code), "message": f"{p['name']}: {elapsed} мс · +{points} очок"})
                    if len(game["answered"]) >= sum(1 for x in room["players"] if x.get("connected")):
                        game["status"] = "finished"
                        await broadcast(code, {"type": "game_over", "message": "Раунд реакції завершено!", "room": public_room(code)})
                    persist(code)
            elif kind == "throw" and game and game["game_type"] == "snowball" and game.get("status") == "snowball":
                now = time.time()
                last = game.setdefault("last_throw", {}).get(player_id, 0)
                if now - last < 0.22:
                    continue
                game["last_throw"][player_id] = now
                game.setdefault("throws", {})[player_id] = game.get("throws", {}).get(player_id, 0) + 1
                hit = random.random() < 0.78
                gained = 10 if hit else 2
                room["scores"][player_id] = room["scores"].get(player_id, 0) + gained
                persist(code)
                await broadcast(code, {"type": "score", "room": public_room(code), "message": f"{p['name']} влучає сніжкою! +{gained} ❄️" if hit else f"{p['name']} кидає сніжку! +{gained}"})
    except WebSocketDisconnect:
        pass
    except Exception:
        pass
    finally:
        if CONNECTIONS.get(code, {}).get(player_id) is ws:
            CONNECTIONS[code].pop(player_id, None)
        p = player_for(code, player_id)
        if p:
            p["connected"] = False
            persist(code)
            await broadcast_room(code)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.environ.get("PORT", "8000")), reload=False)
