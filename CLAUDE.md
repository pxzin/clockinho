# clockinho Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-11-21

## Active Technologies
- TypeScript 5.x + Svelte 5 (runes), SvelteKit (static adapter), UnoCSS, date-fns-tz (002-monthly-work-goals)
- chrome.storage.local (extensão) / localStorage (fallback web) (002-monthly-work-goals)

- TypeScript 5.x, Svelte 5 with runes + SvelteKit (static adapter), UnoCSS, Radix colors (semantic tokens 1-12), date-fns-tz (001-clock-in-tracker)

## Project Structure

```text
src/
tests/
```

## Commands

npm test && npm run lint

## Code Style

TypeScript 5.x, Svelte 5 with runes: Follow standard conventions

## Recent Changes
- 002-monthly-work-goals: Added TypeScript 5.x + Svelte 5 (runes), SvelteKit (static adapter), UnoCSS, date-fns-tz
- 001-clock-in-tracker: Added [if applicable, e.g., PostgreSQL, CoreData, files or N/A]

- 001-clock-in-tracker: Added TypeScript 5.x, Svelte 5 with runes + SvelteKit (static adapter), UnoCSS, Radix colors (semantic tokens 1-12), date-fns-tz

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->


---

# Reversa

> Framework de Engenharia Reversa instalado neste projeto.

## Como usar

Digite `/reversa` para ativar o Reversa e iniciar ou retomar a análise do projeto.

## Comportamento ao ativar

Quando o usuário digitar `/reversa` ou a palavra `reversa` sozinha em uma mensagem:

1. Ative o skill `reversa` disponível em `.claude/skills/reversa/SKILL.md`
2. Se não encontrar em `.claude/skills/`, tente `.agents/skills/reversa/SKILL.md`
3. Leia o SKILL.md na íntegra e siga exatamente as instruções do Reversa

## Regra não-negociável

Nunca apague, modifique ou sobrescreva arquivos pré-existentes do projeto legado.
O Reversa escreve **apenas** em `.reversa/` e `_reversa_sdd/`.
