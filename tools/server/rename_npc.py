#!/usr/bin/env python3
"""Renames NPCs (named props) in a Dusk game directory.

    python3 rename_npc.py <game dir> <spec.json> [--apply]

spec.json: a list of
    {"old": "Old Fisher Tam", "new": "Old Fisher Fenn",
     "text": [["Tam,", "Fenn,"]],               # more swaps in its own files
     "also": {"talk/Other NPC": [["a", "b"]],   # swaps in other files
              "merchants": [["Ilse's Stores", "Sigrun's Stores"]]}}

For each NPC: defProps/<old> and talk/<old>, <old>.dlg, <old>.greet move to
the new name, with every "old" (and each "text" pair) swapped inside them;
talk/<old>.dsko (the compiled script) is removed so the server compiles the
new one; every "old" record in the props file is renamed. Each file it
touches is copied first to backups/rename-npc-<time>/. Without --apply it
only says what it would do. The server reads props and talk at start-up:
restart afterwards, with no god "save" in between.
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
    backup = "backups/rename-npc-" + time.strftime("%Y%m%d-%H%M%S")

    def keep(path):
        if apply and os.path.exists(path):
            dest = os.path.join(backup, path)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            if not os.path.exists(dest):
                shutil.copy2(path, dest)

    def read(path):
        return open(path, encoding="latin-1").read()

    def write(path, text):
        if apply:
            with open(path, "w", encoding="latin-1") as f:
                f.write(text)

    def swap(text, pairs, path):
        for a, b in pairs:
            n = text.count(a)
            if n:
                print("  %s: %r -> %r (%d)" % (path, a, b, n))
            text = text.replace(a, b)
        return text

    for npc in spec:
        old, new = npc["old"], npc["new"]
        print("%s -> %s" % (old, new))
        pairs = [(old, new)] + [tuple(p) for p in npc.get("text", [])]
        for d, suffix in [("defProps", ""), ("talk", ""), ("talk", ".dlg"), ("talk", ".greet")]:
            src, dst = "%s/%s%s" % (d, old, suffix), "%s/%s%s" % (d, new, suffix)
            if not os.path.exists(src):
                continue
            if os.path.exists(dst):
                sys.exit("%s already exists; stopping" % dst)
            text = swap(read(src), pairs, src)
            print("  %s -> %s" % (src, dst))
            keep(src)
            write(dst, text)
            if apply:
                os.remove(src)
        dsko = "talk/%s.dsko" % old
        if os.path.exists(dsko):
            print("  remove %s" % dsko)
            keep(dsko)
            if apply:
                os.remove(dsko)
        # The props file: name, x, y records.
        lines = read("props").split("\n")
        hits = 0
        for i in range(0, len(lines) - 2, 3):
            if lines[i] == old:
                lines[i] = new
                hits += 1
        print("  props: %d record(s)" % hits)
        if hits:
            keep("props")
            write("props", "\n".join(lines))
        for path, more in npc.get("also", {}).items():
            if not os.path.exists(path):
                sys.exit("%s not found; stopping" % path)
            text = read(path)
            new_text = swap(text, [tuple(p) for p in more], path)
            if new_text != text:
                keep(path)
                write(path, new_text)
    print(("Done; old files in " + backup + ". Restart the server.") if apply else "Dry run; add --apply.")


if __name__ == "__main__":
    main()
