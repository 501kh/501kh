import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, CloudRain, Sparkles } from "lucide-react";
import { Stage } from "./components/Stage";
import { ControlPanel, PresetBar } from "./components/ControlPanel";
import { Timeline } from "./components/Timeline";
import { MicroLab } from "./components/MicroLab";
import { SectionTitle } from "./components/ui";
import { PRESET_ICONS } from "./components/icons";
import { BIG_FACTS, PRESETS, RAIN_TYPES } from "./data/content";
import { DEFAULT_PARAMS, EMPTY_STATS, type Params, type SimStats } from "./sim/types";
import { RainAudio } from "./sim/audio";
import { cn } from "./utils/cn";

export default function App() {
  const [params, setParamsState] = useState<Params>(DEFAULT_PARAMS);
  const [stats, setStats] = useState<SimStats>(EMPTY_STATS);
  const [stage, setStage] = useState(4);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const audio = useMemo(() => new RainAudio(), []);
  const stageRef = useRef<HTMLDivElement>(null);

  const setParams = useCallback((fn: (p: Params) => Params) => {
    setParamsState((p) => {
      const n = fn(p);
      // chỉnh tay → bỏ đánh dấu preset (trừ khi chỉ đổi tốc độ / tạm dừng / chú thích)
      if (
        n.temperature !== p.temperature ||
        n.humidity !== p.humidity ||
        n.wind !== p.wind ||
        n.aerosol !== p.aerosol ||
        n.mountain !== p.mountain ||
        n.storm !== p.storm
      )
        setActivePreset(null);
      return n;
    });
  }, []);

  const applyPreset = useCallback((id: string) => {
    const pr = PRESETS.find((p) => p.id === id);
    if (!pr) return;
    setParamsState((p) => ({ ...p, ...pr.params }));
    setActivePreset(id);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((on) => {
      if (on) void audio.stop();
      else void audio.start();
      return !on;
    });
  }, [audio]);

  useEffect(() => () => void audio.stop(), [audio]);

  const tryRainType = (presetId: string) => {
    applyPreset(presetId);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* nền khí quyển */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_15%_-10%,rgba(37,99,235,0.28),transparent_60%),radial-gradient(900px_500px_at_95%_10%,rgba(99,102,241,0.2),transparent_60%),radial-gradient(900px_600px_at_50%_110%,rgba(14,165,233,0.14),transparent_60%)]" />
        <div className="absolute inset-0 bg-[#050b18] opacity-60" />
      </div>

      {/* header */}
      <header className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 pb-2 pt-5 sm:px-6 sm:pt-7">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 shadow-lg shadow-blue-600/40">
            <CloudRain size={22} className="text-white" />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#050b18]" />
          </div>
          <div className="leading-tight">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-300/80">Mô phỏng thời gian thực</div>
            <div className="text-base font-bold text-white sm:text-lg">Mưa hình thành như thế nào?</div>
          </div>
        </div>
        <a
          href="#kinh-hien-vi"
          className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 sm:flex"
        >
          <Sparkles size={14} className="text-amber-300" /> Xem bên trong một đám mây
        </a>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 pb-24 sm:px-6">
        {/* hero */}
        <section className="pb-5 pt-4 sm:pt-6">
          <h1 className="max-w-5xl text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
            Từ một giọt nước biển đến{" "}
            <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-300 bg-clip-text text-transparent">
              cơn mưa trút xuống
            </span>
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
            Quan sát toàn bộ chu trình: nước bốc hơi, bay lên và lạnh đi, ngưng tụ trên hạt bụi, tụ thành mây rồi rơi xuống
            thành mưa. Hãy thay đổi nhiệt độ, độ ẩm, gió, địa hình… và xem thời tiết phản ứng ngay lập tức.
          </p>
        </section>

        {/* stage + controls */}
        <section ref={stageRef} className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            <Stage
              params={params}
              setParams={setParams}
              stats={stats}
              onStats={setStats}
              audio={audio}
              soundOn={soundOn}
              onToggleSound={toggleSound}
              focusStage={stage}
            />
            <PresetBar activePreset={activePreset} onPreset={applyPreset} />
          </div>
          <ControlPanel params={params} setParams={setParams} />
        </section>

        {/* timeline */}
        <section className="mt-12 sm:mt-16">
          <SectionTitle
            eyebrow="Sáu giai đoạn"
            title="Chu trình hình thành mưa"
            sub="Mỗi thẻ phát sáng khi giai đoạn đó đang thực sự diễn ra trong cảnh mô phỏng. Bấm vào để đọc chi tiết và xem số liệu trực tiếp."
            className="mb-6"
          />
          <Timeline stats={stats} params={params} selected={stage} onSelect={setStage} />
        </section>

        {/* micro lab */}
        <section id="kinh-hien-vi" className="mt-14 scroll-mt-6 sm:mt-20">
          <SectionTitle
            eyebrow="Kính hiển vi"
            title="Phóng to vào bên trong đám mây"
            sub="Điều gì xảy ra ở quy mô của một giọt nước? Ba mô phỏng nhỏ dưới đây giải thích cách hơi nước thành giọt mây và giọt mây thành giọt mưa."
            className="mb-6"
          />
          <MicroLab coldProcess={stats.coldProcess} />
        </section>

        {/* rain types */}
        <section className="mt-14 sm:mt-20">
          <SectionTitle
            eyebrow="Các kiểu mưa"
            title="Vì sao mưa lại khác nhau?"
            sub="Điểm chung là không khí ẩm bị nâng lên và lạnh đi. Điều khác nhau là cái gì nâng nó lên."
            className="mb-6"
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {RAIN_TYPES.map((t) => (
              <article
                key={t.title}
                className={cn("glass group relative flex flex-col overflow-hidden rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1")}
              >
                <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80", t.grad)} />
                <div className="relative flex flex-1 flex-col">
                  {(() => {
                    const { Icon, grad } = PRESET_ICONS[t.presetId];
                    return (
                      <div
                        className={cn(
                          "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
                          grad,
                        )}
                      >
                        <Icon size={24} />
                      </div>
                    );
                  })()}
                  <h3 className="mt-3 text-lg font-bold text-white">{t.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-300">{t.body}</p>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-400">
                    {t.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sky-300" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => tryRainType(t.presetId)}
                    className="mt-5 inline-flex items-center justify-center gap-2 self-start rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    <ArrowDown size={14} className="rotate-180" /> Thử trong mô phỏng
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* big facts */}
        <section className="mt-14 sm:mt-20">
          <div className="glass grid gap-px overflow-hidden rounded-3xl bg-white/5 sm:grid-cols-2 lg:grid-cols-4">
            {BIG_FACTS.map((f) => (
              <div key={f.value} className="bg-[#07101f]/80 p-6">
                <div className="bg-gradient-to-r from-sky-200 to-indigo-300 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl">
                  {f.value}
                </div>
                <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300/70">{f.unit}</div>
                <div className="mt-2 text-sm leading-snug text-slate-400">{f.text}</div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-14 border-t border-white/10 pt-6 text-center text-xs leading-relaxed text-slate-500">
          Mô phỏng mang tính minh họa giáo dục: tỉ lệ không gian, thời gian và số liệu đã được đơn giản hoá để dễ quan sát.
          <br />
          Tham khảo: chu trình nước (USGS), vật lý mây & mưa (collision–coalescence, Bergeron–Findeisen).
        </footer>
      </main>
    </div>
  );
}
