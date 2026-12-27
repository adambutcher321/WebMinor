# The Kerrow watch

The watch on `/demo/kerrow` is a 3D model built from code and filmed in Blender. No stock pictures and no paid image tools are involved, so it can be changed and filmed again for nothing.

```bash
python3 -m venv v && ./v/bin/pip install bpy numpy pillow shapely scipy
./v/bin/python film.py wide out/wide 0 131 1 1 12       # 2560x1440, the desktop film
./v/bin/python film.py tall out/tall 0 109 1 1 12       # 1080x1920, the phone film
./v/bin/python film.py turn-rose out/turn-rose 0 112 1   # also turn-steel, turn-noir
./v/bin/python pack.py out/wide ../../public/demo/kerrow/film-wide.bin 60
```

- `model.py`: every part of the watch, its materials, its lights, and where each part goes when it comes apart (`off`) and when (`t`).
- `film.py`: camera moves. Skips frames that already exist, so it can be stopped and resumed. About 35 seconds a frame for the desktop film on four cores.
- `still.py`: one picture from any angle.
- `bg.py`: the smoke behind the watch.
- `anchors.py`: works out where each named part is in every frame and writes `parts.json`, which places the labels beside the parts. Run it again after any change to the camera or the model.
- `hands.py` then `handcut.py`: the watch from the front with its hands taken off, and each hand on its own, in all three metals. `LiveWatch.tsx` turns the hands, using the positions in `hands.json`.
- `cutname.py`: the name on the opening screen as cut metal.
- `pack.py`: puts the frames into the single file the page plays (format in `src/app/demo/kerrow/framePack.ts`).

If the number of frames changes, change it in `HeroFilm.tsx` / `turning.ts` and `framePack.test.ts` too, and run `anchors.py` again.
