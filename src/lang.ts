import { createContext, useContext } from "react";
import type { T } from "./content";
export type Lang = "en" | "ar";
export const LangContext = createContext<Lang>("en");
/** Picks the reader's language from a pair of texts. */
export const useT = () => { const l = useContext(LangContext); return (t: T) => t[l === "ar" ? 1 : 0]; };
