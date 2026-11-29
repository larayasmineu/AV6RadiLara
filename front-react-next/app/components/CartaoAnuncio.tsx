import Link from "next/link";
import type { Anuncio } from "../lib/tipos";
import { COR_STATUS, ROTULO_STATUS } from "../lib/visual";
import PetAvatar from "./PetAvatar";
import BadgesPet from "./BadgesPet";

export default function CartaoAnuncio({ anuncio }: { anuncio: Anuncio }) {
  const item = anuncio.pet_usuario;
  return (
    <Link href={"/anuncios/" + anuncio.id}
      className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md">
      <div className="flex items-start gap-3">
        <PetAvatar pet={item.pet} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-bold text-gray-900">{anuncio.titulo}</h3>
          <p className="truncate text-sm text-gray-600">{item.rotulo}</p>
        </div>
        {anuncio.status !== "Ativo" && (
          <span className={"rounded-full px-2 py-0.5 text-xs font-semibold " + COR_STATUS[anuncio.status]}>
            {ROTULO_STATUS[anuncio.status]}
          </span>
        )}
      </div>

      <BadgesPet item={item} />

      <div className="mt-auto flex items-center justify-between text-sm text-gray-600">
        <span>por <strong>{anuncio.anunciante.nome_usuario}</strong>
          {anuncio.anunciante.nota_media !== null && <> · ★ {anuncio.anunciante.nota_media.toFixed(1)}</>}
        </span>
        {anuncio.qtd_propostas_pendentes > 0 && (
          <span>{anuncio.qtd_propostas_pendentes} proposta(s)</span>
        )}
      </div>
    </Link>
  );
}
