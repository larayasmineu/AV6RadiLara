import type { Pet } from "../lib/tipos";
import { COR_AVATAR } from "../lib/visual";

// Se o pet tiver imagem_url usamos a imagem; senão, um círculo colorido
// pela raridade com as iniciais do nome.
export default function PetAvatar({ pet, tamanho = "md" }: { pet: Pet; tamanho?: "sm" | "md" | "lg" }) {
  const dimensao = tamanho === "lg" ? "h-24 w-24 text-3xl" : tamanho === "sm" ? "h-10 w-10 text-sm" : "h-16 w-16 text-xl";

  if (pet.imagem_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={pet.imagem_url} alt={pet.nome} className={"rounded-full object-cover " + dimensao} />;
  }

  const iniciais = pet.nome.split(" ").slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  return (
    <div aria-label={pet.nome}
      className={"flex shrink-0 items-center justify-center rounded-full font-bold text-white " + COR_AVATAR[pet.raridade] + " " + dimensao}>
      {pet.categoria === "Ovo" ? "🥚" : iniciais}
    </div>
  );
}
