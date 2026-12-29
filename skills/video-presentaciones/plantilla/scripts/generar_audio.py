"""Genera la narración con edge-tts: un MP3 por escena, tiempos por palabra y subtítulos.

Entrada : contenido/guion.json      (voz, velocidad y texto "narracion" de cada escena)
Salida  : public/audio/<id>.mp3
          contenido/narracion.json  (palabras con su tiempo y subtítulos por escena)

Normalmente se ejecuta con `npm run audio`, que le pasa las rutas del guion activo.
Las escenas cuyo texto, voz y velocidad no cambiaron no se vuelven a generar (usa --forzar).
Solo se envía a Microsoft el texto de la narración del guion.
"""
import argparse
import asyncio
import json
import re
import sys
import unicodedata
from pathlib import Path

import edge_tts

RAIZ = Path(__file__).resolve().parent.parent
MAX_CARACTERES = 74  # largo máximo de un subtítulo (dos líneas cómodas)


def normalizar(texto: str) -> str:
    sin_acentos = unicodedata.normalize("NFD", texto)
    sin_acentos = "".join(c for c in sin_acentos if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", sin_acentos.lower())


def partir_subtitulos(texto: str) -> list[str]:
    """Parte el texto en frases cortas, cortando de preferencia en la puntuación."""
    oraciones = [o.strip() for o in re.split(r"(?<=[.!?…])\s+", texto) if o.strip()]
    resultado: list[str] = []
    for oracion in oraciones:
        palabras = oracion.split()
        partes = -(-len(oracion) // MAX_CARACTERES)  # techo
        inicio = 0
        for parte in range(1, partes):
            # Corte ideal: partes de largo parecido; se prefiere cortar tras una coma.
            ideal = len(oracion) * parte / partes
            mejor, mejor_costo = None, None
            for i in range(inicio + 2, len(palabras) - 1):
                posicion = len(" ".join(palabras[:i]))
                costo = abs(posicion - ideal) - (22 if palabras[i - 1][-1] in ",;:" else 0)
                if mejor_costo is None or costo < mejor_costo:
                    mejor, mejor_costo = i, costo
            if mejor is None:
                break
            resultado.append(" ".join(palabras[inicio:mejor]))
            inicio = mejor
        resultado.append(" ".join(palabras[inicio:]))
    return resultado


async def sintetizar(texto: str, voz: str, velocidad: str, destino: Path) -> list[dict]:
    texto_tts = texto.replace("«", "").replace("»", "")
    comunicar = edge_tts.Communicate(texto_tts, voz, rate=velocidad, boundary="WordBoundary")
    palabras = []
    with destino.open("wb") as archivo:
        async for trozo in comunicar.stream():
            if trozo["type"] == "audio":
                archivo.write(trozo["data"])
            elif trozo["type"] == "WordBoundary":
                inicio = trozo["offset"] / 10_000  # unidades de 100 ns -> ms
                palabras.append(
                    {
                        "texto": trozo["text"],
                        "inicioMs": round(inicio),
                        "finMs": round(inicio + trozo["duration"] / 10_000),
                    }
                )
    return palabras


def construir_subtitulos(texto: str, palabras: list[dict]) -> tuple[list[dict], bool]:
    bloques = partir_subtitulos(texto)
    tokens = [[t for t in b.split() if normalizar(t)] for b in bloques]
    total = sum(len(t) for t in tokens)
    exacto = total == len(palabras)
    subtitulos = []
    indice = 0
    for bloque, toks in zip(bloques, tokens):
        if exacto:
            primero, ultimo = indice, indice + len(toks) - 1
        else:  # respaldo: reparto proporcional si el servicio partió distinto las palabras
            primero = round(indice * len(palabras) / total)
            ultimo = max(primero, round((indice + len(toks)) * len(palabras) / total) - 1)
        primero = min(primero, len(palabras) - 1)
        ultimo = min(max(ultimo, primero), len(palabras) - 1)
        subtitulos.append(
            {"text": bloque, "startMs": palabras[primero]["inicioMs"], "endMs": palabras[ultimo]["finMs"]}
        )
        indice += len(toks)
    # Cada subtítulo se queda en pantalla hasta que empieza el siguiente (sin huecos).
    for actual, siguiente in zip(subtitulos, subtitulos[1:]):
        actual["endMs"] = siguiente["startMs"]
    subtitulos[-1]["endMs"] += 350
    return subtitulos, exacto


async def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--guion", default="contenido/guion.json")
    parser.add_argument("--salida", default="contenido/narracion.json")
    parser.add_argument("--audio", default="audio", help="Carpeta de los MP3 dentro de public/")
    parser.add_argument("--voz", help="Voz de edge-tts (por defecto, la del guion)")
    parser.add_argument("--velocidad", help="Velocidad, p. ej. +5%% (por defecto, la del guion)")
    parser.add_argument("--forzar", action="store_true", help="Regenera todos los audios")
    args = parser.parse_args()

    ruta_guion = (RAIZ / args.guion).resolve()
    ruta_salida = (RAIZ / args.salida).resolve()
    guion = json.loads(ruta_guion.read_text(encoding="utf-8"))
    meta = guion["meta"]
    if meta.get("sinVoz"):
        print('El guion tiene "sinVoz": true; no hay audio que generar.')
        return
    voz = args.voz or meta.get("voz") or "es-MX-DaliaNeural"
    velocidad = args.velocidad or meta.get("velocidad") or "+0%"
    carpeta = RAIZ / "public" / args.audio
    carpeta.mkdir(parents=True, exist_ok=True)

    previas = {}
    if ruta_salida.exists() and not args.forzar:
        anterior = json.loads(ruta_salida.read_text(encoding="utf-8"))
        if anterior.get("voz") == voz and anterior.get("velocidad") == velocidad:
            previas = {e["id"]: e for e in anterior["escenas"]}

    escenas = []
    for escena in guion["escenas"]:
        texto = (escena.get("narracion") or "").strip()
        if not texto:
            continue
        nombre = f"{escena['id']}.mp3"
        previa = previas.get(escena["id"])
        if previa and previa["texto"] == texto and (carpeta / nombre).exists():
            print(f"{nombre}: sin cambios")
            escenas.append(previa)
            continue
        palabras = await sintetizar(texto, voz, velocidad, carpeta / nombre)
        if not palabras:
            raise SystemExit(f"edge-tts no devolvió audio para la escena «{escena['id']}»")
        subtitulos, exacto = construir_subtitulos(texto, palabras)
        fin = palabras[-1]["finMs"]
        print(
            f"{nombre}: {len(palabras)} palabras, voz hasta {fin / 1000:.2f}s, "
            f"{len(subtitulos)} subtítulos, alineación {'exacta' if exacto else 'PROPORCIONAL'}"
        )
        escenas.append(
            {
                "id": escena["id"],
                "texto": texto,
                "audio": f"{args.audio}/{nombre}",
                "finVozMs": fin,
                "palabras": [{"t": p["inicioMs"], "n": normalizar(p["texto"])} for p in palabras],
                "subtitulos": subtitulos,
            }
        )

    ruta_salida.write_text(
        json.dumps({"voz": voz, "velocidad": velocidad, "escenas": escenas}, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    total = sum(e["finVozMs"] for e in escenas) / 1000
    print(f"Voz: {voz} ({velocidad}). Total de voz: {total:.1f}s -> {ruta_salida.relative_to(RAIZ)}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    asyncio.run(main())
