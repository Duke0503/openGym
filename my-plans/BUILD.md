# Home Gym: my own build of openGym

A slim Android app made for my home plan (`PLAN.md`, `home-no-equipment.json`).

## What's different from openGym

| | openGym APK | Home Gym |
|---|---|---|
| Plan | pick one yourself | **my home plan is loaded on first start**, weekdays set; the app **opens on the Plan page** |
| Body weight | enter it yourself | starts with my **68 kg** weigh-in |
| Equipment | everything | a "Home" profile with **body weight only**, "I own no dumbbells" on |
| Modules | all on | only Effort (how hard each set was) and Body (weigh-ins); the rest off (Settings → Modules) |
| Exercise media | 6,554 animations, ~220 MB | **105 animations** (my plan, its swaps and its skill ladders) + pictures of every body-weight exercise: **~21 MB** |
| Updates | from openGym's releases | from **this repo's** releases: the app checks each time it opens and asks "Update now?" |
| Inside | Play services, watch and Garmin links, QR scanner | **none of those** (the `home` flavour: F-Droid-slim plus the updater) |
| Package | `ch.duartesantos.opengym` | `ch.duartesantos.opengym.home`, named **Home Gym**, installs next to anything else |

Everything is still editable in the app: routines, sets, reps, swaps.

## How it's built

- `frontend/src/lib/home-plan.js`: seeds a fresh install with the plan (only when built with `VITE_HOME_PLAN=1`).
- `frontend/scripts/home-media-list.mjs`: picks the media to ship.
- `npm run build:home` (in `frontend/`, on Linux/macOS or Git Bash): builds the phone bundle.
- `frontend/android/app`: the `home` flavour (build.gradle, src/home).
- `.github/workflows/android-home.yml`: builds, signs and publishes the APK as a GitHub release
  `v<version>` (with its `.sha256`) on every push to the `home` branch, or by hand:
  **Actions → Home APK → Run workflow**. Versions fold the run number into the patch: 1.4.6 →
  1.4.6003 for run 3.

## Updates on the phone

Every time the app opens it asks GitHub for a newer release. If there is one: **Update now** →
it downloads, checks the checksum, and Android asks you to confirm (Android never lets an app
from outside a store update itself without that tap). A new plan in the update replaces the plan's
sessions on the next start; workouts, records and weigh-ins stay. Routines you made yourself in
the app stay too.

## Branches

- `main`: kept identical to upstream openGym (Sync fork on GitHub pulls new versions in).
- `home`: my changes. To take an upstream update: `git checkout home && git merge main && git push`.

## Changing the plan

1. Edit `my-plans/make-plan.mjs`, then run, from the repo root:
   `node my-plans/make-plan.mjs catalogue/exercises my-plans/home-no-equipment.json`
2. Copy it into the app: `cp my-plans/home-no-equipment.json frontend/src/lib/home-plan.json`
3. Commit and push to `home`. The phone gets it with the next update.

## Signing key (important)

The APK is signed with a key kept **outside the repo**, on this PC in `C:\Users\HP\.home-gym-keys\`
(`home-gym.jks`, `password.txt`, `alias.txt`), and in the repository secrets `HOME_KEYSTORE_B64`,
`HOME_KEYSTORE_PASSWORD` and `HOME_KEY_ALIAS`.

**Back that folder up** (USB stick, password manager). If the key is lost, a new build can't install
over the old one: you'd have to uninstall, which deletes the data on the phone. Export a backup from the
app's Settings first in that case, and restore it after reinstalling.

## Licence

openGym is AGPL-3.0: this fork stays public with its source. The exercise animations are licensed
to openGym by Gym visual (see `NOTICE.md`): fine in a personal, non-commercial fork with the notice
kept; not for selling or publishing in an app store.
