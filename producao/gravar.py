"""Grava a narração das aulas: lê <pasta>/roteiro.json ([{id, texto}]) e grava <pasta>/voz/<id>.mp3 e <id>.vtt (tempos das palavras).
Só grava de novo o que mudou (hash da voz + texto)."""
import asyncio, json, os, sys, hashlib
import edge_tts
P = os.path.abspath(sys.argv[1]); V = os.path.join(P, 'voz'); os.makedirs(V, exist_ok=True)
VOZ = os.environ.get('VOZ', 'pt-BR-FranciscaNeural')
rot = json.load(open(os.path.join(P, 'roteiro.json'), encoding='utf-8'))
vp = os.path.join(V, 'versao.json'); ver = json.load(open(vp, encoding='utf-8')) if os.path.exists(vp) else {}
async def um(it):
    mp3 = os.path.join(V, it['id'] + '.mp3')
    for t in range(6):
        try:
            try: c = edge_tts.Communicate(it['texto'], it.get('voz', VOZ), rate=it.get('rate', '+4%'), boundary='WordBoundary')
            except TypeError: c = edge_tts.Communicate(it['texto'], it.get('voz', VOZ), rate=it.get('rate', '+4%'))
            pal = []
            with open(mp3, 'wb') as f:
                async for ch in c.stream():
                    if ch['type'] == 'audio': f.write(ch['data'])
                    elif ch['type'] in ('WordBoundary', 'SentenceBoundary'): pal.append([round(ch['offset'] / 1e7, 3), round(ch['duration'] / 1e7, 3), ch['text']])
            json.dump(pal, open(mp3[:-4] + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
            if os.path.getsize(mp3) > 1000: return True
        except Exception as e: print('tentativa', t + 1, it['id'], e)
        await asyncio.sleep(3 * (t + 1))
    return False
async def main():
    novo = {}; g = f = 0
    for it in rot:
        h = hashlib.md5((it.get('voz', VOZ) + it.get('rate', '+4%') + it['texto']).encode()).hexdigest()[:10]
        mp3 = os.path.join(V, it['id'] + '.mp3')
        if ver.get(it['id']) != h or not os.path.exists(mp3):
            if not await um(it): f += 1; print('falhou', it['id']); continue
            g += 1; await asyncio.sleep(0.4)
        novo[it['id']] = h
    json.dump(novo, open(vp, 'w', encoding='utf-8'), indent=0)
    print(f'{len(novo)} prontos, {g} gravados agora, {f} falhas')
asyncio.run(main())
