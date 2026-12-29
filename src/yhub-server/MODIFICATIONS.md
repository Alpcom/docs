# Modifications of yhub-server

Based on Docs v6.2.0 (`532dd119`), modified on 2026-12-29. These modifications are
released under the AGPL-3.0, like the combined work they form with `@y/hub`
(see [LICENSE](./LICENSE)).

- The JWTs exchanged with the Django backend are signed and verified with
  ML-DSA-65 (FIPS 204) instead of RS256: `src/backend.ts`, `src/server.ts`.
- The server runs on Node 24, the first release line able to sign with ML-DSA,
  and accepts 16 kB of headers, for these signatures to fit: `Dockerfile`.
