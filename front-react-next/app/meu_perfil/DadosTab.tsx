'use client';

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { api, mensagemDeErro } from "../lib/api";
import { estiloBotao, estiloInput } from "../lib/visual";
import { useAuth } from "../components/AuthProvider";
import Alerta from "../components/Alerta";
import Estrelas from "../components/Estrelas";

export default function DadosTab() {
  const { usuario, recarregar } = useAuth();
  const [bio, setBio] = useState(usuario?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(usuario?.avatar_url ?? "");
  const [nick, setNick] = useState(usuario?.nick_roblox ?? "");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [salvando, setSalvando] = useState(false);

  if (!usuario) return null;

  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(""); setSucesso("");
    setSalvando(true);
    try {
      await api("/perfil", {
        metodo: "PUT",
        corpo: { bio: bio.trim() || null, avatar_url: avatarUrl.trim() || null, nick_roblox: nick.trim() },
      });
      await recarregar();
      setSucesso("Perfil atualizado!");
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900">Meus dados</h2>
      <Alerta tipo="erro" texto={erro} />
      <Alerta tipo="ok" texto={sucesso} />

      <p className="text-gray-700">
        <strong>{usuario.nome_usuario}</strong> · {usuario.email} · <Estrelas nota={usuario.nota_media} />
      </p>
      <Link href={"/perfil/" + usuario.id} className="self-start text-blue-600 underline">Ver meu perfil público</Link>

      <div>
        <label htmlFor="nick" className="mb-1 block font-medium">Nick do Roblox</label>
        <input id="nick" value={nick} onChange={(e) => setNick(e.target.value)} required maxLength={50}
          className={estiloInput} />
        <p className="mt-1 text-sm text-gray-500">Só é mostrado à outra pessoa depois que uma proposta é aceita.</p>
      </div>
      <div>
        <label htmlFor="bio" className="mb-1 block font-medium">Bio</label>
        <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} rows={3}
          className={estiloInput} />
      </div>
      <div>
        <label htmlFor="avatar" className="mb-1 block font-medium">URL do avatar (opcional)</label>
        <input id="avatar" type="url" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)}
          placeholder="https://..." className={estiloInput} />
      </div>
      <button type="submit" disabled={salvando} className={estiloBotao + " self-start"}>
        {salvando ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
