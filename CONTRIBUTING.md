# Contributing

**BLUF:** Work on a feature branch, open a pull request into `develop`, and only release `develop` into `main` after the tests pass. `main` always matches the published game.

## Branches
| Branch | Purpose | Who merges |
|---|---|---|
| `main` | Released game. Every commit here is something players can see. | Owner, via a release PR from `develop` |
| `develop` | Integration branch for the team. Should always run. | Anyone, via PR from a feature branch |
| `feature/<short-name>` | One change each (e.g. `feature/instanced-cars`) | Opened by the author |
| `fix/<short-name>` | Bug fixes | Opened by the author |

## Workflow
1. `git checkout develop && git pull`
2. `git checkout -b feature/<short-name>`
3. Make the change. Keep `index.html` single-file; vendor any new library under `vendor/`.
4. `npm test` and paste the result table into the PR.
5. Open a PR into `develop`. One reviewer approves, then squash-merge.
6. Release: open a PR `develop` into `main` titled `Release vX.Y`, with the CHANGELOG entry. After merge, republish the artifact from `main`.

## Pull request checklist
- [ ] `npm test` passes with no page errors
- [ ] Phone checked (portrait and landscape) if the HUD or controls changed
- [ ] CHANGELOG.md updated under "Unreleased"
- [ ] No third-party network requests added
- [ ] No personal email in commits (use your GitHub no-reply address)

## Good first tasks
See the open issues table in [docs/REVIEW.md](docs/REVIEW.md): instanced cars and pedestrians, chunked block meshes, packed saves.

## Note on v3.1
This file was written on `develop` at the same time three fixes (doctype/viewport, shareable
city seed, mission generalization, stunt scoring) were pushed straight to `main` via an
ad hoc `dev` branch - no feature branches, no PRs, no CHANGELOG entries as they landed.
`main` was fully tested at every step and nothing in it is broken, but v3.1 did not follow
the process above. Starting now, it does: new work goes through `feature/<short-name>` ->
PR into `develop` -> a `Release vX.Y` PR into `main`.
