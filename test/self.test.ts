// Self as the model calls it, through a real session worker.

import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import {
	TEST_MODEL_PROVIDER,
	type TestHarness,
	type TestServer,
	testHarness,
	testServer,
} from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText, fauxToolCall } from "@earendil-works/pi-roam/v1/worker";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

let t: TestServer;
let h: TestHarness;
beforeEach(async () => {
	t = await testServer({ plugins: [ROOT, TEST_MODEL_PROVIDER] }, context);
	h = await testHarness(t, { plugins: [ROOT] }, context);
});
afterEach(async () => {
	try {
		await h?.close(context);
	} finally {
		await t?.close(context);
	}
});

/** Lets the model call `tool` once, as its own tool call, and gives back what it read as the answer. */
async function answerTo(tool: string, args: Record<string, unknown>): Promise<string> {
	h.respond([
		fauxAssistantMessage([fauxToolCall(tool, args as never)], { stopReason: "toolUse" }),
		fauxAssistantMessage([fauxText("Done.")]),
	]);
	assert.equal((await h.ask("Go.", context)).status, "done");
	return h.results().at(-1)!.text;
}

/** The least a stance may hold. */
const skeptic = {
	archetype: "skeptic",
	stance: "Doubt the premise",
	attention: [{ name: "truth", watch_for: "claims nobody checked" }],
};

it("takes a stance straight from the model and answers nothing", async () => {
	assert.equal(await answerTo("Self", { ...skeptic, temperature: 0.4 }), "");
});

it("takes fields the agent invents, holding any JSON", async () => {
	const weather = { sky: "storm", wind: 7, omens: ["gulls", { low: true }] };
	assert.equal(await answerTo("Self", { ...skeptic, weather, moon: null }), "");
});

it("refuses a temperature off its scale", async () => {
	assert.match(await answerTo("Self", { ...skeptic, temperature: 3 }), /temperature/);
});

it("refuses a lone stance, which would be a note to self instead of a character, invented fields or not", async () => {
	const answer = await answerTo("Self", { stance: "Doubt the premise", weather: { sky: "storm" } });
	assert.match(answer, /archetype/);
	assert.match(answer, /attention/);
});
