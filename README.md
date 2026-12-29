# bernard-skills

Skills personales de Bernardo para agentes de código. Cada una vive en `skills/<nombre>/`, con su `SKILL.md` y todo lo que necesita para funcionar.

| Skill | Para qué |
|---|---|
| [video-presentaciones](skills/video-presentaciones/SKILL.md) | Videos narrados con subtítulos (MP4) y diapositivas (PDF), con Remotion y edge-tts |

Para usar una skill en Claude Code, copia su carpeta en `~/.claude/skills/`:

```powershell
Copy-Item -Recurse skills\video-presentaciones "$HOME\.claude\skills\video-presentaciones"
```

## Licencia

[MIT](LICENSE). No cubre lo de terceros: la fuente Inter conserva su [licencia SIL OFL 1.1](skills/video-presentaciones/plantilla/public/fuentes/LICENCIA-inter.txt) y Remotion, que se instala aparte, tiene [licencia propia](https://www.remotion.dev/docs/license) (gratis para personas y empresas de hasta 3 empleados).
