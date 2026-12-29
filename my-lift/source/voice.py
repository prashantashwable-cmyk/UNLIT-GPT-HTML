"""voice.py: reads the explanations of the pages aloud, line by line.
   voice.py LANG IN.json OUT MODELS [part/of]     IN.json is made by: node my-lift/source/help.mjs say FOLDER     MODELS holds the unpacked voices mr/mr, hi/hi and enhi/en+hi
   writes OUT/LANG/page.wav and OUT/LANG/page.json {"v": mark of the text, "at": second at which each line begins}; then: node my-lift/source/help.mjs take OUT
   The voices are the female ones of AI4Bharat Indic-TTS (MIT licence, github.com/AI4Bharat/Indic-TTS). Needs: pip install coqui-tts torchcodec soundfile. Run it with python -I."""
import sys, json, os, time, tempfile, torch, numpy as np, soundfile as sf
real = torch.load
def safe(*a, **k): k['weights_only'] = True; return real(*a, **k)      # a downloaded file may hold numbers only, no program
torch.load = safe; torch.set_num_threads(int(os.environ.get('THREADS', '1')))
from TTS.utils.synthesizer import Synthesizer
lang, src, out, models = sys.argv[1:5]; d = os.path.join(models, {'mr': 'mr/mr', 'hi': 'hi/hi', 'en': 'enhi/en+hi'}[lang])
c = json.load(open(d + '/fastpitch/config.json', encoding='utf8')); c['speakers_file'] = c['model_args']['speakers_file'] = d + '/fastpitch/speakers.pth'
known = set(c['characters']['characters'] + c['characters']['punctuations'] + ' ' + "'"); f = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf8'); json.dump(c, f); f.close()
s = Synthesizer(tts_checkpoint=d + '/fastpitch/best_model.pth', tts_config_path=f.name, vocoder_checkpoint=d + '/hifigan/best_model.pth', vocoder_config=d + '/hifigan/config.json', use_cuda=False); os.unlink(f.name)
todo = sorted(json.load(open(src, encoding='utf8')).items()); a, b = map(int, (sys.argv[5] if len(sys.argv) > 5 else '0/1').split('/')); todo = todo[a::b]
os.makedirs(os.path.join(out, lang), exist_ok=True); rate = s.output_sample_rate; gap = np.zeros(int(rate * .36), dtype=np.float32)
for name, q in todo:
    t0 = time.time(); parts, at, n = [], [], 0
    for line in q['t']:
        odd = {x for x in line.lower() if x not in known}
        if odd: print('NOT KNOWN', lang, name, odd, flush=True)
        w = np.asarray(s.tts(line, speaker_name='female', split_sentences=False), dtype=np.float32); at.append(round(n / rate, 2)); parts += [w, gap]; n += len(w) + len(gap)
    w = np.concatenate(parts); w = w / max(.01, float(np.abs(w).max())) * .89; p = os.path.join(out, lang, name); sf.write(p + '.wav', w, rate); json.dump({'v': q['v'], 'at': at}, open(p + '.json', 'w'))
    print(lang, name, round(len(w) / rate, 1), 's in', round(time.time() - t0, 1), flush=True)
