import type { ItemInventario } from "../lib/tipos";
import PetAvatar from "./PetAvatar";
import BadgesPet from "./BadgesPet";

// linha compacta: avatar + nome (com Neon/Fly/Ride) + selos
export default function CartaoPetMini({ item }: { item: ItemInventario }) {
  return (
    <div className="flex items-center gap-3">
      <PetAvatar pet={item.pet} tamanho="sm" />
      <div className="min-w-0">
        <p className="truncate font-semibold text-gray-900">{item.rotulo}</p>
        <BadgesPet item={item} />
      </div>
    </div>
  );
}
