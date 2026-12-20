import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { LANGUAGES, RTL_LANGS, isSupported } from "./languages";
import { applyCached, isSelfMutation, restoreOriginals, translateTree } from "./engine";

const STORAGE_KEY = "hu-lang";

type Ctx = {
  lang: string;
  setLang: (code: string) => void;
  translating: boolean;
  detected: boolean;
};

const LanguageContext = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  translating: false,
  detected: false,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState("en");
  const [translating, setTranslating] = useState(false);
  const [detected, setDetected] = useState(false);
  const runId = useRef(0);

  // Always open in English; visitors can still explicitly select a translation.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "en");
    } catch {
      /* English also works when browser storage is unavailable. */
    }
    setLangState("en");
    setDetected(true);
  }, []);

  const setLang = useCallback((code: string) => {
    if (!isSupported(code)) return;
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
    setLangState(code);
  }, []);

  // Apply translations + keep them applied as the DOM changes.
  useEffect(() => {
    if (!detected) return;

    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";

    const id = ++runId.current;

    if (lang === "en") {
      restoreOriginals();
      setTranslating(false);
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: MutationObserver | undefined;
    let running = false;
    let rerunRequested = false;

    const run = async () => {
      if (runId.current !== id) return;
      if (running) {
        rerunRequested = true;
        return;
      }
      running = true;
      rerunRequested = false;
      applyCached(lang);
      setTranslating(true);
      try {
        let remaining = await translateTree(lang);
        let guard = 0;
        while (remaining > 0 && guard < 3 && runId.current === id) {
          const next = await translateTree(lang);
          if (next >= remaining) break;
          remaining = next;
          guard++;
        }
      } finally {
        running = false;
        if (runId.current === id) setTranslating(false);
        if (rerunRequested && runId.current === id) schedule();
      }
    };

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(run, 120);
    };

    observer = new MutationObserver((records) => {
      if (records.every(isSelfMutation)) return;
      applyCached(lang);
      schedule();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    void run();

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [lang, detected]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, translating, detected }}>
      {children}
    </LanguageContext.Provider>
  );
}

export { LANGUAGES };
