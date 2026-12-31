#!/usr/bin/env python3
"""Pixie Serenade's note charts, from the songs' MIDIs: python3 tools/music/chart.py > src/ui/minigames/pixieCharts.ts

Each song is a loop of half-beats. For each: '.' if no pixie ever lands on it, or a letter for the path and how far into a
play it joins in. a b c are the three paths from the start; d e f, then g h i, then j k l join as the song goes on. A pixie
only ever lands where the song has a note: the tune's own first, then the strongest of the rest, evenly spread over the
bars. Its path follows the tune up and down (low notes left, high notes right).
"""
import collections, glob, math, os, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
# file number: (id, the (track, channel)s that carry the tune, best first (--parts lists them), pixies a beat at each stage)
SONGS = {
    '23': ('pyramid', [(5, 4), (4, 1), (8, 5), (7, 3)], (0.6, 0.85, 1.12, 1.4)),
    '27': ('theEvilOne', [(8, 6), (9, 7), (5, 1), (4, 3)], (0.5, 0.7, 0.92, 1.15)),
}


def parse(path):
    """Notes as (track, channel, pitch, start in beats, length in beats, velocity), and the tempo."""
    b = open(path, 'rb').read()
    n, div = struct.unpack('>HH', b[10:14])
    i, bpm, notes = 14, 120.0, []

    def vlq(j):
        v = 0
        while True:
            c = b[j]
            j += 1
            v = v << 7 | c & 127
            if c < 128:
                return v, j

    for t in range(n):
        size = struct.unpack('>I', b[i + 4:i + 8])[0]
        j, end, tick, run, on = i + 8, i + 8 + size, 0, 0, {}
        i = end
        while j < end:
            d, j = vlq(j)
            tick += d
            s = b[j]
            if s & 128:
                j += 1
                run = s if s < 0xF0 else run
            else:
                s = run
            if s == 0xFF:
                kind = b[j]
                size, j = vlq(j + 1)
                if kind == 0x51 and tick == 0:
                    bpm = 60e6 / int.from_bytes(b[j:j + 3], 'big')
                j += size
            elif s in (0xF0, 0xF7):
                size, j = vlq(j)
                j += size
            else:
                hi, x = s >> 4, b[j]
                j += 1
                y = 0
                if hi not in (0xC, 0xD):
                    y = b[j]
                    j += 1
                key = (s & 15, x)
                if hi == 9 and y:
                    on[key] = (tick, y)
                elif hi in (8, 9) and key in on:
                    a, v = on.pop(key)
                    notes.append((t, s & 15, x, a / div, (tick - a) / div, v))
    return bpm, notes


def chart(notes, tune, rates, beats):
    slots = round(beats * 2)
    parts = collections.defaultdict(list)
    for t, c, x, a, d, v in notes:
        parts[(t, c)].append((a, x, d, v))
    weight, pitch = [0.0] * slots, [None] * slots
    rank = {p: 5.0 - i * 1.6 for i, p in enumerate(tune)}
    for p, ns in parts.items():
        for a, x, d, v in ns:
            k = round(a * 2)
            # A note between two half-beats belongs to neither.
            if abs(a * 2 - k) > 0.13:
                continue
            k %= slots
            w = rank.get(p, 0.35 if p[1] == 9 else 0.6) * (0.6 + v / 160) * (1.15 if d >= 0.9 else 1)
            weight[k] += w
            if p in rank and (pitch[k] is None or rank[p] >= pitch[k][0]):
                pitch[k] = (rank[p], max(x, pitch[k][1] if pitch[k] and pitch[k][0] == rank[p] else 0))
    for k in range(slots):
        if weight[k]:
            weight[k] += 1.6 if k % 8 == 0 else 1.0 if k % 4 == 0 else 0.7 if k % 2 == 0 else 0
    stage = [None] * slots
    window = 16  # two bars at a time, so no stretch is left empty while another is crammed
    for s, rate in enumerate(rates):
        for w0 in range(0, slots, window):
            idx = range(w0, min(slots, w0 + window))
            want = round(rate * len(idx) / 2)
            for k in sorted(idx, key=lambda q: -weight[q]):
                if sum(stage[q] is not None for q in idx) >= want:
                    break
                if stage[k] is not None or weight[k] <= 0:
                    continue
                near = lambda d: stage[(k + d) % slots] is not None
                # Early on, a beat between pixies; later pairs, then runs of three, a half-beat apart.
                run = 1
                for step in (-1, 1):
                    q = step
                    while near(q):
                        run += 1
                        q += step
                if run > (1, 1, 2, 3)[s]:
                    continue
                stage[k] = s
    # Paths: where each note sits in the tune around it.
    known = [(k, pitch[k][1]) for k in range(slots) if pitch[k]]
    lanes, last, before = [None] * slots, None, None
    for k in range(slots):
        if stage[k] is None:
            continue
        x = pitch[k][1] if pitch[k] else min(known, key=lambda q: min(abs(q[0] - k), slots - abs(q[0] - k)))[1]
        around = sorted(p for q, p in known if min(abs(q - k), slots - abs(q - k)) <= 12)
        lo, hi = around[0], around[-1]
        lane = 1 if hi - lo < 2 else min(2, int((x - lo) / (hi - lo + 1e-6) * 3))
        # Never the same path twice a half-beat apart, nor three in a row.
        if last is not None and lane == last[1] and (k - last[0] <= 1 or before == last[1]):
            lane = (lane + (1 if k // 8 % 2 else 2)) % 3
        before, last = (last[1] if last else None), (k, lane)
        lanes[k] = lane
    return ''.join('.' if stage[k] is None else 'abcdefghijkl'[stage[k] * 3 + lanes[k]] for k in range(slots))


def main():
    out = []
    for num, (sid, tune, rates) in SONGS.items():
        bpm, notes = parse(glob.glob(f'{HERE}/midi/{num}.*')[0])
        beats = round(max(a + d for _, _, _, a, d, _ in notes) * 2) / 2
        if '--parts' in sys.argv:
            parts = collections.defaultdict(list)
            for t, c, x, a, d, v in notes:
                parts[(t, c)].append((a, x))
            for p, ns in sorted(parts.items()):
                on = sorted({round(a * 4) / 4 for a, _ in ns})
                print(sid, p, len(ns), 'notes', len(on), 'moments; pitch', sum(x for _, x in ns) // len(ns), 'beats', on[0], on[-1], 'on halves', f'{sum(a * 2 % 1 == 0 for a in on) / len(on):.0%}', file=sys.stderr)
        out.append((sid, bpm, beats, chart(notes, tune, rates, beats)))
    print('/** Pixie Serenade\'s note charts, made by tools/music/chart.py from the songs\' MIDIs (see there for the letters). */')
    print('export const CHARTS: Record<string, string> = {')
    for sid, bpm, beats, c in out:
        n = [sum(ch in 'abcdefghijkl'[:3 * (s + 1)] for ch in c) for s in range(4)]
        print(f'  // {beats:g} beats at {bpm:.0f} a minute: {" / ".join(f"{x / beats * bpm / 60:.1f}" for x in n)} pixies a second at each stage.')
        print(f"  {sid}:")
        lines = [c[i:i + 96] for i in range(0, len(c), 96)]
        print('\n'.join(f"    '{l}'{' +' if i < len(lines) - 1 else ','}" for i, l in enumerate(lines)))
    print('};')


main()
