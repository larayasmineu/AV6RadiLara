import type { ItemInventario } from "../lib/tipos";
import { COR_RARIDADE } from "../lib/visual";

const pill = "rounded-full px-2 py-0.5 text-xs font-semibold";

// raridade + idade + Neon / Mega Neon / Fly / Ride de um pet do inventário
export default function BadgesPet({ item }: { item: ItemInventario }) {
  return (
    <div className="flex flex-wrap gap-1">
      <span className={pill + " " + COR_RARIDADE[item.pet.raridade]}>{item.pet.raridade}</span>
      {item.pet.categoria === "Pet" && (
        <span className={pill + " bg-slate-100 text-slate-700"}>{item.idade}</span>
      )}
      {item.is_mega_neon && (
        <span className={pill + " bg-fuchsia-200 text-fuchsia-900"}>Mega Neon</span>
      )}
      {item.is_neon && <span className={pill + " bg-lime-200 text-lime-900"}>Neon</span>}
      {item.is_fly && <span className={pill + " bg-sky-100 text-sky-800"}>Fly</span>}
      {item.is_ride && <span className={pill + " bg-rose-100 text-rose-800"}>Ride</span>}
    </div>
  );
}
