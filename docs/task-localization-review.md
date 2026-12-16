# Level 0 exercise localization review

Scope: 38 existing module exercise prompts (26 base + 12 workshops). Compared Russian, Kazakh, and English instructions against public samples and available grading cases. This was a source review, not native-speaker certification. The two library tasks and Git simulation are outside this count.

| Module | Base | Workshop | Result |
| --- | ---: | ---: | --- |
| First program | 4 | 2 | Checked output line breaks, literal prefixes, placeholders, and spaces. Workshop assignment card: Russian and Kazakh now explicitly permit spaces rather than requiring them, matching English and existing fixtures. |
| Flow | 5 | 2 | flow-b now explicitly reads integer N over the inclusive range 0–1000 and includes N in the sum. Checked delivery priority, initial balance in the minimum, and empty streak behavior. |
| Methods | 4 | 2 | methods-b now calls for three integers with both bounds included in all three languages. methods-sum-digits states the integer range 0–1,000,000 explicitly. methods-a left untouched for exact structural signature work. The optional parcel prompt now distinguishes both inclusive boundaries explicitly in Kazakh, as the grader already did. |
| Arrays/strings | 4 | 2 | arrays-asset-label states ASCII A–Z and 0–9 in all three languages. Checked first-difference indexing, prefixes and significant spaces, empty inputs, and contiguous increasing runs. The first-change prompt in Kazakh now distinguishes a matching shorter prefix from equal strings; both cases are already in the grader. |
| OOP | 4 | 2 | oop-b RU/KK now explicitly require printing the final balance, already present in EN. Checked two independent object states, accepted thermostat bounds and no state mutation on failure, plus Delivery and RoomCounter requirements. oop-a left untouched for exact structural signature work. |
| Collections/exceptions | 5 | 2 | Checked case sensitivity where specified, first-occurrence order, duplicate handling, empty output tokens, and unchanged inventory after rejected withdrawals. |
| Git | 0 | 0 | No numeric Java task counted. The separate Git exercise remains outside the 38. |
| Total | 26 | 12 | 38 |

No mean/average exercise exists in these 38 prompts. Some workshop prompts omit an integer type in all three languages (e.g. energy tariff); this is a shared specification issue, not translation drift. Samples and grading cases were not modified.
