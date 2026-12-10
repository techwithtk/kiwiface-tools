import { dev, TEXT_FILES } from './helpers';

export const miscTools = [
  dev({
    slug: 'jwt-decoder',
    title: 'JWT Decoder',
    params: { op: 'jwt-decode', placeholder: 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMiLCJleHAiOjE3MDAwMDAwMDB9.signature' },
    summary: 'Decode a JSON Web Token to read its header, payload and expiry time, without sending it anywhere.',
    keywords: ['jwt', 'json web token', 'decode', 'bearer', 'oauth', 'claims'],
    accepts: TEXT_FILES,
    body: `A JSON Web Token is three Base64URL parts joined by dots: a header that names the signing algorithm, a payload of claims such as the user ID and expiry time, and a signature. This decoder splits the token and shows the header and payload as formatted JSON.

It also turns the standard time claims into readable dates. The iat (issued at), nbf (not before) and exp (expires) values are Unix timestamps in seconds, and the decoder prints each one as a UTC date, which makes it quick to see why an API keeps saying a token has expired.

The signature is not checked, because that needs the secret or public key. Anyone can read a JWT payload, so never put passwords or private data in one. Since tokens grant access to accounts, this decoder runs entirely in your browser and never sends the token to a server.`,
    faq: [
      { q: 'Is it safe to paste my JWT here?', a: 'Yes. Decoding happens in your browser and the token is never sent anywhere. Still, treat live tokens like passwords.' },
      { q: 'Does this verify the signature?', a: 'No. Verifying needs the signing secret or public key. This tool only reads the header and payload.' },
      { q: 'Why is my token expired?', a: 'Compare the Expires (UTC) line with the current time. Also check that your server clock is correct.' },
    ],
  }),
  dev({
    slug: 'timestamp-to-date',
    title: 'Unix Timestamp to Date Converter',
    params: { op: 'timestamp-to-date', placeholder: '1700000000' },
    summary: 'Convert a Unix timestamp in seconds or milliseconds to a readable UTC and local date.',
    keywords: ['unix', 'timestamp', 'epoch', 'date', 'time', 'convert'],
    accepts: TEXT_FILES,
    body: `Unix timestamps count the time since 1 January 1970 at midnight UTC. They are how databases, logs, APIs and JWTs store dates, but a number like 1700000000 means nothing at a glance. Paste it here to see the exact date and time.

The converter shows the result twice: in UTC as an ISO 8601 string, and in your device's local time zone. It detects the unit automatically. Ten-digit values are treated as seconds, which is what Unix tools and most backends use, and thirteen-digit values as milliseconds, which is what JavaScript's Date.now() returns.

Negative numbers work too and give dates before 1970. Use it to read log lines, check when a record was created, or debug why a scheduled job ran at the wrong hour. The conversion runs entirely in your browser.`,
    faq: [
      { q: 'Is the timestamp in seconds or milliseconds?', a: 'The tool decides for you: values of 1,000,000,000,000 or more are read as milliseconds, smaller ones as seconds.' },
      { q: 'What is the Unix epoch?', a: 'It is 1 January 1970, 00:00:00 UTC, the starting point that Unix timestamps count from.' },
    ],
  }),
  dev({
    slug: 'date-to-timestamp',
    title: 'Date to Unix Timestamp Converter',
    params: { op: 'date-to-timestamp', placeholder: '2026-12-10T09:30:00Z' },
    summary: 'Convert a date and time into a Unix timestamp in seconds and milliseconds.',
    keywords: ['unix', 'timestamp', 'epoch', 'date', 'convert', 'iso 8601'],
    accepts: TEXT_FILES,
    body: `When you write a database query, set a token expiry or schedule a job, you often need a date as a Unix timestamp. Type the date here and the tool gives you both the seconds value used by most backends and the milliseconds value used by JavaScript.

The most reliable input is an ISO 8601 string such as 2026-12-10T09:30:00Z, where the Z means UTC. You can also add an offset like +05:30 for a specific time zone. If you leave out the time zone, the browser assumes your local time, which is easy to get wrong when servers run in UTC.

Many other formats work as well, for example "Dec 10 2026 09:30". If the date cannot be read, you get a clear message with an example of a format that works. Everything happens in your browser.`,
    faq: [
      { q: 'Which date format should I use?', a: 'ISO 8601, like 2026-12-10T09:30:00Z. It is unambiguous and includes the time zone.' },
      { q: 'Why is my timestamp a few hours off?', a: 'The date was probably read in your local time zone. Add Z for UTC or an offset like +02:00.' },
    ],
  }),
  dev({
    slug: 'uuid-v4-generator',
    title: 'UUID v4 Generator',
    engine: 'generator',
    params: { kind: 'uuid-v4' },
    summary: 'Generate random UUID v4 identifiers in bulk, up to 1,000 at a time.',
    keywords: ['uuid', 'guid', 'v4', 'random id', 'unique id'],
    body: `A UUID (universally unique identifier, also called a GUID) is a 128-bit ID written as 36 characters, like 3f2b8c1e-9a4d-4e7f-b2c1-0d5e6f7a8b9c. Version 4 UUIDs are made almost entirely of random bits, so you can create them anywhere, without a central server, and still be confident that no two will ever clash.

This generator uses your browser's cryptographically secure random number generator, the same source used for encryption keys. Choose how many you need, up to 1,000, and click Generate. Each UUID appears on its own line, ready to copy into a seed file, test fixture or database.

UUID v4 is the most common choice for primary keys, request IDs and file names. If you want IDs that sort by creation time, which keeps database indexes faster, use the UUID v7 generator instead.`,
    faq: [
      { q: 'Can two UUID v4 values ever be the same?', a: 'In theory, yes, but the chance is so small that it can be ignored. You would need to generate billions per second for many years.' },
      { q: 'Is a GUID the same as a UUID?', a: 'Yes. GUID is the name Microsoft uses for the same 128-bit format.' },
    ],
  }),
  dev({
    slug: 'uuid-v7-generator',
    title: 'UUID v7 Generator',
    engine: 'generator',
    params: { kind: 'uuid-v7' },
    summary: 'Generate time-ordered UUID v7 identifiers that sort by creation time.',
    keywords: ['uuid', 'v7', 'time ordered', 'sortable id', 'database key'],
    body: `UUID version 7 is a newer UUID format, standardised in RFC 9562 in 2024. Its first 48 bits hold the current time in milliseconds and the rest are random. The result looks like any other UUID, but values created later always sort after earlier ones.

That ordering matters for databases. Random v4 UUIDs land all over a B-tree index, which slows inserts and wastes space. UUID v7 values are added at the end of the index, like an auto-increment number, while staying unique across servers. That is why many teams now choose v7 for primary keys in PostgreSQL, MySQL and similar systems.

This generator uses your browser's secure random number generator for the random part. Make up to 1,000 at a time. Note that v7 IDs reveal roughly when each record was created, so avoid them where that would leak information.`,
    faq: [
      { q: 'What is the difference between UUID v4 and v7?', a: 'v4 is fully random. v7 starts with a timestamp, so IDs sort by creation time, which is better for database indexes.' },
      { q: 'Can I read the time from a UUID v7?', a: 'Yes. The first 12 hex digits are the Unix time in milliseconds.' },
    ],
  }),
  dev({
    slug: 'password-generator',
    title: 'Password Generator',
    engine: 'generator',
    params: { kind: 'password', opts: { length: 20 } },
    summary: 'Create strong random passwords with your choice of length, letters, digits and symbols.',
    keywords: ['password', 'generator', 'random', 'strong password', 'secure'],
    body: `A strong password is long and random. This generator builds passwords from your browser's cryptographically secure random number generator, the same source used to make encryption keys, so the results cannot be predicted.

Choose a length and the character sets to include: lowercase, uppercase, digits and symbols. Each character is picked with equal probability, using a method that avoids the small bias simple generators have. A 20-character password using all four sets has more than 128 bits of randomness, far beyond what anyone can guess.

Some sites reject certain symbols. If yours does, untick symbols and add a few characters of length instead. The best place to keep generated passwords is a password manager, so you never need to remember or reuse them. Passwords are created on your device and are never sent anywhere or stored by this site.`,
    faq: [
      { q: 'How long should a password be?', a: 'At least 16 characters for important accounts. Length adds more strength than extra symbols do.' },
      { q: 'Are the passwords stored anywhere?', a: 'No. They are generated in your browser and disappear when you close the page.' },
    ],
  }),
  dev({
    slug: 'lorem-ipsum-generator',
    title: 'Lorem Ipsum Generator',
    engine: 'generator',
    params: { kind: 'lorem', opts: { paragraphs: 3 } },
    summary: 'Generate lorem ipsum placeholder paragraphs for mockups and layouts.',
    keywords: ['lorem ipsum', 'placeholder text', 'dummy text', 'filler'],
    body: `Lorem ipsum is scrambled Latin that designers and developers use as placeholder text. It fills a layout with text that looks like real writing, with natural word lengths and sentence shapes, so people focus on the design instead of reading the words.

Choose how many paragraphs you need and click Generate. Each paragraph has four to six sentences of random length, built from the classic lorem ipsum vocabulary, so the text does not repeat the same block over and over. Copy the result into a mockup, wireframe, CMS template or test page.

The text comes from a passage by Cicero written in 45 BC, cut up and changed by typesetters centuries ago. Replace it with real content before launch: placeholder text left on a live page looks unfinished and can hurt search rankings. Generation happens in your browser.`,
    faq: [
      { q: 'What does lorem ipsum mean?', a: 'It is altered Latin from Cicero\'s "De finibus bonorum et malorum". It has no real meaning in its scrambled form.' },
      { q: 'Why use lorem ipsum instead of real text?', a: 'It lets people judge a layout without being distracted by reading the content.' },
    ],
  }),
  dev({
    slug: 'regex-tester',
    title: 'Regex Tester',
    engine: 'regex',
    params: {},
    summary: 'Test JavaScript regular expressions live and see every match and capture group.',
    keywords: ['regex', 'regular expression', 'regexp', 'pattern', 'match', 'test'],
    body: `Regular expressions are powerful but easy to get wrong. This tester shows every match as you type, so you can build a pattern step by step and see exactly what it catches.

Enter a pattern, flags and some test text. The list below updates instantly with each match, its position in the text and the values of any capture groups. If the pattern is invalid, such as an unclosed bracket, you see the error message instead.

The tester uses your browser's JavaScript regex engine, so results match what your JavaScript or TypeScript code will do. Supported flags are i for case-insensitive, m for multi-line anchors, s so the dot matches line breaks, u and v for Unicode, d for match indices and y for sticky matching. The g flag is always on so you see all matches. Everything runs locally.`,
    faq: [
      { q: 'Which regex flavour does this use?', a: 'JavaScript (ECMAScript). Most syntax is shared with other languages, but features like lookbehind and named groups follow JavaScript rules.' },
      { q: 'How do I make a pattern case-insensitive?', a: 'Add i to the flags box.' },
    ],
  }),
  dev({
    slug: 'text-diff',
    title: 'Text Diff Checker',
    engine: 'diff',
    params: {},
    summary: 'Compare two texts and see added and removed lines highlighted.',
    keywords: ['diff', 'compare', 'difference', 'text compare', 'changes'],
    body: `When two versions of a document, config file or block of code look almost the same, finding what changed by eye is slow and unreliable. Paste the original on the left and the changed version on the right, and the diff checker highlights every line that was added or removed.

Removed lines are shown in red with a minus sign, added lines in green with a plus sign, and unchanged lines in between give you context. The comparison uses a longest-common-subsequence algorithm, the same idea behind Git's diff, so moved and edited lines are matched sensibly.

The checker compares whole lines, which works best for code, config files, lists and contracts. Each side can have up to 5,000 lines. Because everything runs in your browser, it is safe for private documents, contracts and source code that should not be uploaded.`,
    faq: [
      { q: 'Does it compare words or lines?', a: 'Whole lines. A line that changed by one word shows as one removed line and one added line.' },
      { q: 'Is there a size limit?', a: 'Up to 5,000 lines on each side, to keep it fast in the browser.' },
    ],
  }),
];
