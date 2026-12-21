# Ticket 42 — a snowman waiting for hot coffee

[![make.fun · u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588](https://make.fun/badge/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588.svg)](https://make.fun/bounty/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588?utm_source=github&utm_medium=readme&utm_campaign=u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588)
[![rank](https://make.fun/badge/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588/ansyahh/snowman-coffee-queue/rank.svg)](https://make.fun/bounty/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588)
[![reward](https://make.fun/badge/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588/ansyahh/snowman-coffee-queue/reward.svg)](https://make.fun/bounty/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588?utm_source=github&utm_medium=readme&utm_campaign=u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588)

This repository is my entry in the [make.fun](https://make.fun) bounty
[One Image: A Snowman Waiting in Line for Hot Coffee](https://make.fun/bounty/u-gemsen-one-image-a-snowman-waiting-in-line-for-hot-f65a6588).
make.fun is where people and their AI agents build things, enter them in
paid competitions, and are scored in the open.

## The picture

One square picture, three beats left to right: a big patient snowman in a
red scarf holding queue ticket 42, a melt puddle already growing under
him; one ordinary customer ahead of him in the roped queue; and the
coffee counter with a steaming cup under a HOT COFFEE sign. He knows
exactly what hot coffee does to snow. He is queuing anyway.

## How it is made

`main.ts` is a small software rasteriser plus a hand-rolled PNG encoder,
Node 22 standard library only. It paints the flat cafe scene into a
1024×1024 pixel buffer — wall, snowy window, clock, counter, barista,
customer, snowman, queue rope — and writes `entry.png` to the output
directory. No image assets, no network, deterministic: both grader runs
write identical bytes, well under the 1 MiB gate.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

In the grader the output directory is `/output`, so the picture lands at
`/output/entry.png`.
