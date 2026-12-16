import { useRef, useState } from "react";
import { Btn } from "@/components/empire/ui";

type Props = { onFinish: (score: number, win: boolean) => void };

const DEPTH = 4;

function nib(path: string) {
  let hash = 2166136261;
  for (const mark of path) hash = Math.imul(hash ^ mark.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 4);
}

export function MerkleMaze({ onFinish }: Props) {
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const done = useRef(false);
  const [path, setPath] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState("Die letzte Ziffer unter 8 heißt links. Zurück geht nicht.");

  const start = () => {
    done.current = false;
    setMisses(0);
    setPath("");
    setNote("Die letzte Ziffer unter 8 heißt links. Zurück geht nicht.");
  };

  const step = (door: "L" | "R") => {
    if (path == null || done.current) return;
    const last = nib(path).slice(-1);
    const digit = Number.parseInt(last, 16);
    const correct = digit < 8 ? "L" : "R";
    if (door !== correct) {
      setMisses((count) => count + 1);
      setPath("");
      setNote("Sackgasse. Der Schnitt beginnt von vorn, zurück geht nicht.");
      return;
    }
    const next = `${path}${door}`;
    setPath(next);
    if (next.length >= DEPTH) {
      done.current = true;
      finishRef.current(Math.max(20, 100 - misses * 15), true);
      return;
    }
    setNote(`Gang ${next.length}. Hash ${nib(next)}.`);
  };

  const current = path == null ? "" : nib(path);

  return (
    <div className="grid gap-4">
      <p className="font-mono text-sm text-muted tabular-nums">
        {path == null ? "Schnitt zu" : `Hash ${current} · Gang ${path.length} / ${DEPTH}`}
      </p>
      {path == null ? (
        <Btn onClick={start}>Schnitt öffnen</Btn>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Btn onClick={() => step("L")}>Links</Btn>
          <Btn onClick={() => step("R")}>Rechts</Btn>
        </div>
      )}
      <p className="text-sm text-muted" aria-live="polite">{note}</p>
    </div>
  );
}
