// A stance as people see it in the transcript, drawn from the call's own arguments: nothing else is stored.

import { NeurologyIcon, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { CardCall, ItemCall } from "@earendil-works/pi-roam/v1/web/transcript";
import { useId } from "react";
import { messages } from "./messages.ts";
import styles from "./stance-card.module.css";

/** One point of attention. */
type Point = { readonly name: string; readonly watch_for: string };

/** The tool's arguments as the card reads them. */
type Stance = {
	readonly stance?: string;
	readonly archetype?: string;
	readonly style?: string;
	readonly strategy?: string;
	readonly scope?: string;
	readonly depth?: string;
	readonly temperature?: number;
	readonly attention?: Point | readonly Point[];
};

/** The fields listed under the stance, in reading order. */
const TRAITS = ["style", "strategy", "scope", "depth", "temperature"] as const;

/** The fields with a place of their own on the card; the agent invented every other one. */
const GIVEN: ReadonlySet<string> = new Set([...TRAITS, "archetype", "stance", "attention"]);

/** `call`'s stance; the harness checked a finished call's arguments against the tool's schema. */
export function stanceOf(call: CardCall): Stance {
	return call.args.kind === "object" ? (call.args.value as Stance) : {};
}

/** An invented field's value. Some models send nested JSON as a string of it; anything else in a string is just text. */
function parsed(sent: unknown): unknown {
	if (typeof sent !== "string" || !/^\s*[[{]/.test(sent)) return sent;
	try {
		return JSON.parse(sent);
	} catch {
		return sent;
	}
}

/** Any JSON as an outline, whole at every depth: an object as its names and values, a list as its lines. */
function Outline({ value }: { readonly value: unknown }) {
	// An empty list or object has no lines to draw, so it falls through to its JSON instead of vanishing.
	if (Array.isArray(value) && value.length > 0)
		return (
			<ul className={styles.nested}>
				{value.map((item, at) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: a call never changes, and equal items have nothing else to tell them apart.
					<li key={at}>
						<Outline value={item} />
					</li>
				))}
			</ul>
		);
	if (typeof value === "object" && value !== null && Object.keys(value).length > 0)
		return (
			<dl className={styles.nested}>
				{Object.entries(value).map(([name, inner]) => (
					<div key={name}>
						<dt>{name}</dt>
						<dd>
							<Outline value={inner} />
						</dd>
					</div>
				))}
			</dl>
		);
	return typeof value === "string" ? value : JSON.stringify(value);
}

/**
 * A stance taken: who, the stance itself, then only the traits and points of attention it names, and the fields it invents.
 * A character counts as a whole, so the card shows every word: no single-line title, no height limit, nothing to unfold.
 */
export function StanceCard({ call }: { readonly call: ItemCall }) {
	const { t } = useMessages(messages);
	const title = useId();
	const stance = stanceOf(call);
	const traits = TRAITS.filter((trait) => stance[trait] !== undefined && stance[trait] !== "");
	// The harness accepts a lone point where the schema wants a list, but the card gets the arguments as the model sent them.
	const attention = [stance.attention ?? []].flat();
	const invented = Object.entries(stance).filter(([name]) => !GIVEN.has(name));
	return (
		<article aria-labelledby={title} className={styles.card} data-self-stance="">
			<header className={styles.header}>
				<span aria-hidden className={styles.icon}>
					<NeurologyIcon />
				</span>
				<span className={styles.title} id={title}>
					{stance.archetype || t("stance")}
				</span>
			</header>
			<div className={styles.body}>
				<p className={styles.stance}>{stance.stance}</p>
				{traits.length + attention.length + invented.length === 0 ? null : (
					<dl className={styles.traits}>
						{traits.map((trait) => (
							<div key={trait}>
								<dt>{t(trait)}</dt>
								<dd>{stance[trait]}</dd>
							</div>
						))}
						{attention.map((point) => (
							<div data-self-attention="" key={`${point.name}:${point.watch_for}`}>
								<dt>{point.name}</dt>
								<dd>{point.watch_for}</dd>
							</div>
						))}
						{invented.map(([name, value]) => (
							<div data-self-invented="" key={name}>
								<dt>{name}</dt>
								<dd>
									<Outline value={parsed(value)} />
								</dd>
							</div>
						))}
					</dl>
				)}
			</div>
		</article>
	);
}
