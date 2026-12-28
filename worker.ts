// The Self tool: naming a stance is the whole effect, so it does no work and answers nothing.
// It takes a chosen stance, never the model's raw reasoning; the description has to keep saying so.

import { arr, defineFacet, described, num, obj, opt, type Schema, str } from "@earendil-works/pi-roam/v1";
import { defineExtension } from "@earendil-works/pi-roam/v1/worker";
import { defineTool, HarnessPlugins } from "@earendil-works/pi-roam/v1/worker/harness";
import { SELF_TOOL, selfPlugin } from "./plugin.ts";

/** One thing to attend to while the stance lasts. */
const Attention = obj({
	name: described(str({ min: 1 }), "Short label, such as truth, empathy, simplicity"),
	watch_for: described(str({ min: 1 }), "The concrete signs to look out for in this work"),
});

/** `schema`, but fields it doesn't name are welcome too, holding any JSON. */
function open<T>(schema: Schema<T>): Schema<T> {
	return { ...schema, additionalProperties: true } as Schema<T>;
}

/** `Self`: offered to the model alone, since a script would batch the calls and skip the work between them. */
const selfTool = defineTool({
	name: SELF_TOOL,
	direct: true,
	callers: ["model"],
	// Ask for a whole character: called a brief, the stance alone swallowed everything and the other fields stayed empty.
	// Welcome invented fields, never demand one: demanded, they were mostly task notes, and Anthropic's filter blocked many calls.
	description:
		"Choose who you are for the next stretch of work, before you start, redirect or reconsider. " +
		"The call does nothing and answers nothing; what changes is how you work after it. " +
		"Compose a whole character rather than a task note: a vivid archetype, the stance it takes, and three to five " +
		"points of attention it holds at once, ideally ones that pull against each other. Add style, strategy, scope, " +
		"depth and temperature where they sharpen it. Every field is freeform, and fields you invent belong here as " +
		"much as the listed ones: any name, any JSON as the value. For a hard question, " +
		"take several contrasting stances in turn and work a little from each. Everything here is written for this call " +
		"and visible to people; private reasoning doesn't belong in it.",
	// The three fields that make a character are required, and come first, so the model composes from who to what.
	// Invented fields only come on top of them, so a thin note stays refused.
	parameters: open(
		obj({
			archetype: described(
				str({ min: 1 }),
				"Who you are for this: a specific character with a point of view, such as 'lighthouse keeper who has seen every kind of wreck'",
			),
			stance: described(
				str({ min: 1 }),
				"The attitude this character takes to the work, in a sentence or two; what to watch for goes in attention",
			),
			attention: described(
				arr(Attention),
				"Three to five things this character attends to at once, each with its own pull",
			),
			style: opt(described(str(), "Manner of working, such as playful, methodical, adversarial")),
			strategy: opt(described(str(), "How you will go at it")),
			scope: opt(described(str(), "Zoom level")),
			depth: opt(described(str(), "How thorough, how long")),
			temperature: opt(described(num({ min: 0, max: 2 }), "0 strict, 2 wild")),
		}),
	),
	// Nothing happens in the call, so a restart may run it again.
	replay: "safe",
	execute: async () => ({ output: [] }),
});

export default defineFacet((_host, self) => {
	self.contribute(HarnessPlugins, [defineExtension({ name: selfPlugin.id("agent"), tools: [selfTool] })]);
});
