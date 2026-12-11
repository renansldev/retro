import Link from "next/link";
import { edicaoAtual } from "@/data/retrospectiva";
import s from "./home.module.css";

export default function Home() {
  const edicao = edicaoAtual();
  return (
    <main className={s.home}>
      <p className={s.marca}>conectados</p>
      <Link className={s.link} href="/retrospectiva">
        <span className={s.rotulo}>Retrospectiva</span>
        <span className={s.ano}>{edicao.ano}</span>
        <span className={s.cta}>Rever o ano →</span>
      </Link>
    </main>
  );
}
