"""Verify the original ElevenCreative files and optionally embed them for offline playback."""
import base64
import csv
import hashlib
import json
from pathlib import Path

def recordings(embed=False):
    folder = Path('audio')
    plan = json.loads(Path('audio-plan.json').read_text())
    with (folder / 'sound-map.csv').open(encoding='utf-8-sig', newline='') as stream:
        rows = list(csv.DictReader(stream))
    for key in ('file', 'elevencreative_node_id', 'generation_id'):
        if len(rows) != 69 or len({row[key] for row in rows if row[key]}) != 69:
            raise ValueError(f'Expected 69 distinct {key} entries')
    files = {row['file'] for row in rows}
    if (len(plan) != 69 or len({cue['id'] for cue in plan}) != 69
            or files != {cue['file'] for cue in plan}
            or files != {file.name for file in folder.glob('*.mp3')}):
        raise ValueError('Audio inventory mismatch')
    for cue in plan:
        data = (folder / cue['file']).read_bytes()
        if hashlib.sha256(data).hexdigest() != cue['sha256']:
            raise ValueError('Recording changed: ' + cue['file'])
        if embed:
            cue['src'] = 'data:audio/mpeg;base64,' + base64.b64encode(data).decode()
    return plan

if __name__ == '__main__':
    print(len(recordings()), 'unique mapped recordings verified')
