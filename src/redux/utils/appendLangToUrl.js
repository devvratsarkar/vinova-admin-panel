/**
 * Appends lang from URL (?lang=xx) or localStorage to the given request URL for GET requests.
 * Only used when role is SuperAdmin (see withLangForGetIfSuperAdmin).
 * Uses localStorage as fallback so the first request after login has lang (avoids duplicate calls).
 */
export const appendLangToUrl = (url) => {
    if (typeof window === 'undefined') return url;
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const storedLang = typeof localStorage !== 'undefined' ? localStorage.getItem('lang') : null;
    const lang = urlLang || storedLang || 'en';
    if (!lang) return url;
    try {
        const [path, existingQuery] = url.split('?');
        const params = new URLSearchParams(existingQuery || '');
        if (params.has('lang')) return url;
        params.set('lang', lang);
        return `${path}?${params.toString()}`;
    } catch {
        return url;
    }
};

const withLangForGet = (args) => {
    const isGet = typeof args === 'string' || !args || (typeof args === 'object' && (!args.method || args.method === 'GET'));
    if (!isGet) return args;
    const url = typeof args === 'string' ? args : args?.url;
    if (!url) return args;
    const urlWithLang = appendLangToUrl(url);
    return typeof args === 'string' ? urlWithLang : { ...args, url: urlWithLang };
};

/** The language picked in the admin panel: ?lang= of the page, else the last one chosen. */
export const getSelectedLang = () => {
    if (typeof window === 'undefined') return null;
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const storedLang = typeof localStorage !== 'undefined' ? localStorage.getItem('lang') : null;
    return urlLang || storedLang || null;
};

/**
 * The language that is being edited travels in the header `x-content-lang` of every request (GET and write), not in the payload.
 * The backend (middlewares/contentLang.js) reads it for: where the text of a write goes ("en" = main fields, other = `translation`)
 * and which language a GET shows. A `lang` field that a form still puts in its FormData / JSON body is removed here, so the
 * header is the only source and a stale form value can never win.
 */
const withLangHeader = (args) => {
    const lang = getSelectedLang();
    if (!lang) return args;
    const base = typeof args === 'string' ? { url: args } : { ...args };
    const headers = new Headers(base.headers || {});
    headers.set('x-content-lang', lang);
    base.headers = headers;
    return base;
};

const withLangForWrite = (args) => {
    if (!args || typeof args !== 'object') return args;
    const next = withLangHeader(args);
    const body = args.body;
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
        if (body.has('lang')) body.delete('lang');
    } else if (body && typeof body === 'object' && !Array.isArray(body) && 'lang' in body) {
        const { lang: _lang, ...rest } = body;
        next.body = rest;
    }
    return next;
};

/**
 * SuperAdmin only (other roles have no language tabs): every request gets the header x-content-lang (a GET also keeps ?lang= as its cache key).
 * Use this in API slice baseQueryWithAuth.
 */
export const withLangForGetIfSuperAdmin = (args, api) => {
    const role = api?.getState()?.auth?.role;
    if (role !== 'SuperAdmin') return args;
    const method = typeof args === 'object' && args?.method ? String(args.method).toUpperCase() : 'GET';
    if (method !== 'GET') return withLangForWrite(args);
    // the ?lang= stays in the URL of a GET only so that every language has its own cache entry in RTK Query; the header is what the backend reads
    return withLangHeader(withLangForGet(args));
};
