# makefun-json-flattener-20261215

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/0xPaasepp/makefun-json-flattener-20261215/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/0xPaasepp/makefun-json-flattener-20261215/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun competition
`u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`.

`main.ts` (plain JavaScript, run by Node.js 22 as `node main.ts`) reads the
single JSON file in the input directory (`MAKEFUN_INPUT_DIR`, default
`/input`), flattens each row object into dotted column names, sorts the
columns with JavaScript's default string order, and writes the CSV table
(LF line ends, quoting only fields that hold a comma, quote, LF or CR) to
the output directory (`MAKEFUN_OUTPUT_DIR`, default `/output`).

Approach for speed: one `JSON.parse`, a recursive walk that records each
cell once as a provisional column index plus its already-escaped text in a
flat per-row array, columns interned in null-prototype objects (dotted
prefix strings when shallow, interned node ids once nesting reaches four
objects, so deep chains never re-hash long column names), duplicate names
from dotted keys merged in a single remap to sorted order, and native
`Array.join` per row over a holey cells array. `main.ts` is the one-line
`import './main.mjs';` the rules prescribe.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
