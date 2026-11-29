#!/usr/bin/env python3
"""Puts each wall torch on the wall it stands in.

    python3 fix_torch_walls.py <shortmap> [--apply]

Tile 24 is the torch on the rough rubble wall (tile 11). Where a 24 stands
in a square grey wall (59, 58, 98, 97), it shows as a rubble patch; the
torch tiles made for those walls are 160, 161, 162, 163 (torchwalls.py).

A torch's wall: look along each of the four directions, past doors and
other torches, to the first other tile; if exactly one kind of wall is
found, that is its wall. Torches whose wall is a square grey wall are
swapped; the rest (rubble walls, or a rubble and a grey wall at a corner)
are left alone. Without --apply it only lists them.

The map keeps its format: [cols int][rows int][cols*rows big-endian
shorts], column by column. The server reads it at start-up and writes it
back on a god "save": swap, then restart, with no save in between.
"""
import array
import struct
import sys

SQUARE = {59: 160, 58: 161, 98: 162, 97: 163}
SKIP = {23, 158, 159, 24, *range(160, 168)}  # doors and torches: part of the wall run
WALLS = set(range(11, 20)) | {21, 22, 60, 62, 101, 49} | set(SQUARE)


def main():
    path = sys.argv[1]
    apply = "--apply" in sys.argv
    data = open(path, "rb").read()
    cols, rows = struct.unpack(">ii", data[:8])
    assert len(data) == 8 + cols * rows * 2, "unexpected map size"
    a = array.array("H")
    a.frombytes(data[8:])
    if sys.byteorder == "little":
        a.byteswap()

    def tile(x, y):
        return a[x * rows + y] if 0 <= x < cols and 0 <= y < rows else -1

    def along(x, y, dx, dy):
        for k in range(1, 6):
            t = tile(x + dx * k, y + dy * k)
            if t not in SKIP:
                return t
        return -1

    swaps = []
    for x in range(cols):
        for y in range(rows):
            if a[x * rows + y] != 24:
                continue
            walls = {along(x, y, dx, dy) for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1))} & WALLS
            if len(walls) == 1:
                (wall,) = walls
                if wall in SQUARE:
                    swaps.append((x, y, wall, SQUARE[wall]))
    for x, y, wall, new in swaps:
        print("%d,%d wall %d: 24 -> %d" % (x, y, wall, new))
    print("%d torches to swap" % len(swaps))
    if not apply:
        print("Dry run; add --apply.")
        return
    for x, y, _, new in swaps:
        a[x * rows + y] = new
    if sys.byteorder == "little":
        a.byteswap()
    out = struct.pack(">ii", cols, rows) + a.tobytes()
    assert len(out) == len(data)
    with open(path, "wb") as f:
        f.write(out)
    print("Written.")


if __name__ == "__main__":
    main()
