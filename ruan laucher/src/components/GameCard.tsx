import { convertFileSrc } from "@tauri-apps/api/core";
import type { Game } from "../services/db";

export type Actions = Record<"play" | "favorite" | "cover" | "locate" | "remove", (g: Game) => void>;

export default function GameCard({ game, on }: { game: Game; on: Actions }) {
  return (
    <article className="card">
      <button className="cover" onClick={() => on.play(game)} aria-label={`Jogar ${game.name}`}>
        {game.cover ? <img src={convertFileSrc(game.cover)} alt="" /> : <span>{game.name[0]?.toUpperCase()}</span>}
      </button>
      <h3 title={game.path}>{game.name}</h3>
      <div className="tools">
        <button onClick={() => on.favorite(game)} title="Favorito">{game.favorite ? "★" : "☆"}</button>
        <button onClick={() => on.cover(game)}>Capa</button>
        <button onClick={() => on.locate(game)}>Localizar</button>
        <button onClick={() => on.remove(game)} title="Remover da biblioteca">✕</button>
      </div>
    </article>
  );
}
