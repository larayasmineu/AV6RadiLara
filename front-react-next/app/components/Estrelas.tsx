// exibe a nota média (ou "sem avaliações")
export default function Estrelas({ nota, total }: { nota: number | null; total?: number }) {
  if (nota === null) return <span className="text-gray-500">Sem avaliações</span>;
  return (
    <span className="font-semibold text-amber-600">
      ★ {nota.toFixed(1)}
      {total !== undefined && <span className="font-normal text-gray-500"> ({total})</span>}
    </span>
  );
}
