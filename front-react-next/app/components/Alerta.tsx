// mensagem de sucesso (verde) ou erro (vermelha); some se o texto for vazio
export default function Alerta({ tipo, texto }: { tipo: "erro" | "ok"; texto: string }) {
  if (!texto) return null;
  const cor = tipo === "erro"
    ? "border-red-200 bg-red-50 text-red-700"
    : "border-green-200 bg-green-50 text-green-700";
  return (
    <p role={tipo === "erro" ? "alert" : "status"}
      className={"rounded-lg border px-4 py-2 font-medium " + cor}>
      {texto}
    </p>
  );
}
