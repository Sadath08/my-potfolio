import re
from urllib.parse import urlparse


EMAIL_RE = re.compile(r'^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$')
SLUG_RE = re.compile(r'[^a-z0-9]+')


def slugify(text: str) -> str:
    cleaned = SLUG_RE.sub('-', (text or '').lower()).strip('-')
    return cleaned[:140] or 'item'


def is_valid_email(value: str) -> bool:
    if not value or len(value) > 180:
        return False
    return bool(EMAIL_RE.match(value.strip()))


def is_safe_url(value: str, allow_empty: bool = True, allow_relative: bool = True) -> bool:
    if not value:
        return allow_empty
    v = value.strip()
    if allow_relative and v.startswith('/') and not v.startswith('//'):
        return True
    parsed = urlparse(v)
    return parsed.scheme in ('http', 'https') and bool(parsed.netloc)


def clean_str(value, max_len: int = 500) -> str:
    if value is None:
        return ''
    return str(value).strip()[:max_len]


def safe_int(value, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def clean_str_list(
    value,
    max_items: int = 50,
    max_len: int = 180,
    split_on_comma: bool = False,
) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        lines = [part.strip() for part in value.replace('\r', '').split('\n') if part.strip()]
        if split_on_comma and len(lines) == 1 and ',' in lines[0]:
            items = [part.strip() for part in lines[0].split(',') if part.strip()]
        else:
            items = lines
    elif isinstance(value, list):
        items = [str(item).strip() for item in value if str(item).strip()]
    else:
        return []
    return [item[:max_len] for item in items[:max_items]]


def clean_url_list(value, max_items: int = 20) -> list[str]:
    if not isinstance(value, list):
        return []
    out = []
    for item in value[:max_items]:
        s = str(item).strip()
        if is_safe_url(s, allow_empty=False, allow_relative=True):
            out.append(s[:500])
    return out
