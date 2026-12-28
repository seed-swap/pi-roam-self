// Draw a finished tool call in a browser to check which arguments a person sees on its registered card.

import assert from "node:assert/strict";
import { it } from "node:test";
import { type JsonObject, sessionOf } from "@earendil-works/pi-roam/v1";
import { ids, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { type ComponentPage, componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { useRegistry } from "@earendil-works/pi-roam/v1/web";
import { ToolCards } from "@earendil-works/pi-roam/v1/web/transcript";
import { SELF_TOOL } from "../plugin.ts";

/** Draws a finished call as the transcript does: the `item` of whichever card is registered for the tool. */
function Row({ args }: { readonly args: JsonObject }) {
	const Item = useRegistry(ToolCards)?.get(SELF_TOOL)?.value.card.item;
	const call = {
		name: SELF_TOOL,
		args: { kind: "object", value: args },
		status: "done",
		session: sessionOf(ids.workspace("s1")),
	} as const;
	return Item === undefined ? null : <Item call={call} />;
}

/** A page holding one finished call with `args`. */
async function show(args: JsonObject): Promise<ComponentPage> {
	const page = await componentPage({ builtIns: ["transcript", "preferences"] });
	page.render(<Row args={args} />);
	return page;
}

it("shows who, the stance, and only the traits and points of attention it names", async () => {
	const { screen } = await show({
		stance: "Doubt the premise",
		archetype: "skeptic",
		temperature: 0,
		attention: [{ name: "truth", watch_for: "claims nobody checked" }],
	});
	await screen.findByText("skeptic");
	await screen.findByText("Doubt the premise");
	const rows = [...document.querySelectorAll("dl > div")].map((row) => row.textContent);
	// A temperature of 0 is a choice, not an absent field.
	assert.deepEqual(rows, ["Temperature0", "truthclaims nobody checked"]);
});

/** What the card shows of invented fields, line by line. */
function inventedLines(): (string | null)[] {
	return [...document.querySelectorAll("[data-self-invented] :is(dt, dd, li)")]
		.filter((part) => part.querySelector("dl, ul") === null)
		.map((part) => part.textContent);
}

it("shows invented fields after the given ones, any JSON down to its last value", async () => {
	const { screen } = await show({
		archetype: "skeptic",
		stance: "Doubt the premise",
		attention: [{ name: "truth", watch_for: "claims nobody checked" }],
		weather: { sky: "storm", tide: { trusted: false, height: 0 }, omens: ["gulls", ["low", "loud"]] },
		moon: null,
		cargo: [],
	});
	await screen.findByText("weather");
	assert.deepEqual(inventedLines(), [
		...["weather", "sky", "storm", "tide", "trusted", "false", "height", "0", "omens", "gulls", "low", "loud"],
		...["moon", "null", "cargo", "[]"],
	]);
	assert.ok(document.querySelector("dl")?.lastElementChild?.matches("[data-self-invented]"));
});

it("reads nested JSON sent as a string, and leaves other text that starts with a bracket alone", async () => {
	const { screen } = await show({
		archetype: "skeptic",
		stance: "Doubt the premise",
		attention: [{ name: "truth", watch_for: "claims nobody checked" }],
		weather: '{"sky": "storm", "omens": ["gulls"]}',
		motto: "[sic] and proud",
	});
	await screen.findByText("weather");
	assert.deepEqual(inventedLines(), ["weather", "sky", "storm", "omens", "gulls", "motto", "[sic] and proud"]);
});

it("shows a long character in full on a phone, with nothing cut off or folded away", async () => {
	// A word wider than the screen wraps only if the card says so; ordinary words would wrap anyway.
	const word = "Saatgutverwechslungsvermeidungsbeauftragte".repeat(3);
	const long = `Seed librarian ${"who labels every packet by hand ".repeat(12)}${word}`;
	const page = await show({
		archetype: long,
		stance: long,
		attention: Array.from({ length: 12 }, (_, point) => ({ name: `point ${point}`, watch_for: long })),
		logbook: { [word]: { night: [long, { wreck: long }] } },
	});
	await page.setViewport(PHONE);
	await page.screen.findByText("point 11");
	const card = document.querySelector("[data-self-stance]");
	assert.ok(card !== null);
	assert.ok(card.querySelector("button") === null);
	assert.ok(card.getBoundingClientRect().right <= document.documentElement.clientWidth);
	// The DOM holds the whole text even where a style hides some of it, so compare what is there with what has room.
	const cut = [card, ...card.querySelectorAll<HTMLElement>("*")].filter(
		(part) =>
			getComputedStyle(part).display !== "inline" &&
			(part.scrollWidth > part.clientWidth + 1 || part.scrollHeight > part.clientHeight + 1),
	);
	assert.deepEqual(
		cut.map((part) => part.textContent?.slice(0, 40)),
		[],
	);
});

it("still has a title for a stance without an archetype", async () => {
	const page = await show({ stance: "Slow down" });
	await page.loaded();
	page.screen.getByText("Stance");
	assert.ok(document.querySelector("dl") === null);
});

it("draws a lone point of attention sent without its list", async () => {
	const { screen } = await show({
		archetype: "skeptic",
		stance: "Doubt the premise",
		attention: { name: "truth", watch_for: "claims nobody checked" },
	});
	await screen.findByText("claims nobody checked");
});
