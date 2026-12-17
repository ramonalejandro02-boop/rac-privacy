# Skills de video instaladas (de los reels de referencia)

| Skill | Origen (licencia) | Para qué |
|---|---|---|
| hyperframes, hyperframes-cli, hyperframes-registry, media-use, style-sampling | github.com/heygen-com/hyperframes (Apache-2.0) | Videos con HTML + GSAP renderizados en local (`npx hyperframes`) |
| earshot, real-sound | github.com/Leonxlnx/earshot (MIT) | Efectos de sonido generados por código y mezcla para video |
| find-skills | github.com/vercel-labs/skills (MIT) | Buscar más skills (`npx skills find ...`) |

Reglas de este proyecto (sin cuentas ni pagos):
- HyperFrames: usar solo lo local (render local, voz Kokoro en el equipo). No `auth`, no `cloud render`, no catálogo HeyGen, no créditos.
  No enviar la "usage note" (`npx hyperframes events`): el usuario no quiere servicios de terceros.
- Earshot: solo modo local. Nunca la opción con GEMINI_API_KEY (sube audio a Google).
- Openverse (sonidos con licencia Creative Commons) es API pública sin cuenta: api.openverse.org.
