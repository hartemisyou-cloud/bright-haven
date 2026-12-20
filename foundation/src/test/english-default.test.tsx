import { afterEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "@/i18n/LanguageProvider";

function CurrentLanguage() {
  const { lang, detected } = useLanguage();
  return <output aria-label="Language">{detected ? lang : "pending"}</output>;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

test("opens in English even with an earlier Portuguese selection and never requests geolocation or translation", () => {
  localStorage.setItem("hu-lang", "pt");
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  render(<LanguageProvider><CurrentLanguage /></LanguageProvider>);
  expect(screen.getByLabelText("Language").textContent).toBe("en");
  expect(document.documentElement.lang).toBe("en");
  expect(localStorage.getItem("hu-lang")).toBe("en");
  expect(fetch).not.toHaveBeenCalled();
});