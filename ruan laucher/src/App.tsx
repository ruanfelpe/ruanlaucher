import { useEffect, useState } from "react";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { open } from "@tauri-apps/plugin-dialog";
import GameCard, { type Actions } from "./components/GameCard";
import { addGame, listGames, removeGame, saveGame, type Game } from "./services/db";

const tabs = ["Início", "Minha biblioteca", "Favoritos", "Histórico", "Sobre"] as const;
const pickExe = () => open({ filters: [{ name: "Programas", extensions: ["exe"] }] });
const fileName = (p: string) => p.split("\\").pop()!.replace(/\.exe$/i, "");

export default function App() {
  const [games, setGames] = useState<Game[]>([]);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Início");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [big, setBig] = useState(false);

  const run = async (task: () => Promise<unknown>) => {
    try { setError(""); await task(); setGames(await listGames()); }
    catch (e) { setError(`Não foi possível concluir: ${e}`); }
  };
  const toggleBig = () => run(async () => { await getCurrentWindow().setFullscreen(!big); setBig(!big); });

  useEffect(() => { run(async () => {}); }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "F11") { e.preventDefault(); toggleBig(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [big]);

  const add = () => run(async () => { const p = await pickExe(); if (p) await addGame(fileName(p), p); });
  const on: Actions = {
    play: (g) => run(async () => { await invoke("launch_game", { path: g.path }); await saveGame({ ...g, lastPlayed: Date.now() }); }),
    favorite: (g) => run(() => saveGame({ ...g, favorite: g.favorite ? 0 : 1 })),
    cover: (g) => run(async () => {
      const p = await open({ filters: [{ name: "Imagens", extensions: ["png", "jpg", "jpeg", "webp"] }] });
      if (p) await saveGame({ ...g, cover: p });
    }),
    locate: (g) => run(async () => { const p = await pickExe(); if (p) await saveGame({ ...g, path: p }); }),
    remove: (g) => run(() => removeGame(g.id)),
  };

  const recent = games.filter((g) => g.lastPlayed).sort((a, b) => b.lastPlayed - a.lastPlayed);
  const base = tab === "Favoritos" ? games.filter((g) => g.favorite) : tab === "Histórico" ? recent : games;
  const shown = base.filter((g) => g.name.toLowerCase().includes(query.toLowerCase()));
  const hero = recent[0] ?? games[0];

  return (
    <div className={big ? "app big" : "app"}>
      <nav>
        <h1>RUAN<small>GAME HUB</small></h1>
        {tabs.map((t) => <button key={t} className={t === tab ? "active" : ""} onClick={() => setTab(t)}>{t}</button>)}
        <button onClick={toggleBig}>Tela cheia (F11)</button>
      </nav>
      <main>
        <header>
          <input placeholder="Pesquisar jogos" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="primary" onClick={add}>Adicionar jogo</button>
        </header>
        {error && <p className="error" role="alert">{error}</p>}
        {tab === "Sobre" ? <p>RUAN GAME HUB 1.0. Sua biblioteca de jogos, salva neste computador.</p> : <>
          {tab === "Início" && hero && !query && (
            <section className="hero" style={hero.cover ? { backgroundImage: `linear-gradient(90deg,#060a16 25%,#060a1655),url("${convertFileSrc(hero.cover)}")` } : undefined}>
              <h2>{hero.name}</h2>
              <button className="primary" onClick={() => on.play(hero)}>Jogar</button>
            </section>
          )}
          <h2>{tab === "Início" ? "Todos os jogos" : tab}</h2>
          {shown.length ? <div className="grid">{shown.map((g) => <GameCard key={g.id} game={g} on={on} />)}</div>
            : <p>Nenhum jogo aqui. Use “Adicionar jogo” e escolha um arquivo .exe.</p>}
        </>}
      </main>
    </div>
  );
}
