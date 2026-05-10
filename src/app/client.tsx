"use client";

import { useEffect, useRef, useState } from "react";

type Voice = {
  who_en: string;
  who_zh: string;
  spoken_en: string;
  spoken_zh: string;
  thought_en: string;
  thought_zh: string;
};

type Result = {
  scene_title_en: string;
  scene_title_zh: string;
  tone_en: string;
  tone_zh: string;
  voices: Voice[];
  the_silence_en: string;
  the_silence_zh: string;
  share_caption_en: string;
  share_caption_zh: string;
};

type Lang = "en" | "zh";

const SAMPLES: { en: string; zh: string; label_en: string; label_zh: string }[] = [
  {
    label_en: "the dinner",
    label_zh: "那场饭局",
    en: "Six of us at a Sunday dinner. My ex is here with someone new. They're polite but no one looks anyone in the eye. The host keeps refilling wine.",
    zh: "周日饭局，六个人。我的前任带新欢来了。大家都很客气，没人对视。主人一直在添酒。",
  },
  {
    label_en: "the meeting",
    label_zh: "那次开会",
    en: "Our team meeting after the layoffs were announced. The manager is performing optimism. Two of us know our names are on the list.",
    zh: "裁员公布后的团队会议。经理表演着乐观。我们两个人知道自己名字在名单上。",
  },
  {
    label_en: "the goodbye",
    label_zh: "那次告别",
    en: "The airport. They're flying out for a year abroad. We agreed to stay friends but neither of us has stopped looking at each other.",
    zh: "机场。Ta 要出国一年。我们说好做朋友，可两个人没人移开过眼睛。",
  },
];

export default function Client() {
  const [lang, setLang] = useState<Lang>("en");
  const [scene, setScene] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-lang", lang);
    }
  }, [lang]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("inner-monologue:last");
      if (saved) {
        const { result: r } = JSON.parse(saved);
        if (r) setResult(r);
      }
      const savedLang = localStorage.getItem("inner-monologue:lang") as Lang | null;
      if (savedLang === "zh" || savedLang === "en") setLang(savedLang);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("inner-monologue:lang", lang);
    } catch {}
  }, [lang]);

  async function generate() {
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scene }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data);
      try {
        localStorage.setItem(
          "inner-monologue:last",
          JSON.stringify({ result: data, at: Date.now() })
        );
      } catch {}
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed.");
    } finally {
      setLoading(false);
    }
  }

  function loadSample(idx: number) {
    setScene(lang === "zh" ? SAMPLES[idx].zh : SAMPLES[idx].en);
  }

  function copyShare() {
    if (!result) return;
    const caption =
      lang === "zh" ? result.share_caption_zh : result.share_caption_en;
    const url = "https://inner-monologue.psyverse.fun";
    navigator.clipboard?.writeText(
      lang === "zh" ? `${caption}\n\n${url}` : `${caption}\n\n${url}`
    );
  }

  return (
    <main className="relative min-h-screen z-10">
      {/* nav */}
      <nav className="flex items-center justify-between px-6 sm:px-10 py-6">
        <div className="flex items-center gap-3">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: "#8a6aff", boxShadow: "0 0 14px #8a6aff" }}
          />
          <div className="serif text-xl tracking-tight">
            <span lang="en">Inner Monologue</span>
            <span lang="zh">心声</span>
          </div>
        </div>
        <button
          className="btn-ghost mono"
          onClick={() => setLang(lang === "en" ? "zh" : "en")}
        >
          {lang === "en" ? "中文" : "EN"}
        </button>
      </nav>

      {/* hero */}
      <section className="px-6 sm:px-10 pt-10 sm:pt-20 pb-14 max-w-3xl mx-auto">
        <div className="text-[0.62rem] uppercase tracking-[0.22em] text-violet mono mb-6">
          <span lang="en">— what nobody is saying out loud</span>
          <span lang="zh">— 没人说出口的那一层</span>
        </div>
        <h1 className="serif text-5xl sm:text-7xl leading-[0.96] tracking-tight text-balance">
          <span lang="en">
            What was <i>everyone</i><br />really thinking?
          </span>
          <span lang="zh">
            那一刻，<br />每个人在想什么？
          </span>
        </h1>
        <p className="mt-8 text-lg sm:text-xl text-smoke leading-relaxed max-w-xl text-balance">
          <span lang="en">
            Describe a moment — a dinner, a meeting, a goodbye. We&apos;ll write
            the inner monologue of every person in the room. The thoughts they
            would never say out loud.
          </span>
          <span lang="zh">
            描述一个瞬间——一顿饭，一次会议，一场告别。
            我们会写出每个人脑子里那句没说出口的话。
          </span>
        </p>
      </section>

      {/* paste box */}
      <section className="px-6 sm:px-10 pb-20 max-w-3xl mx-auto">
        <div className="rounded-3xl bg-white/[0.02] border border-white/[0.07] p-5 sm:p-7 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs uppercase tracking-[0.16em] text-smoke mono">
              <span lang="en">Describe the moment</span>
              <span lang="zh">描述这个瞬间</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {SAMPLES.map((s, i) => (
                <button
                  key={i}
                  onClick={() => loadSample(i)}
                  className="text-[0.7rem] text-violet2 hover:text-violet mono"
                >
                  <span lang="en">{s.label_en}</span>
                  <span lang="zh">{s.label_zh}</span>
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={scene}
            onChange={(e) => setScene(e.target.value)}
            placeholder={
              lang === "zh"
                ? "例：周日饭局，六个人。我的前任带新欢来了..."
                : "e.g. Six of us at a Sunday dinner. My ex is here with someone new..."
            }
            rows={6}
            className="w-full bg-transparent text-bone resize-none outline-none text-[0.95rem] leading-relaxed placeholder:text-white/20"
          />
          {error && (
            <div className="mt-4 text-xs text-violet2 mono">{error}</div>
          )}
          <div className="mt-6 flex items-center justify-between gap-4 flex-wrap">
            <div className="text-[0.65rem] text-smoke mono">
              <span lang="en">private — never stored</span>
              <span lang="zh">隐私 · 不留存</span>
            </div>
            <button
              onClick={generate}
              disabled={loading || scene.trim().length < 12}
              className="btn-primary"
            >
              {loading ? (
                <>
                  <span lang="en">listening…</span>
                  <span lang="zh">倾听中…</span>
                </>
              ) : (
                <>
                  <span lang="en">Hear the room</span>
                  <span lang="zh">听见这个房间</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* result */}
      {result && (
        <section
          ref={resultRef}
          className="px-6 sm:px-10 pb-32 max-w-3xl mx-auto animate-rise"
        >
          {/* scene header */}
          <div className="rounded-3xl bg-gradient-to-b from-[#15103a] to-[#0a0814] border border-violet/20 p-7 sm:p-10 glow-violet relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet/30 blur-3xl animate-breathe" />
            <div className="relative">
              <div className="text-[0.6rem] uppercase tracking-[0.22em] text-violet2 mono mb-3">
                <span lang="en">the scene</span>
                <span lang="zh">场景</span>
              </div>
              <h2 className="serif text-3xl sm:text-5xl leading-tight text-bone">
                <span lang="en">{result.scene_title_en}</span>
                <span lang="zh">{result.scene_title_zh}</span>
              </h2>
              <p className="mt-4 text-base sm:text-lg text-mist italic serif">
                <span lang="en">{result.tone_en}</span>
                <span lang="zh">{result.tone_zh}</span>
              </p>
            </div>
          </div>

          {/* voices */}
          <div className="mt-8 space-y-7">
            {result.voices?.map((v, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white/[0.02] border border-white/[0.06] p-6"
              >
                <div className="text-[0.65rem] uppercase tracking-[0.18em] text-violet2 mono mb-4">
                  <span lang="en">{v.who_en}</span>
                  <span lang="zh">{v.who_zh}</span>
                </div>

                <div className="mb-2 text-[0.6rem] uppercase tracking-[0.14em] text-smoke mono">
                  <span lang="en">said aloud</span>
                  <span lang="zh">说出口</span>
                </div>
                <div className="spoken">
                  <span lang="en">&ldquo;{v.spoken_en}&rdquo;</span>
                  <span lang="zh">「{v.spoken_zh}」</span>
                </div>

                <div className="mt-5 mb-2 text-[0.6rem] uppercase tracking-[0.14em] text-violet mono">
                  <span lang="en">but inside</span>
                  <span lang="zh">但心里</span>
                </div>
                <div className="thought">
                  <span lang="en">{v.thought_en}</span>
                  <span lang="zh">{v.thought_zh}</span>
                </div>
              </div>
            ))}
          </div>

          {/* the silence */}
          <div className="mt-10 rounded-2xl bg-gradient-to-br from-violet/10 to-transparent border border-violet/30 p-7">
            <div className="text-[0.6rem] uppercase tracking-[0.22em] text-violet mono mb-3">
              <span lang="en">the silence binding them</span>
              <span lang="zh">把他们拴在一起的沉默</span>
            </div>
            <p className="serif italic text-2xl leading-snug text-bone text-balance">
              <span lang="en">{result.the_silence_en}</span>
              <span lang="zh">{result.the_silence_zh}</span>
            </p>
          </div>

          {/* share */}
          <div className="mt-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 flex items-center justify-between flex-wrap gap-4">
            <div className="serif italic text-base text-mist max-w-md">
              <span lang="en">&ldquo;{result.share_caption_en}&rdquo;</span>
              <span lang="zh">「{result.share_caption_zh}」</span>
            </div>
            <button onClick={copyShare} className="btn-ghost">
              <span lang="en">copy share line</span>
              <span lang="zh">复制分享文案</span>
            </button>
          </div>

          <p className="mt-10 text-center text-[0.7rem] text-smoke mono leading-relaxed">
            <span lang="en">
              not a transcript. an honest guess at the part nobody says.
            </span>
            <span lang="zh">不是真实记录，是对那一层没说出口的诚实猜测。</span>
          </p>
        </section>
      )}

      {/* footer */}
      <footer className="px-6 sm:px-10 py-12 border-t border-white/[0.05] text-xs text-smoke">
        <div className="max-w-3xl mx-auto flex justify-between flex-wrap gap-3">
          <div>
            <span lang="en">Part of </span>
            <span lang="zh">隶属于 </span>
            <a className="text-violet2 hover:underline" href="https://psyverse.fun">
              Psyverse
            </a>
          </div>
          <div className="mono opacity-60">© 2026 Gewenbo</div>
        </div>
      </footer>
    </main>
  );
}
