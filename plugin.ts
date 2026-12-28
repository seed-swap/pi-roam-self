// The Self plugin's name maker and its tool's name.

import { plugin } from "@earendil-works/pi-roam/v1";

/** Makes every name `janbam.self` declares. */
export const selfPlugin = plugin("janbam.self");

/** The tool as the model calls it; the page finds its card by the same name. */
export const SELF_TOOL = "Self";
