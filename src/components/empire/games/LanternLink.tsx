import { useRef, useState } from "react";
import { Btn } from "@/components/empire/ui";
import { cn } from "@/lib/cn";

type Props = { onFinish: (score: number, win: boolean) => void };

const ORDER = [1, 2, 3, 4];

export function LanternLink({ onFinish }: Props) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const done = useRef(false);
  const [live, setLive] = useState(false);
  const [step, setStep] = useState(0);
  const [misses, setMisses] = useState(0);

  const start = () => {
    done.current = false;
    setStep(0);
    setMisses(0);
    setLive(true);
  };

  const light = (lantern: number) => {
    if (!live || done.current) return;
    if (lantern !== ORDER[step]) {
      setMisses((count) => count + 1);
      setStep(0);
      return;
    }
    const next = step + 1;
    setStep(next);
    if (next >= ORDER.length) {
      done.current = true;
      finishRef.current(Math.max(20, 100 - misses * 15), true);
    }
  };

  return (
    <div className="grid gap-4">
      <p className="font-mono text-sm text-muted tabular-nums">
        Kabel {Math.min(step + (live ? 1 : 0), 4)} / 4{live ? ` · Irrlichter ${misses}` : ""}
      </p>
      {live ? (
        <div className="grid grid-cols-4 gap-2">
          {ORDER.map((lantern) => (
            <button
              key={lantern}
              type="button"
              onClick={() => light(lantern)}
              className={cn(
                "min-h-16 rounded-md border text-lg font-extrabold",
                lantern <= step ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface",
              )}
            >
              {lantern}
            </button>
          ))}
        </div>
      ) : (
        <Btn onClick={start}>Kabel legen</Btn>
      )}
      <p className="text-sm text-muted">Vier Laternen, ein Kabel. Zünde sie in der Reihenfolge 1, 2, 3, 4. Ein Fehlgriff löscht die Reihe.</p>
    </div>
  );
}
