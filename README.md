# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/adzinsyariif/word-freq-1214/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/adzinsyariif/word-freq-1214/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Entry for the make.fun bounty above: read the lowercase ASCII text in
`/input/<id>.in`, count word frequencies, and write the ten most frequent
words to `/output/<id>.out` as `<word> <count>` lines, ordered by count
descending and then word ascending. Least CPU time wins.

## Approach

`main.ts` (run as `node main.ts`, Node.js standard library only) reads the
whole input file once as a `Buffer` and scans it byte by byte — no regex
split, no per-word string allocation. Words are counted in a custom
open-addressing hash table over typed arrays (`Int32Array` slots for start
offset, length, count, and a multiplier-131 hash), sized from the input
length and grown by rehashing if it ever fills past half. Hash hits are
always verified against the actual bytes (a JS loop for short words, native
`Buffer.compare` for long ones), so hash collisions can never merge distinct
words. The top ten are then selected in one pass over the occupied slots,
comparing tied words byte by byte for the lexicographic tie-break, and only
the winning words are decoded to strings for output.

Locally this runs the 1.37 MB practice example in roughly 12 ms of in-process
CPU (excluding Node startup) and a synthetic 4 MB prose-like input in about
0.27 s wall time including Node startup on a slow shared VM.
