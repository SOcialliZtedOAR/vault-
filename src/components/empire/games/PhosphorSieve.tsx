import { useRef, useState } from "react";
import { Btn } from "@/components/empire/ui";
import { cn } from "@/lib/cn";

type Props = { onFinish: (score: number, win: boolean) => void };

const PROBES = 5;

function hint(core: number, cell: number) {
  if (cell === core) return "Kern";
  const row = Math.floor(cell / 3) - Math.floor(core / 3);
  const col = (cell % 3) - (core % 3);
  if (row === 0) return col < 0 ? "rechts" : "links";
  if (col === 0) return row < 0 ? "unten" : "oben";
  return `${row < 0 ? "unten" : "oben"}, ${col < 0 ? "rechts" : "links"}`;
}

export function PhosphorSieve({ onFinish }: Props) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const done = useRef(false);
  const [core, setCore] = useState<number | null>(null);
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [left, setLeft] = useState(PROBES);

  const start = () => {
    done.current = false;
    setMarks({});
    setLeft(PROBES);
    setCore(Math.floor(Math.random() * 9));
  };

  const sift = (cell: number) => {
    if (core == null || done.current || marks[cell]) return;
    const nextLeft = left - 1;
    const side = hint(core, cell);
    setMarks((current) => ({ ...current, [cell]: side }));
    setLeft(nextLeft);
    if (cell === core) {
      done.current = true;
      finishRef.current(Math.max(20, 40 + nextLeft * 16), true);
      return;
    }
    if (nextLeft <= 0) {
      setCore(Math.floor(Math.random() * 9));
      setMarks({});
      setLeft(PROBES);
    }
  };

  return (
    <div className="grid gap-4">
      <p className="font-mono text-sm text-muted tabular-nums">
        {core == null ? "Sieb still" : `Sonden ${left}/${PROBES}`}
      </p>
      {core == null ? (
        <Btn onClick={start}>Sieb schütteln</Btn>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }, (_, cell) => (
            <button
              key={cell}
              type="button"
              disabled={marks[cell] != null}
              onClick={() => sift(cell)}
              className={cn(
                "min-h-14 rounded-md border font-mono text-xs",
                marks[cell] === "Kern" ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface",
              )}
            >
              {marks[cell] ?? "·"}
            </button>
          ))}
        </div>
      )}
      <p className="text-sm text-muted">Fünf Sonden. Jede Zelle sagt nur, in welcher Richtung der Kern sitzt.</p>
    </div>
  );
}
