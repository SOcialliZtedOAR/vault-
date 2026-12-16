import { useRef, useState } from "react";
import { Btn } from "@/components/empire/ui";

type Props = { onFinish: (score: number, win: boolean) => void };

const READS = 6;

function secretPins() {
  return [0, 1, 2].map(() => Math.floor(Math.random() * 3));
}

export function SectorZero({ onFinish }: Props) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const done = useRef(false);
  const [secret, setSecret] = useState<number[] | null>(null);
  const [pins, setPins] = useState([0, 0, 0]);
  const [left, setLeft] = useState(READS);
  const [hits, setHits] = useState<number | null>(null);

  const start = () => {
    done.current = false;
    setPins([0, 0, 0]);
    setLeft(READS);
    setHits(null);
    setSecret(secretPins());
  };

  const turn = (index: number) => {
    if (!secret || done.current) return;
    setPins((current) => current.map((value, pin) => (pin === index ? (value + 1) % 3 : value)));
  };

  const read = () => {
    if (!secret || done.current) return;
    const nextHits = pins.filter((value, index) => value === secret[index]).length;
    const nextLeft = left - 1;
    setHits(nextHits);
    setLeft(nextLeft);
    if (nextHits === 3) {
      done.current = true;
      finishRef.current(Math.max(20, 30 + nextLeft * 12), true);
      return;
    }
    if (nextLeft <= 0) start();
  };

  return (
    <div className="grid gap-4">
      <p className="font-mono text-sm text-muted tabular-nums">
        {secret ? `Ablesungen ${left}/${READS}${hits != null ? ` · zuletzt ${hits}/3` : ""}` : "Presse still"}
      </p>
      {secret ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            {pins.map((value, index) => (
              <button
                key={index}
                type="button"
                onClick={() => turn(index)}
                className="min-h-16 rounded-md border border-border bg-surface text-2xl font-extrabold tabular-nums"
              >
                {value}
              </button>
            ))}
          </div>
          <Btn onClick={read}>Ablesen</Btn>
        </>
      ) : (
        <Btn onClick={start}>Presse starten</Btn>
      )}
      <p className="text-sm text-muted">Drei Stifte, ein Kontakt. Die Presse nennt nur, wie viele sitzen, nicht welche.</p>
    </div>
  );
}
