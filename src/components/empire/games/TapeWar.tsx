import { useRef, useState } from "react";
import { Btn } from "@/components/empire/ui";

type Props = { onFinish: (score: number, win: boolean) => void };

const MASTER = [1, 2, 3, 4];

function mix() {
  const band = [1, 2, 3, 4];
  for (let index = band.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const left = band[index] ?? 1;
    const right = band[swap] ?? 1;
    band[index] = right;
    band[swap] = left;
  }
  if (band.every((tone, index) => tone === MASTER[index])) return [2, 1, 3, 4];
  return band;
}

export function TapeWar({ onFinish }: Props) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const done = useRef(false);
  const [band, setBand] = useState<number[] | null>(null);
  const [swaps, setSwaps] = useState(0);

  const start = () => {
    done.current = false;
    setSwaps(0);
    setBand(mix());
  };

  const trade = (index: number) => {
    if (!band || done.current || index >= band.length - 1) return;
    const next = band.slice();
    const left = next[index] ?? 1;
    const right = next[index + 1] ?? 1;
    next[index] = right;
    next[index + 1] = left;
    const used = swaps + 1;
    setBand(next);
    setSwaps(used);
    if (next.every((tone, toneIndex) => tone === MASTER[toneIndex])) {
      done.current = true;
      finishRef.current(Math.max(20, 120 - used * 12), true);
    }
  };

  return (
    <div className="grid gap-4">
      <p className="font-mono text-sm text-muted tabular-nums">
        Master 1 2 3 4{band ? ` · Tausche ${swaps}` : ""}
      </p>
      {band ? (
        <div className="grid grid-cols-4 gap-2">
          {band.map((tone, index) => (
            <button
              key={`${index}-${tone}`}
              type="button"
              onClick={() => trade(index)}
              disabled={index === band.length - 1}
              className="min-h-16 rounded-md border border-border bg-surface text-2xl font-extrabold tabular-nums"
            >
              {tone}
            </button>
          ))}
        </div>
      ) : (
        <Btn onClick={start}>Bänder einlegen</Btn>
      )}
      <p className="text-sm text-muted">
        Die rechte Kassette muss die Tonhöhen der linken treffen. Ein Tipp tauscht mit dem rechten Nachbarn.
      </p>
    </div>
  );
}
