# Tomo game scoring: warm-65-v2

This is an authored entertainment game, not a calibrated model of relationship outcomes. The numbers describe how chart symbols match the rules below. More varied scores do not establish predictive accuracy.

Every component starts at a warm baseline of 65. Unmatched or missing inputs add zero. Applied rules include a fixed explanation. The final score is the weighted average of the five component scores, rounded to an integer and bounded to 0–100. There is no artificial floor, automatic Friends bonus, random adjustment, or distribution-based stretching. Intermediate weighted contributions retain three decimals so the displayed arithmetic can be reproduced.

| Component | Friends weight | Couple weight | Rule changes from 65 |
| --- | ---: | ---: | --- |
| Western | 20/100 | 28/100 | Sun trine +24, sextile +20, conjunction +18, semi-sextile +6, inconjunct −6, opposition −8, square −12. Where no aspect applies, same element +14, complementary +18, contrasting −8, otherwise 0. Moon uses the same rules at 0.45 scale. Couple mode adds both Venus–Mars directions at 0.25 scale each. Friends excludes these romance adjustments. |
| Mahabote | 22/100 | 22/100 | Existing weekday alliance pairs +24; contrasting pairs −12; same weekday +14; other pairs 0. Same nonempty approximate house +8. |
| Chinese animal | 24/100 | 18/100 | Distinct animals in a trine group +28; paired allies +24; same animal +14; opposing pairs −14; other contrasting pairs −10; unlisted pairs 0. |
| Five elements | 18/100 | 18/100 | Generating pairs +24; same element +14; controlling pairs −12; missing/unknown elements 0. |
| Numerology | 16/100 | 14/100 | Same life-path number +18; listed harmonic pairs +20; contrasting pairs −10; other pairs 0. Same valid name-game number +6, or different numbers in the same triad +4. Master numbers receive no automatic bonus. Name scoring remains a game convention, including the non-Latin character-code hash. |

Aspect orbs remain 8° for trine, conjunction and opposition, 6° for sextile, 4° for semi-sextile and inconjunct, and 7° for square. The complete pair tables and executable rules are in `src/utils/pairScoring.js`. Labels and ordinal bands describe symbols, not measured personality or future relationship quality. Bands are 0–57 contrasting, 58–69 mixed/neutral, 70–81 some alignment, and 82–100 stronger symbolic alignment. Built-in story thresholds use 58 and 82 so the 65 baseline receives the middle story.

Run `node scripts/analyze-scores.mjs` to reproduce the audit. It uses 400 synthetic people, birth years 1960–2009, sampled months and days 1–28, a fixed random seed of 123456789, and 5,000 sampled pairs per mode. It is a regression check of game behavior, not a representative population study or empirical calibration.

| Mode | Previous neutral-50 mean | New mean | New observed range |
| --- | ---: | ---: | ---: |
| Friends | 53.01 | 71.27 | 54–90 |
| Couple | 53.19 | 71.97 | 53–92 |

The theoretical 0–100 bounds do not promise that every score is reachable or equally frequent. Averaging several components naturally concentrates results around the baseline, while stronger alignments reach the 80–90+ band. Existing planet/time/calendar approximations still apply. The calculation version changed so older readings are not reused with stale baselines.
