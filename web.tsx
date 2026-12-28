// The page side of Self: its line and its card in the transcript.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { toolCard } from "@earendil-works/pi-roam/v1/web/transcript";
import { messages } from "./messages.ts";
import { SELF_TOOL } from "./plugin.ts";
import { StanceCard, stanceOf } from "./stance-card.tsx";

export default defineFacet((_host, self) => {
	toolCard(self, SELF_TOOL, {
		describe: (call) => {
			const { archetype } = stanceOf(call);
			return archetype === undefined
				? { kind: "agent", verb: messages.message("took") }
				: { kind: "agent", verb: messages.message("tookAs", archetype), object: archetype };
		},
		running: () => ({ kind: "agent", verb: messages.message("taking") }),
		// A row of its own: the person sees which mind is at work without opening the run's steps.
		standalone: true,
		item: StanceCard,
	});
	self.contribute(Translations, messages.translations);
});
