# Changelog

## [0.2.0]

- First public release, under the Seed Swap Licence 1.0.
- An agent can invent fields of its own: any name, any JSON as the value. The card shows them after the points of attention, nested values as an outline.
- `extra` is no longer a listed field. It still works as an invented one, and may now hold any JSON.
- The card shows the whole character. Long titles wrap, and nothing is folded away behind "Show more".
- Breaking: `archetype`, `stance` and `attention` are now required, and the description asks for a whole character with three to five points of attention. `concerns` is now `attention`; cards of older calls no longer show their concerns.
- Breaking: `prompt` is now `stance`, `thinking_style` is `style`, and `attention_heads: [{ name, query }]` is `concerns: [{ name, watch_for }]`. Cards of older calls no longer show those fields.
- The description says that private reasoning never belongs in the tool's parameters, and the field texts ask for a written piece of work.

## [0.1.0]

- First version.
