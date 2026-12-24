"""Turns the raw agent logs in .ai-raw/ into short, readable transcripts in docs/ai/transcripts/."""
import json, pathlib
home = str(pathlib.Path.cwd())
out = pathlib.Path('docs/ai/transcripts'); out.mkdir(parents=True, exist_ok=True)
for log in sorted(pathlib.Path('.ai-raw').glob('*.jsonl')):
    lines, footer = [f'# {log.stem}', ''], ''
    for raw in log.read_text().splitlines():
        event = json.loads(raw)
        if event['type'] == 'assistant':
            for part in event['message']['content']:
                if part['type'] == 'text':
                    lines += [part['text'], '']
                elif part['type'] == 'tool_use':
                    lines += [f"- `{part['name'].split('__')[-1]}` {json.dumps(part['input'])[:220]}"]
        elif event['type'] == 'result':
            footer = f"\n---\n{event['duration_ms'] / 1000:.0f} seconds, {event['num_turns']} turns"
    (out / f'{log.stem}.md').write_text('\n'.join(lines).replace(home, '.') + footer + '\n')
    print(log.stem, footer.split('\n')[-1])
