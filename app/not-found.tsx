import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap nf">
      <p className="mono nf-cmd">
        <span className="p">$</span> ls ./repos — 404
      </p>
      <h1>没有这个仓库</h1>
      <p className="nf-sub">它可能改了名字、被归档，或者从来没有存在过。</p>
      <Link className="btn primary" href="/">
        ← 回到 Registry
      </Link>
    </main>
  );
}