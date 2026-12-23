# chainscope

How a software package gets tampered with on the way to you: six points between the developer and your machine, and one real attack at each.

<https://0-draft.github.io/chainscope/>

| Point | Case |
| --- | --- |
| A. Source | xz Utils, 2024 |
| B. Dependencies | Shai-Hulud, 2025 |
| C. Build | SolarWinds Orion, 2020 |
| D. Publish | LiteLLM, 2026 |
| E. Resolve | tj-actions/changed-files, 2025 |
| F. Install | pgserve, 2026 |

All the text is in `src/data/route.ts`. Statements about an incident come from the sources listed with it; the lists of what would and would not have helped are this site's own reading.

## Develop

```sh
npm install
npm run dev      # http://localhost:4321/chainscope
npm run check    # lint, typecheck, test, audit, build
```

One static Astro page and one stylesheet, with no client-side JavaScript.

## License

MIT. See [LICENSE](./LICENSE).
