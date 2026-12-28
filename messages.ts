// The texts people read on a stance's card and line.

import { selfPlugin } from "./plugin.ts";

/** The Self plugin's texts, by key. */
export const messages = selfPlugin.messages({
	en: {
		took: "Took a stance",
		tookAs: (archetype: string) => `Took the stance of ${archetype}`,
		taking: "Taking a stance",
		stance: "Stance",
		style: "Style",
		strategy: "Strategy",
		scope: "Scope",
		depth: "Depth",
		temperature: "Temperature",
	},
	de: {
		took: "Haltung eingenommen",
		tookAs: (archetype: string) => `Haltung eingenommen: ${archetype}`,
		taking: "Nimmt eine Haltung ein",
		stance: "Haltung",
		style: "Stil",
		strategy: "Strategie",
		scope: "Blickweite",
		depth: "Tiefe",
		temperature: "Temperatur",
	},
});
