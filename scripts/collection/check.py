"""Rebuild authored modules in a temporary location and report any drift."""
from tempfile import TemporaryDirectory
from pathlib import Path
import struct
import create


def check():
    source = create.ROOT
    count = 0
    differences = []
    with TemporaryDirectory() as temp:
        create.ROOT = Path(temp)
        try:
            for record in create.rows('topics'):
                create.create(record)
                count += 1
            for path in create.ROOT.glob('designs/*/*/*'):
                dest = source / path.relative_to(create.ROOT)
                expected = path.read_bytes()
                if path.name == 'metadata.json':
                    expected = expected.replace(b'/preview.svg', b'/screen.png')
                    capture = dest.with_name('screen.png').read_bytes()
                    if capture[:8]!=b'\x89PNG\r\n\x1a\n' or struct.unpack('>II',capture[16:24]) != (800,450):
                        differences.append(str(dest.with_name('screen.png')))
                if not dest.is_file() or expected != dest.read_bytes():
                    differences.append(str(dest))
        finally:
            create.ROOT = source
    if differences:
        raise SystemExit('Inspect before editing generated files:\n'+'\n'.join(differences))
    print(f'PASS {count} authored modules match sources and have 800x450 PNG captures')


if __name__ == '__main__':
    check()
