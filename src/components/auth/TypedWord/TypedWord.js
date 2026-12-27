"use client";

import { useEffect, useState } from "react";
import styles from "./TypedWord.module.css";

const WORDS = ["estudo", "trabalho", "projeto"];
const LAST = WORDS[WORDS.length - 1];

const START_MS = 300;
const TYPE_MS = 60;
const ERASE_MS = 30;
const HOLD_MS = 800;

// Digita as palavras em sequência, sem parar: depois da última, volta à primeira.
// Com "reduzir movimento" ligado, fica parada na última. A página já vem do servidor com
// a palavra final: sem JavaScript, a frase continua completa.
export default function TypedWord() {
  const [word, setWord] = useState(LAST);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) return undefined;

    let timer;
    let index = 0;
    let length = 0;
    let erasing = false;

    function finish() {
      clearTimeout(timer);
      setWord(LAST);
      setTyping(false);
    }

    function tick() {
      const full = WORDS[index];
      length += erasing ? -1 : 1;
      setWord(full.slice(0, length));
      setTyping(true);

      if (!erasing && length === full.length) {
        erasing = true;
        timer = setTimeout(tick, HOLD_MS);
        return;
      }
      if (erasing && length === 0) {
        erasing = false;
        index = (index + 1) % WORDS.length;
      }
      timer = setTimeout(tick, erasing ? ERASE_MS : TYPE_MS);
    }

    timer = setTimeout(tick, START_MS);
    calm.addEventListener("change", finish);
    return () => {
      clearTimeout(timer);
      calm.removeEventListener("change", finish);
    };
  }, []);

  return (
    <>
      <span className={styles.word}>{word}</span>
      {typing && <span className={styles.caret} />}
    </>
  );
}
