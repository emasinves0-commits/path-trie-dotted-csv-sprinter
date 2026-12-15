# Path-Trie Dotted CSV Sprinter — one parse, interned columns, sparse comma-run rows

Flattens a nested JSON array of objects into sorted dotted-column CSV in pure
Node (`node main.ts`, standard library only). Column paths are interned in a
trie keyed by single segments, so each dotted name is built and hashed once
per distinct path rather than once per cell; a dotted key (`"a.b"`) and a
nested `a.b` resolve to the same node and share one column. Cells are stored
in flat arrays, rows are emitted sparsely with packed numeric sorts and
comma-run slices for empty columns, and quoting is applied exactly where
RFC 4180 requires it. Byte-exact on all five public examples, including the
812 KB practice case (912 columns, 1.46 MB of CSV).

[![make.fun competition](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![make.fun rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/emasinves0-commits/path-trie-dotted-csv-sprinter/rank.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![make.fun reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/emasinves0-commits/path-trie-dotted-csv-sprinter/reward.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
