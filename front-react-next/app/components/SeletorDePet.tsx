import { RARIDADES, type Pet } from "../lib/tipos";
import { estiloInput } from "../lib/visual";

// <select> com os pets do catálogo agrupados por raridade (lendários primeiro)
export default function SeletorDePet({
  pets, valor, aoMudar, excluirIds = [], id,
}: { pets: Pet[]; valor: string; aoMudar: (v: string) => void; excluirIds?: number[]; id?: string }) {
  const grupos = [...RARIDADES].reverse();
  return (
    <select id={id} value={valor} onChange={(e) => aoMudar(e.target.value)} required className={estiloInput}>
      <option value="">Escolha um pet...</option>
      {grupos.map((raridade) => {
        const doGrupo = pets.filter((p) => p.raridade === raridade && !excluirIds.includes(p.id));
        if (doGrupo.length === 0) return null;
        return (
          <optgroup key={raridade} label={raridade}>
            {doGrupo.map((p) => (
              <option key={p.id} value={p.id}>{p.categoria === "Ovo" ? "🥚 " : ""}{p.nome}</option>
            ))}
          </optgroup>
        );
      })}
    </select>
  );
}
