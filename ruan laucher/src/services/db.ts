import Database from "@tauri-apps/plugin-sql";

export type Game = { id: number; name: string; path: string; cover: string; favorite: number; lastPlayed: number };

let conn: Promise<Database> | undefined;
function db() {
  return (conn ??= Database.load("sqlite:hub.db").then(async (d) => {
    await d.execute(`CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, path TEXT NOT NULL UNIQUE,
      cover TEXT NOT NULL DEFAULT '', favorite INTEGER NOT NULL DEFAULT 0, lastPlayed INTEGER NOT NULL DEFAULT 0)`);
    return d;
  }));
}
export const listGames = async () => (await db()).select<Game[]>("SELECT * FROM games ORDER BY name COLLATE NOCASE");
export const addGame = async (name: string, path: string) =>
  (await db()).execute("INSERT OR IGNORE INTO games (name, path) VALUES ($1, $2)", [name, path]);
export const saveGame = async (g: Game) =>
  (await db()).execute("UPDATE games SET name=$1, path=$2, cover=$3, favorite=$4, lastPlayed=$5 WHERE id=$6",
    [g.name, g.path, g.cover, g.favorite, g.lastPlayed, g.id]);
export const removeGame = async (id: number) => (await db()).execute("DELETE FROM games WHERE id=$1", [id]);
