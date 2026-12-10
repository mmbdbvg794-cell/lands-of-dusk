#!/usr/bin/env python3
"""Renames monsters (mob kinds) in a Dusk game directory.

    python3 rename_mob.py <game dir> <spec.json> [--apply]

spec.json: a list of {"old": "thief", "new": "henchman"}.

For each: defMobs/<old> moves to defMobs/<new>, and every "old" record in
the mobs file (name, level, x, y) is renamed. If defMobs/<new> already
exists (merging "Black dog" into "black dog"), the two must be the same
file, and the old one is removed. Each file it touches is copied first to
backups/rename-mob-<time>/. Without --apply it only says what it would do.
Quest kill steps match mob names ignoring case. The server reads mobs at
start-up: restart afterwards, with no god "save" in between.
"""
import json
import os
import shutil
import sys
import time


def main():
    game, spec_path = sys.argv[1], sys.argv[2]
    apply = "--apply" in sys.argv
    spec = json.load(open(spec_path))
    os.chdir(game)
    backup = "backups/rename-mob-" + time.strftime("%Y%m%d-%H%M%S")

    def keep(path):
        if apply and os.path.exists(path):
            dest = os.path.join(backup, path)
            os.makedirs(os.path.dirname(dest) or backup, exist_ok=True)
            if not os.path.exists(dest):
                shutil.copy2(path, dest)

    def read(path):
        return open(path, encoding="latin-1").read()

    lines = read("mobs").split("\n")
    total = 0
    for m in spec:
        old, new = m["old"], m["new"]
        src, dst = "defMobs/" + old, "defMobs/" + new
        if not os.path.exists(src):
            sys.exit("%s not found; stopping" % src)
        if os.path.exists(dst):
            if read(src) != read(dst):
                sys.exit("%s and %s differ; stopping" % (src, dst))
            print("%s -> %s: same definition, remove %s" % (old, new, src))
        else:
            print("%s -> %s: move %s" % (old, new, src))
        keep(src)
        if apply:
            if os.path.exists(dst):
                os.remove(src)
            else:
                os.rename(src, dst)
        hits = 0
        for i in range(0, len(lines) - 3, 4):
            if lines[i] == old:
                lines[i] = new
                hits += 1
        print("  mobs: %d record(s)" % hits)
        total += hits
    if total:
        keep("mobs")
        if apply:
            with open("mobs", "w", encoding="latin-1") as f:
                f.write("\n".join(lines))
    print(("Done; old files in " + backup + ". Restart the server.") if apply else "Dry run; add --apply.")


if __name__ == "__main__":
    main()
