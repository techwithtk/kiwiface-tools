import { dev, TEXT_FILES } from './helpers';

const HASH_NOTE = 'Hashing runs in your browser with the built-in Web Crypto API, so the text you hash is never uploaded.';

function hashTool(slug: string, name: string, op: string, bits: number, chars: number, extra: string, faq: { q: string; a: string }[]) {
  return dev({
    slug,
    title: `${name} Hash Generator`,
    params: { op, placeholder: 'Type or paste text to hash' },
    summary: `Generate the ${name} hash of any text instantly. ${bits}-bit, ${chars} hex characters.`,
    keywords: [name.toLowerCase(), 'hash', 'checksum', 'digest', 'hex'],
    accepts: TEXT_FILES,
    body: extra.replace('{NOTE}', HASH_NOTE),
    faq,
  });
}

export const encodeTools = [
  dev({
    slug: 'base64-encode',
    title: 'Base64 Encoder',
    params: { op: 'base64-encode', placeholder: 'Hello, world!' },
    summary: 'Encode text to Base64, with full support for emoji and non-English characters.',
    keywords: ['base64', 'encode', 'btoa'],
    accepts: TEXT_FILES,
    body: `Base64 turns any data into a string made only of letters, digits, plus and slash, so it can travel safely through systems that only handle plain text. You see it in email attachments, data URLs, HTTP Basic auth headers, JSON Web Tokens and many API payloads.

This encoder first converts your text to UTF-8 bytes and then encodes those bytes. That matters: the browser's built-in btoa function fails on characters outside basic Latin, but this tool handles accents, emoji, Chinese, Arabic and every other script correctly.

Remember that Base64 is an encoding, not encryption. Anyone can decode it, so never use it to hide passwords. The encoding happens on your device as you type, and the result is ready to copy into a header, config file or request body.`,
    faq: [
      { q: 'Is Base64 encryption?', a: 'No. Base64 is a reversible encoding that anyone can decode. It does not protect data.' },
      { q: 'Why is Base64 output longer than my text?', a: 'Base64 uses 4 characters for every 3 bytes, so output is about 33% larger than the input.' },
    ],
  }),
  dev({
    slug: 'base64-decode',
    title: 'Base64 Decoder',
    params: { op: 'base64-decode', placeholder: 'SGVsbG8sIHdvcmxkIQ==' },
    summary: 'Decode Base64 or Base64URL strings back to readable text.',
    keywords: ['base64', 'decode', 'atob', 'base64url'],
    accepts: TEXT_FILES,
    body: `Found a long string of letters ending in = or == in a log, header or config file? It is probably Base64. Paste it here to see the original text.

The decoder accepts both standard Base64 and the URL-safe variant, which uses - and _ instead of + and /. Line breaks and spaces inside the input are ignored, so you can paste wrapped output from email headers or PEM files. The decoded bytes are read as UTF-8, so accented letters and emoji come back correctly.

If the decoded data is not valid text, for example an image or a zip file encoded as Base64, the tool tells you rather than showing garbled characters. Decoding runs locally in your browser, which matters because Base64 strings often hide credentials such as Basic auth headers.`,
    faq: [
      { q: 'What is Base64URL?', a: 'A URL-safe version of Base64 that uses - and _ instead of + and /. This decoder reads both.' },
      { q: 'Why does decoding fail?', a: 'Either the string is not valid Base64, or it encodes binary data such as an image rather than text.' },
    ],
  }),
  dev({
    slug: 'url-encode',
    title: 'URL Encoder',
    params: { op: 'url-encode', placeholder: 'name=Ana Lopez&city=São Paulo' },
    summary: 'Percent-encode text so it is safe to put in a URL or query string.',
    keywords: ['url', 'encode', 'percent encoding', 'encodeURIComponent', 'query string'],
    accepts: TEXT_FILES,
    body: `URLs can only contain a limited set of characters. Spaces, ampersands, question marks, slashes and any non-English letters must be percent-encoded before they go into a query string, or the link breaks or sends the wrong value.

This tool applies the same encoding as JavaScript's encodeURIComponent. Each unsafe character becomes a percent sign followed by its UTF-8 byte in hex: a space becomes %20, an ampersand becomes %26, and ã becomes %C3%A3. Letters, digits and the characters - _ . ! ~ * ' ( ) are left as they are.

Use it when you build links by hand, add parameters to an API call, write redirect URLs or debug tracking links. Encode each parameter value on its own, not the whole URL, so the separators keep their meaning. All encoding happens in your browser.`,
    faq: [
      { q: 'Should I encode the whole URL?', a: 'No. Encode only the parameter values. Encoding the whole URL also encodes the :// and / characters, which breaks it.' },
      { q: 'Why is a space %20 and not +?', a: 'Both are used. %20 is correct everywhere in a URL, while + only means a space inside form-encoded query strings.' },
    ],
  }),
  dev({
    slug: 'url-decode',
    title: 'URL Decoder',
    params: { op: 'url-decode', placeholder: 'name%3DAna%20Lopez%26city%3DS%C3%A3o%20Paulo' },
    summary: 'Decode percent-encoded URLs and query strings back to readable text.',
    keywords: ['url', 'decode', 'percent encoding', 'decodeURIComponent', 'query string'],
    accepts: TEXT_FILES,
    body: `Tracking links, redirect URLs and API logs are often full of %20, %3D and %2F sequences that make them hard to read. Paste the text here and every percent-encoded sequence is turned back into the character it stands for.

The decoder reads multi-byte UTF-8 sequences correctly, so %C3%A9 becomes é and emoji come back whole. It also turns + into a space, because that is how HTML forms encode spaces in query strings.

If the input contains a broken sequence, such as a % sign not followed by two hex digits, you get a clear error instead of half-decoded output. A common use is unpacking a redirect parameter to see where a link really goes before you click it. Decoding happens on your device, so the URLs you check are never logged anywhere.`,
    faq: [
      { q: 'Why do I get "URI malformed"?', a: 'The text contains a % that is not followed by a valid two-digit hex code. Fix or remove that character and try again.' },
      { q: 'Does this turn + into a space?', a: 'Yes, because HTML forms encode spaces as + in query strings.' },
    ],
  }),
  dev({
    slug: 'html-entity-encode',
    title: 'HTML Entity Encoder',
    params: { op: 'html-encode', placeholder: '<p class="note">Tom & Jerry</p>' },
    summary: 'Escape <, >, &, " and \' as HTML entities so text displays safely in a web page.',
    keywords: ['html', 'entities', 'escape', 'encode', 'xss'],
    accepts: TEXT_FILES,
    body: `If you put text containing < or & straight into HTML, the browser tries to read it as markup. Code samples disappear, layouts break, and in the worst case user input runs as a script. Escaping those characters as HTML entities fixes all of that.

This encoder replaces the five characters that matter: & becomes &amp;, < becomes &lt;, > becomes &gt;, " becomes &quot; and ' becomes &#39;. Everything else is left as it is, because modern pages use UTF-8 and do not need accented letters or emoji turned into entities.

Use it to show code snippets in a blog post, paste user-generated text into a template, or write HTML attribute values by hand. The escaping runs in your browser. To reverse it, use the HTML Entity Decoder.`,
    faq: [
      { q: 'Which characters need escaping in HTML?', a: 'The ampersand, less-than and greater-than signs, and both kinds of quote when they appear inside attribute values.' },
      { q: 'Does this prevent XSS?', a: 'Escaping these characters is the core defense when inserting text into HTML content and quoted attributes. It is not enough for URLs, JavaScript or CSS contexts.' },
    ],
  }),
  dev({
    slug: 'html-entity-decode',
    title: 'HTML Entity Decoder',
    params: { op: 'html-decode', placeholder: '&lt;b&gt;Tom &amp; Jerry&lt;/b&gt; &#8364;10' },
    summary: 'Turn HTML entities like &amp; and &#8364; back into normal characters.',
    keywords: ['html', 'entities', 'unescape', 'decode'],
    accepts: TEXT_FILES,
    body: `Text copied from web page source, RSS feeds or database exports is often full of &amp;, &quot; and numeric codes like &#8217;. This decoder turns them back into the characters they represent, so the text is readable and ready to reuse.

It handles named entities for the common characters (&amp;, &lt;, &gt;, &quot;, &apos; and &nbsp;), decimal codes such as &#169;, and hex codes such as &#x1F600;, which covers emoji and every other Unicode character. Unknown names are left untouched rather than guessed at.

The decoder works on plain text and never renders or runs the result as HTML, so it is safe to paste untrusted content. It is useful for cleaning scraped content, fixing double-escaped strings in a CMS, or reading the real value of an attribute. Everything runs locally in your browser.`,
    faq: [
      { q: 'What is the difference between &#169; and &#xA9;?', a: 'Both are the © sign. The first uses a decimal code, the second a hexadecimal code.' },
      { q: 'Why does my text show &amp;amp;?', a: 'It was escaped twice. Run it through the decoder twice to get back to the original.' },
    ],
  }),
  hashTool('md5-hash-generator', 'MD5', 'md5', 128, 32,
    `MD5 turns any text into a fixed 32-character hexadecimal fingerprint. The same input always gives the same hash, and even a one-letter change gives a completely different one. That makes it handy for checking whether two pieces of text are identical, building cache keys or matching checksums published next to older downloads.

MD5 is no longer safe for security. Researchers can create two different inputs with the same MD5 hash, so never use it for passwords, signatures or anything an attacker could tamper with. For those, use SHA-256 or a proper password hashing function such as bcrypt or Argon2.

The text is converted to UTF-8 before hashing, which matches what most programming languages and command-line tools do, so your result will agree with md5sum and similar tools. {NOTE}`,
    [
      { q: 'Is MD5 secure?', a: 'No. MD5 has known collision attacks. Use it only for non-security checksums, never for passwords.' },
      { q: 'Can an MD5 hash be reversed?', a: 'Not directly, but short or common inputs can be found with lookup tables. That is another reason not to use it for passwords.' },
    ]),
  hashTool('sha1-hash-generator', 'SHA-1', 'sha1', 160, 40,
    `SHA-1 produces a 40-character hexadecimal hash from any text. It was the standard hash for years and is still everywhere: Git identifies every commit and file by its SHA-1 hash, and many older systems use it in checksums and APIs.

SHA-1 is considered broken for security. In 2017 researchers produced two different PDF files with the same SHA-1 hash, so certificate authorities and browsers stopped accepting it for signatures. Use it when you must match an existing system, and choose SHA-256 for anything new.

This tool encodes your text as UTF-8 before hashing, so the result matches sha1sum, Python's hashlib and similar tools for the same input. Watch for a trailing newline: many command-line examples hash the text plus a line break, which changes the result completely. {NOTE}`,
    [
      { q: 'Is SHA-1 still safe to use?', a: 'Not for security. Practical collisions exist. It is fine for non-security uses such as matching Git object IDs.' },
      { q: 'Why does my result differ from the command line?', a: 'echo adds a newline. Use echo -n, or add a line break at the end of your text here, to get matching results.' },
    ]),
  hashTool('sha256-hash-generator', 'SHA-256', 'sha256', 256, 64,
    `SHA-256 is the most widely used secure hash today. It turns any text into a 64-character hexadecimal fingerprint, and no one has found two inputs that share a hash. It secures TLS certificates, software downloads, Bitcoin, package lockfiles and API request signing.

Use this generator to check that a downloaded file's published checksum matches, to create stable IDs from content, or to debug signature code by comparing your program's output with a known-good result. The text is encoded as UTF-8 first, so results match sha256sum, OpenSSL and every major language library.

A hash on its own is not a good way to store passwords, because fast hashes can be guessed at billions per second. For passwords, use a slow function built for the job, such as Argon2 or bcrypt. {NOTE}`,
    [
      { q: 'Is SHA-256 secure?', a: 'Yes. There are no known practical collision or preimage attacks on SHA-256.' },
      { q: 'Should I store passwords as SHA-256?', a: 'No. Use a slow password hash such as Argon2, scrypt or bcrypt, which are designed to resist guessing.' },
    ]),
  hashTool('sha384-hash-generator', 'SHA-384', 'sha384', 384, 96,
    `SHA-384 is a member of the SHA-2 family that gives a longer, 96-character hexadecimal hash. Internally it is a shortened version of SHA-512, which makes it fast on 64-bit processors while its truncated output also protects it against length-extension attacks.

You will most often meet SHA-384 in Subresource Integrity attributes on script and stylesheet tags, where browsers check that a file from a CDN has not been changed, and in TLS cipher suites and some government security standards that call for a stronger hash than SHA-256.

This generator returns the hash as lowercase hex. To build an SRI value you need the Base64 form of the raw bytes instead, so treat the hex output here as a way to verify and compare values. Your text is encoded as UTF-8 before hashing. {NOTE}`,
    [
      { q: 'Where is SHA-384 used?', a: 'Commonly in Subresource Integrity hashes for scripts, in TLS, and in standards that require a 192-bit security level.' },
      { q: 'Is SHA-384 better than SHA-256?', a: 'It has a longer output and resists length-extension attacks. For most uses both are secure.' },
    ]),
  hashTool('sha512-hash-generator', 'SHA-512', 'sha512', 512, 128,
    `SHA-512 produces the longest standard hash in the SHA-2 family: 128 hexadecimal characters. Because it works on 64-bit words, it is often faster than SHA-256 on modern 64-bit computers, despite the longer output.

It is used in Linux password files (as the basis for the sha512crypt scheme), in many backup and file-sync tools, in some blockchain systems and in signature schemes such as Ed25519, which uses SHA-512 internally. It is a good choice when you want the widest possible safety margin.

Paste any text to see its SHA-512 hash, or open a text file. The input is converted to UTF-8 first, so results match sha512sum and standard libraries. Compare the full 128 characters when you check a checksum; matching only the start is not enough. {NOTE}`,
    [
      { q: 'Why is SHA-512 sometimes faster than SHA-256?', a: 'It processes data in 64-bit chunks, which suits 64-bit processors well.' },
      { q: 'How long is a SHA-512 hash?', a: '512 bits, shown as 128 hexadecimal characters.' },
    ]),
  dev({
    slug: 'json-escape',
    title: 'JSON String Escape',
    params: { op: 'json-escape', placeholder: 'He said "hi"\nNew line here' },
    summary: 'Escape quotes, backslashes and line breaks so text fits inside a JSON string.',
    keywords: ['json', 'escape', 'string', 'quotes', 'newline'],
    accepts: TEXT_FILES,
    body: `Putting a block of text inside a JSON string by hand is fiddly. Every double quote needs a backslash, every backslash needs another backslash, and line breaks and tabs must become \\n and \\t. One missed character makes the whole document invalid.

This tool does the escaping for you. Paste the raw text, such as an HTML snippet, an SQL query, a multi-line message or a Windows file path, and copy out a version you can drop between the quotes of a JSON value. It uses the browser's own JSON encoder, so the output follows the standard exactly, including escapes for control characters.

The surrounding quotes are left off so you can paste the result into an existing string. To go the other way, use JSON String Unescape. All escaping happens in your browser.`,
    faq: [
      { q: 'Which characters are escaped?', a: 'Double quotes, backslashes, and control characters such as line breaks, tabs and carriage returns.' },
      { q: 'Are the outer quotes included?', a: 'No. You get only the inside of the string so you can paste it between existing quotes.' },
    ],
  }),
  dev({
    slug: 'json-unescape',
    title: 'JSON String Unescape',
    params: { op: 'json-unescape', placeholder: 'He said \\"hi\\"\\nNew line here' },
    summary: 'Turn an escaped JSON string with \\n and \\" back into plain readable text.',
    keywords: ['json', 'unescape', 'string', 'newline', 'decode'],
    accepts: TEXT_FILES,
    body: `Logs, API responses and database dumps often contain text that has been escaped for JSON: one long line full of \\n, \\" and \\u00e9 sequences. This tool turns that back into the original text, with real line breaks, quotes and accented characters.

Paste the contents of the string without its surrounding quotes. The tool reads it with the browser's JSON parser, so every standard escape works, including \\t for tabs, \\\\ for a backslash and \\uXXXX for any Unicode character. If the text has an invalid escape or an unescaped quote in the middle, you get the parser's error so you know what to fix.

It is useful for reading stack traces stored in JSON logs, extracting HTML or SQL from config files, or checking what an API actually sent. The work happens on your device.`,
    faq: [
      { q: 'Should I include the outer quotes?', a: 'No. Paste only the text between the quotes.' },
      { q: 'What does \\u00e9 mean?', a: 'It is a Unicode escape. \\u00e9 is the letter é. The tool converts all of these automatically.' },
    ],
  }),
  dev({
    slug: 'slugify',
    title: 'Slug Generator',
    params: { op: 'slugify', placeholder: 'Ten Tips for Faster Websites in 2027!' },
    summary: 'Turn titles into clean, lowercase URL slugs like ten-tips-for-faster-websites.',
    keywords: ['slug', 'url', 'permalink', 'seo', 'kebab'],
    accepts: TEXT_FILES,
    body: `A slug is the readable part of a URL that identifies a page, like /blog/ten-tips-for-faster-websites. Good slugs are short, lowercase, and use only letters, numbers and hyphens, which makes them easy to share and helps search engines understand the page.

This generator turns any title into a slug. Accents are removed so café becomes cafe, punctuation and spaces become single hyphens, and leading or trailing hyphens are trimmed. The result is safe to use in a URL without any further encoding.

Use it for blog posts, product pages, file names and anchor IDs. For SEO, keep slugs short and drop filler words like "a" and "the" by hand where it reads better. Each line of input is treated as part of one slug, and all processing happens in your browser.`,
    faq: [
      { q: 'What characters can a URL slug contain?', a: 'For best compatibility, lowercase letters a to z, digits and hyphens. This tool outputs only those.' },
      { q: 'Should slugs use hyphens or underscores?', a: 'Hyphens. Google treats hyphens as word separators but reads underscores as joining words.' },
    ],
  }),
];
