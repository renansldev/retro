"use client";

import type { Slide } from "@/lib/retrospectiva/slides";
import { fraseTotalMusicas, rotuloMetrica } from "@/lib/retrospectiva/slides";
import { contagem, creditoFaixa, formatarNumero, listaNatural, plural } from "@/lib/retrospectiva/format";
import { Compartilhar } from "./Compartilhar";
import { Conexao, Equalizador, Foto, MidiaMiniatura, Numero, Sobretitulo, atraso, chaveMidia } from "./Pecas";
import s from "./retrospectiva.module.css";

type Props<T extends Slide["tipo"]> = {
  slide: Extract<Slide, { tipo: T }>;
  onAvancar: () => void;
  onReiniciar: () => void;
};

/* ---------------------------------------------------------------- 1. Abertura */

export function TelaAbertura({ slide, onAvancar }: Props<"abertura">) {
  const temFotos = slide.fotos.length > 0;
  return (
    <div className={`${s.tela} ${s.telaAbertura}`}>
      {temFotos ? (
        <div className={s.montagem} data-qtd={slide.fotos.length}>
          {slide.fotos.map((foto, i) => (
            <Foto
              key={chaveMidia(foto)}
              foto={foto}
              prioridade={i === 0}
              className={`${s.montagemFoto} ${s.revelaFoto}`}
              style={{ ...atraso(150 + i * 260), "--n": i } as React.CSSProperties}
              sizes="(min-width: 768px) 220px, 42vw"
            />
          ))}
        </div>
      ) : (
        <Conexao className={`${s.aberturaConexao} ${s.revela}`} pontos={4} />
      )}

      <div className={s.aberturaTexto}>
        <h1 className={`${s.aberturaFrase} ${s.revela}`} style={atraso(temFotos ? 900 : 200)}>
          Essa é a sua retrospectiva do Conectados.
        </h1>
        <p className={`${s.ano} ${s.revela}`} style={atraso(temFotos ? 1150 : 450)}>
          {slide.ano}
        </p>
        <div className={s.revela} style={atraso(temFotos ? 1400 : 700)}>
          <button type="button" className={s.botaoPrimario} onClick={onAvancar}>
            Rever o ano
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 2. Encontros */

export function TelaEncontros({ slide }: Props<"encontros">) {
  const passo = 650;
  return (
    <div className={`${s.tela} ${s.telaEncontros}`}>
      <h2 className={`${s.tituloCapitulo} ${s.revela}`}>{slide.titulo}</h2>
      <ul className={s.listaNumeros} data-qtd={slide.metricas.length}>
        {slide.metricas.map((m, i) => {
          return (
            <li key={m.chave} className={`${s.itemNumero} ${s.revela}`} style={atraso(500 + i * passo)}>
              <p className={s.itemNumeroTexto}>
                {typeof m.valor === "number" ? (
                  <Numero valor={m.valor} atrasoMs={500 + i * passo} className={s.numeroGrande} />
                ) : (
                  <span className={`${s.numeroGrande} ${s.numeroPalavra}`}>{m.valor}</span>
                )}
                <span className={s.numeroRotulo}>{rotuloMetrica(m)}</span>
                {m.detalhe && <span className={s.numeroDetalhe}>{listaNatural(m.detalhe)}</span>}
              </p>
              {m.midias && (
                <div className={s.itemMidias} data-qtd={m.midias.length}>
                  {m.midias.map((md) => (
                    <MidiaMiniatura key={chaveMidia(md)} midia={md} className={s.itemMidia} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- 3. Viagens */

export function TelaKm({ slide }: Props<"km">) {
  return (
    <div className={`${s.tela} ${s.telaKm}`}>
      <Sobretitulo>{slide.titulo}</Sobretitulo>
      <h2 className={s.kmFrase}>
        <span className={`${s.kmAntes} ${s.revela}`} style={atraso(300)}>
          Percorremos
        </span>
        <span className={`${s.kmNumero} ${s.revela}`} style={atraso(600)}>
          <Numero valor={slide.km} atrasoMs={600} />
          <span className={s.kmUnidade}>km</span>
        </span>
      </h2>
      <svg className={s.estrada} viewBox="0 0 320 160" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <path
          className={s.estradaBase}
          d="M -10 130 C 60 130, 80 40, 160 70 S 260 140, 330 30"
        />
        <path
          className={s.estradaLinha}
          pathLength={1}
          d="M -10 130 C 60 130, 80 40, 160 70 S 260 140, 330 30"
        />
      </svg>
    </div>
  );
}

export function TelaCidades({ slide }: Props<"cidades">) {
  const n = slide.cidades.length;
  const base = slide.titulo ? 500 : 200;
  return (
    <div className={`${s.tela} ${s.telaCidades}`}>
      {slide.titulo && <Sobretitulo>{slide.titulo}</Sobretitulo>}
      <h2 className={`${s.cidadesFrase} ${s.revela}`} style={atraso(base - 200)}>
        Estivemos em{" "}
        <strong className={s.destaque}>
          {formatarNumero(n)} {plural(n, "cidade", "cidades")}
        </strong>
      </h2>
      <ol className={s.percurso} style={{ "--qtd": n } as React.CSSProperties}>
        {slide.cidades.map((c, i) => (
          <li key={c.nome} className={s.parada}>
            <span className={`${s.paradaPonto} ${s.revela}`} style={atraso(base + i * 900)} aria-hidden="true" />
            {i < n - 1 && (
              <span className={s.paradaLinha} style={atraso(base + 250 + i * 900)} aria-hidden="true" />
            )}
            <div className={`${s.paradaConteudo} ${s.revela}`} style={atraso(base + 100 + i * 900)}>
              <span className={s.paradaTexto}>
                <span className={s.paradaNome}>{c.nome}</span>
                {typeof c.visitas === "number" && c.visitas > 1 && (
                  <span className={s.paradaVisitas}>{formatarNumero(c.visitas)} viagens</span>
                )}
              </span>
              {c.foto && (
                <MidiaMiniatura
                  midia={c.foto}
                  className={`${s.paradaFoto} ${i % 2 ? s.inclinaDireita : s.inclinaEsquerda}`}
                  sizes="(min-width: 768px) 180px, 38vw"
                />
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------------------------------------------------------------- 4. Louvor */

export function TelaMusicasTotal({ slide }: Props<"musicas-total">) {
  const f = fraseTotalMusicas(slide.total, slide.representa);
  return (
    <div className={`${s.tela} ${s.telaMusicas}`}>
      <Sobretitulo>{slide.titulo}</Sobretitulo>
      <div className={`${s.musicasTopo} ${slide.foto ? s.comDisco : ""}`}>
        <h2 className={s.musicasFrase}>
          <span className={`${s.musicasAntes} ${s.revela}`} style={atraso(300)}>
            {f.antes}
          </span>
          <span className={`${s.musicasNumero} ${s.revela}`} style={atraso(600)}>
            <Numero valor={slide.total} atrasoMs={600} />
          </span>
          <span className={`${s.musicasDepois} ${s.revela}`} style={atraso(900)}>
            {f.depois}
          </span>
        </h2>
        {slide.foto && (
          <div className={`${s.disco} ${s.revelaFoto}`} style={atraso(200)}>
            <span className={s.ondas} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <MidiaMiniatura midia={slide.foto} className={s.discoFoto} sizes="(min-width: 768px) 170px, 40vw" />
          </div>
        )}
      </div>
      {!slide.foto && (
        <div className={`${s.ondas} ${s.ondasFundo}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      )}
      {f.nota && (
        <p className={`${s.nota} ${s.revela}`} style={atraso(1200)}>
          {f.nota}
        </p>
      )}
      <Equalizador className={s.revela} />
    </div>
  );
}

export function TelaRanking({ slide }: Props<"ranking">) {
  const n = slide.faixas.length;
  const passo = 700;
  // Revela da última colocada até a primeira; a 1ª ganha uma pausa a mais.
  const atrasoDe = (posicao: number) => 400 + (n - posicao) * passo + (posicao === 1 ? 500 : 0);
  return (
    <div className={`${s.tela} ${s.telaRanking}`}>
      <h2 className={`${s.tituloCapitulo} ${s.tituloRanking} ${s.revela}`}>{slide.titulo}</h2>
      <ol className={s.ranking}>
        {slide.faixas.map((f) => {
          const credito = creditoFaixa(f);
          const execucoes =
            slide.porExecucoes && typeof f.execucoes === "number"
              ? `tocada ${formatarNumero(f.execucoes)} ${plural(f.execucoes, "vez", "vezes")}`
              : "";
          const primeira = f.posicao === 1;
          return (
            <li
              key={`${f.posicao}-${f.titulo}`}
              className={`${s.faixa} ${primeira ? s.faixaPrimeira : ""} ${primeira ? s.revelaDestaque : s.revela}`}
              style={atraso(atrasoDe(f.posicao))}
            >
              <span className={s.faixaPosicao} aria-hidden="true">
                {f.posicao}
              </span>
              <span className={s.srOnly}>{f.posicao}º lugar: </span>
              <span className={s.faixaInfo}>
                <span className={s.faixaTitulo}>{f.titulo}</span>
                {(credito || execucoes) && (
                  <span className={s.faixaCredito}>
                    {credito}
                    {credito && execucoes && " · "}
                    {execucoes && <span className={s.faixaExecucoes}>{execucoes}</span>}
                  </span>
                )}
              </span>
              {primeira && <Equalizador barras={5} className={s.faixaEq} />}
            </li>
          );
        })}
      </ol>
      {slide.playlistUrl && (
        <div className={s.revela} style={atraso(atrasoDe(1) + 600)}>
          <a className={s.botaoSecundario} href={slide.playlistUrl} target="_blank" rel="noopener noreferrer">
            Ouvir a playlist
            <span className={s.srOnly}> (abre em nova aba)</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- 5. Encerramento */

export function TelaObrigado({ slide }: Props<"obrigado">) {
  return (
    <div className={`${s.tela} ${s.telaObrigado} ${slide.foto ? s.comFoto : ""}`}>
      {slide.foto && (
        <Foto foto={slide.foto} className={`${s.obrigadoFoto} ${s.revelaFoto}`} sizes="(min-width: 768px) 480px, 100vw" />
      )}
      <div className={s.obrigadoTexto}>
        <Conexao className={`${s.obrigadoConexao} ${s.revela}`} pontos={3} />
        <h2 className={`${s.obrigadoFrase} ${s.revela}`} style={atraso(300)}>
          Obrigado por viver esse ano com a gente.
        </h2>
        <p className={`${s.obrigadoAssinatura} ${s.revela}`} style={atraso(700)}>
          Conectados · {slide.ano}
        </p>
      </div>
    </div>
  );
}

export function TelaResumo({ slide, onReiniciar }: Props<"resumo">) {
  const r = slide.resumo;
  const temViagem = r.km !== null || r.cidades.length > 0;
  return (
    <div className={`${s.tela} ${s.telaResumo}`}>
      <h2 className={`${s.srOnly}`}>Resumo do ano</h2>
      <article className={`${s.card} ${s.revela}`} aria-label={`Resumo da retrospectiva Conectados ${r.ano}`}>
        {r.foto && <Foto foto={r.foto} className={s.cardFoto} sizes="(min-width: 768px) 440px, 92vw" />}
        <header className={s.cardTopo}>
          <span className={s.cardMarca}>Conectados</span>
          <span className={s.cardAno}>{r.ano}</span>
        </header>

        {r.metricas.length > 0 && (
          <ul className={s.cardMetricas}>
            {r.metricas.map((m) => (
              <li key={m.chave}>
                <strong>
                  {typeof m.valor === "number" ? (
                    formatarNumero(m.valor)
                  ) : (
                    <span className={s.cardPalavra}>{m.valor}</span>
                  )}
                </strong>
                <span>{rotuloMetrica(m)}</span>
              </li>
            ))}
          </ul>
        )}

        {temViagem && (
          <div className={s.cardViagem}>
            {r.km !== null && (
              <p>
                <strong>{formatarNumero(r.km)} km</strong>
                <span>percorridos</span>
              </p>
            )}
            {r.cidades.length > 0 && (
              <p>
                <strong>{contagem(r.cidades.length, "cidade", "cidades")}</strong>
                <span>{r.cidades.join(" · ")}</span>
              </p>
            )}
          </div>
        )}

        {r.primeiraMusica && (
          <div className={s.cardMusica}>
            <Equalizador barras={4} className={s.cardEq} />
            <p>
              <span className={s.cardRotulo}>Nº 1 do ano</span>
              <strong>{r.primeiraMusica.titulo}</strong>
              {creditoFaixa(r.primeiraMusica) && <span>{creditoFaixa(r.primeiraMusica)}</span>}
            </p>
          </div>
        )}
      </article>

      <div className={`${s.acoes} ${s.revela}`} style={atraso(400)}>
        <Compartilhar ano={r.ano} />
        <button type="button" className={s.botaoSecundario} onClick={onReiniciar}>
          <span aria-hidden="true">↺</span>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
