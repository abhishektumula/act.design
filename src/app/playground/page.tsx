import type { Metadata } from "next";
import localFont from "next/font/local";
import { Playground } from "./playground";
import "./playground.css";

/*
 * Roobert is loaded here, and only here. It never touches globals.css or the
 * rest of the site: the variable is applied to this page's wrapper.
 */
const roobert = localFont({
  src: [
    { path: "./fonts/Roobert-Regular.woff", weight: "400", style: "normal" },
    { path: "./fonts/Roobert-Medium.woff", weight: "500", style: "normal" },
    { path: "./fonts/Roobert-SemiBold.woff", weight: "600", style: "normal" },
  ],
  variable: "--font-roobert",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Playground — act.design",
  description:
    "Seven small studies in weight, depth and light. A live playground of tactile interface details.",
};

export default function PlaygroundPage() {
  return (
    <div className={`${roobert.variable} pg relative min-h-dvh overflow-x-clip`}>
      <Playground />
    </div>
  );
}
