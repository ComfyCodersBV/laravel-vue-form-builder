const SAFE_SCHEMES = ['http', 'https', 'mailto', 'tel'];

export function normalizeHref(href: string): string {
    return href.replace(/^[\u0000- ]+|[\u0000- ]+$/g, '').replace(/[\t\n\r]/g, '');
}

export function isSafeHref(href: unknown): href is string {
    if (typeof href !== 'string') {
        return false;
    }

    const normalized = normalizeHref(href);

    if (normalized === '') {
        return false;
    }

    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(normalized);

    return !scheme || SAFE_SCHEMES.includes((scheme[1] ?? '').toLowerCase());
}

export function isSafeFileUrl(url: unknown): url is string {
    if (typeof url === 'string' && normalizeHref(url).toLowerCase().startsWith('data:image/')) {
        return true;
    }

    return isSafeHref(url);
}

export function isInternalHref(href: string): boolean {
    const normalized = normalizeHref(href);

    return normalized.startsWith('/') && !/^\/[\/\\]/.test(normalized);
}
