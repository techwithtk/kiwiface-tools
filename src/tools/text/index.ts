import type { FaqItem, ToolDef } from '../types';
import { FONT_STYLES } from '../../engines/text-transform/ops/text';
import { extraTextTools } from './extra';

const PRIV = 'Everything runs in your browser as you type or paste. Your text is never uploaded, so it is safe for private notes, code and client documents. You can also open a .txt file or download the result.';

interface T { slug: string; title: string; op: string; opts?: Record<string, unknown>; placeholder: string; summary: string; keywords: string[]; body: string; faq: FaqItem[] }
const t = ({ op, opts, placeholder, body, ...d }: T): ToolDef => ({
  ...d, category: 'text', engine: 'text-transform', accepts: ['.txt', 'text/plain'],
  params: { op, opts, placeholder }, body: `${body}\n\n${PRIV}`,
});

const LINES = 'Lines are split at every line break, so a list pasted from a spreadsheet column, a document or a terminal works as it is. Blank lines count as lines unless you remove them first with Remove Empty Lines.';
const CODES = 'Text is first turned into UTF-8 bytes, the encoding used by the web, so accented letters, other alphabets and emoji are handled correctly. Converting back reverses the process exactly.';
const CLEAN = 'This is useful when copying from PDFs, web pages, emails and word processors, which often bring along invisible formatting that breaks spreadsheets, code and forms.';

const SORT: [string, string, string, string, string][] = [
  ['sort-lines-alphabetically', 'Sort Lines Alphabetically', 'az', 'Sort lines from A to Z with natural number order, so item2 comes before item10.', 'Sorting is case-insensitive and uses natural order: numbers inside lines are compared by value, so "file2" sorts before "file10", as a person would expect. Accented letters sort next to their plain versions.'],
  ['sort-lines-z-to-a', 'Sort Lines Z to A', 'za', 'Sort lines in reverse alphabetical order, from Z to A, with natural number handling.', 'Reverse alphabetical order is handy for listing the newest dated file names first, or flipping a ranking. It uses the same natural, case-insensitive comparison as the A to Z sorter.'],
  ['sort-numbers', 'Sort Numbers', 'num', 'Sort a list of numbers, or lines containing numbers, from smallest to largest.', 'Each line is ordered by the first number it contains, so you can sort plain numbers or lines like "Alice 82" by score. Decimals and negatives are understood, and thousands separators are ignored. Lines without a number go to the end.'],
  ['sort-lines-by-length', 'Sort Lines by Length', 'length', 'Order lines from shortest to longest. Ties are sorted alphabetically.', 'Sorting by length is useful for tidying CSS selectors and import lists, finding unusually long entries in a data column, or building word lists for games and puzzles. Lines of equal length are sorted alphabetically so the result is stable.'],
  ['reverse-line-order', 'Reverse Line Order', 'reverse', 'Flip the order of lines so the last line comes first. Text within lines is unchanged.', 'Reversing line order turns a log with the newest entry at the bottom into one with the newest at the top, or reverses a numbered list or chat export. The text inside each line stays exactly as it was.'],
  ['shuffle-lines', 'Shuffle Lines (Randomize List)', 'shuffle', 'Randomly shuffle the lines of a list: names for a draw, quiz questions or playlist order.', 'The shuffle uses the Fisher–Yates algorithm with your browser\'s cryptographic random number generator, so every order is equally likely. Use it to randomize a raffle, presentation order, team picks or flashcards. Each change of the input reshuffles.'],
];

const FONT_TEXT: Record<string, [string, string, string[]]> = {
  bold: ['bold-text-generator', 'Bold Text Generator', ['bold', 'bold font', 'bold letters']],
  italic: ['italic-text-generator', 'Italic Text Generator', ['italic', 'slanted text', 'italic font']],
  'bold-italic': ['bold-italic-text-generator', 'Bold Italic Text Generator', ['bold italic', 'strong emphasis']],
  script: ['cursive-text-generator', 'Cursive Text Generator', ['cursive', 'script', 'handwriting font', 'calligraphy']],
  'bold-script': ['bold-cursive-text-generator', 'Bold Cursive Text Generator', ['bold cursive', 'bold script', 'fancy cursive']],
  fraktur: ['gothic-text-generator', 'Gothic Text Generator (Fraktur)', ['gothic', 'fraktur', 'old english', 'blackletter']],
  'double-struck': ['double-struck-text-generator', 'Double-Struck Text Generator', ['double struck', 'outline letters', 'blackboard bold']],
  'sans-bold': ['sans-serif-bold-text-generator', 'Sans-Serif Bold Text Generator', ['sans serif bold', 'clean bold', 'modern bold']],
  monospace: ['monospace-text-generator', 'Monospace Text Generator', ['monospace', 'typewriter', 'code font']],
  'small-caps': ['small-caps-text-generator', 'Small Caps Text Generator', ['small caps', 'tiny capitals', 'smallcaps']],
  circled: ['bubble-text-generator', 'Bubble Text Generator', ['bubble letters', 'circled letters', 'circle text']],
  squared: ['square-text-generator', 'Square Text Generator', ['square letters', 'boxed letters', 'squared text']],
  fullwidth: ['wide-text-generator', 'Wide Text Generator (Vaporwave)', ['wide text', 'fullwidth', 'vaporwave', 'aesthetic text']],
  strikethrough: ['strikethrough-text-generator', 'Strikethrough Text Generator', ['strikethrough', 'crossed out', 'line through']],
  underline: ['underline-text-generator', 'Underline Text Generator', ['underline', 'underlined text']],
};
const FONT_FAMILY = 'These characters are real Unicode symbols, not an image or a font, so you can paste them into Instagram and TikTok bios, X posts, Discord, YouTube comments and usernames where formatting is otherwise impossible. A few caveats: screen readers may read them letter by letter or skip them, search engines may not match them to normal words, and a few older devices show empty boxes. Use them for decoration, not for important information.';

const fontTools = FONT_STYLES.filter(([st]) => FONT_TEXT[st]).map(([st, label]) => {
  const [slug, title, kw] = FONT_TEXT[st];
  const combining = st === 'strikethrough' || st === 'underline';
  return t({
    slug, title, op: 'font', opts: { style: st }, placeholder: 'Make your bio stand out',
    summary: `Convert text to ${label.toLowerCase()} letters you can copy and paste into Instagram, X, TikTok and Discord.`,
    keywords: [...kw, 'font generator', 'copy and paste', 'fancy text', 'instagram font', 'unicode'],
    body: `Type or paste your text and it appears instantly in ${label.toLowerCase()} style, ready to copy. ${combining
      ? `Each character gets a combining ${st === 'strikethrough' ? 'long stroke overlay (U+0336)' : 'low line (U+0332)'} attached, which draws the line through or under it wherever the text is pasted.`
      : `Letters${st === 'small-caps' ? '' : ' and, where Unicode has them, digits'} are swapped for look-alike Unicode characters, while spaces, punctuation and emoji stay as they are.`}

${FONT_FAMILY}`,
    faq: [
      { q: `Can I use ${label.toLowerCase()} text on Instagram?`, a: 'Yes. Copy the result and paste it into your bio, captions or comments. It is plain Unicode text, so it pastes like any other text.' },
      { q: 'Why do some characters stay normal?', a: `Unicode does not include ${label.toLowerCase()} versions of every character, so those that have none are left unchanged.` },
    ],
  });
});

export const textTools: ToolDef[] = [
  t({
    slug: 'word-counter', title: 'Word Counter', op: 'word-count', placeholder: 'Paste or type your text here to count the words.',
    summary: 'Count words, characters, sentences and paragraphs, and see reading and speaking time. Free and private.',
    keywords: ['word count', 'word counter', 'count words', 'essay length', 'reading time', 'character count'],
    body: `Essays, articles, cover letters and social posts often have word limits. Paste your text to see the word count along with characters (with and without spaces), sentences, paragraphs and lines.

Reading time assumes about 238 words per minute, the average adult silent reading speed found in research. Speaking time uses 140 words per minute, a comfortable pace for presentations and video scripts.

Words are sequences of letters or digits, so "don't" and "e-mail" count as you would expect, and numbers count as words. Hyphenated words count as two, matching Microsoft Word.`,
    faq: [
      { q: 'How are words counted?', a: 'Any run of letters or digits is a word, including contractions like "don\'t". Punctuation and spaces are not counted.' },
      { q: 'How is reading time calculated?', a: 'Word count divided by 238 words per minute, the average adult reading speed.' },
    ],
  }),
  t({
    slug: 'character-counter', title: 'Character Counter', op: 'char-count', placeholder: 'Check the length of a tweet, meta description or SMS.',
    summary: 'Count characters with and without spaces, letters, digits and bytes. Check limits for posts, SMS and SEO.',
    keywords: ['character count', 'character counter', 'letter count', 'tweet length', 'meta description length', 'sms length'],
    body: `Many places limit text by characters, not words: X posts (280), meta descriptions (about 160), page titles (about 60) and SMS messages (160). Paste your text to see how many characters it uses and how many remain for each limit.

The counter also breaks the text down into letters, digits, spaces, punctuation and symbols, and shows the size in UTF-8 bytes, which matters for databases and APIs with byte limits. Emoji and accented letters count as one character each, as people see them, even though they take several bytes.

Some platforms count differently, for example X counts links as 23 characters, so treat platform figures as a close guide.`,
    faq: [
      { q: 'Do spaces count as characters?', a: 'Yes, in most limits. Both counts are shown: with and without spaces.' },
      { q: 'How does it count emoji?', a: 'As one character each, the way people see them. The byte count shows their larger storage size.' },
    ],
  }),
  t({
    slug: 'word-frequency-counter', title: 'Word Frequency Counter', op: 'word-frequency', placeholder: 'the cat sat on the mat and the dog sat too',
    summary: 'Find the most used words in any text, with counts and percentages. Great for SEO and writing.',
    keywords: ['word frequency', 'keyword density', 'most common words', 'word count by word', 'repetition'],
    body: `Overused words weaken writing, and keyword density matters for SEO. This tool lists every word in your text by how often it appears, with its count and its share of all words.

Words are compared without regard to capitals, so "The" and "the" count together. The top 200 words are shown, separated by tabs, so you can paste the list into a spreadsheet for sorting or charts.

Common words such as "the", "and" and "of" naturally top most lists. Look a little further down to spot the repetition that matters, such as a favourite adjective or a keyword used too often.`,
    faq: [
      { q: 'Is this a keyword density checker?', a: 'Yes. The percentage column is each word\'s share of all words, which is keyword density.' },
      { q: 'Are capital letters counted separately?', a: 'No. Words are lower-cased before counting.' },
    ],
  }),
  t({
    slug: 'remove-duplicate-lines', title: 'Remove Duplicate Lines', op: 'dedupe-lines', placeholder: 'apple\nbanana\napple\ncherry\nbanana',
    summary: 'Delete repeated lines from a list and keep the first of each, in the original order.',
    keywords: ['remove duplicates', 'dedupe', 'unique lines', 'duplicate lines', 'deduplicate list'],
    body: `Merged mailing lists, exported logs and copied columns often contain the same line several times. Paste your list and every repeat is removed, keeping only the first occurrence of each line in the order they appeared.

Lines must match exactly to count as duplicates, including capitals and spaces. If your data has inconsistent spacing, run Trim Whitespace first.

${LINES}`,
    faq: [
      { q: 'Does it keep the original order?', a: 'Yes. The first occurrence of each line stays where it was and later repeats are removed.' },
      { q: 'Is "Apple" a duplicate of "apple"?', a: 'No. Matching is exact. Convert to lowercase first if you want those treated as the same.' },
    ],
  }),
  ...SORT.map(([slug, title, order, summary, extra]) => t({
    slug, title, op: 'sort-lines', opts: { order }, placeholder: 'banana\nitem10\napple 3\ncherry\nitem2',
    summary, keywords: ['sort', 'order', 'lines', 'list', title.toLowerCase()],
    body: `Paste a list with one item per line and it is reordered instantly. ${extra}

${LINES}`,
    faq: [
      { q: 'Does it change the text of each line?', a: 'No. Only the order of the lines changes.' },
      { q: 'Can I sort a column from Excel?', a: 'Yes. Copy the column, paste it here, and copy the sorted result back.' },
    ],
  })),
  t({
    slug: 'remove-empty-lines', title: 'Remove Empty Lines', op: 'remove-empty-lines', placeholder: 'first\n\n\nsecond\n   \nthird',
    summary: 'Delete blank lines, including lines with only spaces, from any text or list.',
    keywords: ['remove blank lines', 'empty lines', 'delete blank lines', 'clean text'],
    body: `Text copied from PDFs, emails and web pages is often full of blank lines. This tool removes every empty line, including lines that contain only spaces or tabs, and keeps all the others in order.

The result is a compact list that is ready for a spreadsheet, a script or a form. ${CLEAN}`,
    faq: [
      { q: 'Are lines with only spaces removed?', a: 'Yes. Any line with nothing but whitespace counts as empty.' },
      { q: 'Does it change the other lines?', a: 'No. Lines with content stay exactly as they were.' },
    ],
  }),
  t({
    slug: 'trim-whitespace', title: 'Trim Whitespace', op: 'trim-lines', placeholder: '   leading spaces\ntrailing spaces    \n\t tabs too ',
    summary: 'Remove leading and trailing spaces and tabs from every line of text.',
    keywords: ['trim', 'whitespace', 'leading spaces', 'trailing spaces', 'strip spaces'],
    body: `Invisible spaces at the start or end of a line cause failed lookups, duplicate entries and broken imports. This tool trims spaces and tabs from both ends of every line while keeping the text between them untouched.

${CLEAN} After trimming, Remove Duplicate Lines finds duplicates that differed only by spacing.`,
    faq: [
      { q: 'Does it remove spaces between words?', a: 'No. Only spaces at the start and end of each line. Use Remove Extra Spaces to collapse spaces between words.' },
      { q: 'Are line breaks kept?', a: 'Yes. Every line stays on its own line.' },
    ],
  }),
  t({
    slug: 'remove-extra-spaces', title: 'Remove Extra Spaces', op: 'collapse-spaces', placeholder: 'Too    many     spaces   between   words.',
    summary: 'Collapse double spaces and tabs into single spaces and trim each line. Clean up pasted text fast.',
    keywords: ['remove spaces', 'double spaces', 'extra spaces', 'collapse whitespace', 'clean text'],
    body: `Double spaces after full stops, tabs from copied tables and non-breaking spaces from web pages make text look messy and trip up searches. This tool replaces every run of spaces, tabs and non-breaking spaces with a single normal space, and trims the ends of each line.

Line breaks are kept, so paragraphs and lists keep their shape. ${CLEAN}`,
    faq: [
      { q: 'Does it remove line breaks?', a: 'No. Use Remove Line Breaks for that. This tool only fixes spaces within lines.' },
      { q: 'What about non-breaking spaces?', a: 'They are converted to normal spaces too.' },
    ],
  }),
  t({
    slug: 'remove-line-breaks', title: 'Remove Line Breaks', op: 'remove-line-breaks', placeholder: 'This text was copied\nfrom a PDF and every\nline is broken.',
    summary: 'Join broken lines into one paragraph. Fixes text copied from PDFs and emails with hard line breaks.',
    keywords: ['remove line breaks', 'join lines', 'pdf line breaks', 'unwrap text', 'single line'],
    body: `Copying from a PDF or a plain-text email often gives a line break at the end of every line, so the text will not reflow in your document. This tool joins all lines into one continuous block, putting a single space where each break was.

Use it to turn a column of values into one line, prepare text for a form field that does not accept line breaks, or clean up quotes. To keep separate paragraphs, use Remove Line Breaks (Keep Paragraphs).`,
    faq: [
      { q: 'Why does text from a PDF have line breaks everywhere?', a: 'PDFs store text line by line, so copying keeps a break at the end of each printed line.' },
      { q: 'Are words joined together?', a: 'No. Each line break becomes a space, so words stay separate.' },
    ],
  }),
  t({
    slug: 'remove-line-breaks-keep-paragraphs', title: 'Remove Line Breaks (Keep Paragraphs)', op: 'remove-line-breaks', opts: { keepParagraphs: true },
    placeholder: 'First paragraph broken\nacross lines.\n\nSecond paragraph\nalso broken.',
    summary: 'Unwrap hard-wrapped text: join lines inside each paragraph but keep blank lines between paragraphs.',
    keywords: ['unwrap text', 'keep paragraphs', 'pdf text', 'join lines', 'reflow'],
    body: `This version of the line-break remover keeps your paragraphs. Lines within a paragraph are joined with spaces, while a blank line still separates one paragraph from the next.

It is the right choice for articles, book excerpts and emails copied from PDFs or plain-text sources, where you want the text to reflow naturally but still read as separate paragraphs. If the source has no blank lines between paragraphs, everything becomes one paragraph, so add blank lines where paragraphs should break.`,
    faq: [
      { q: 'How are paragraphs detected?', a: 'By blank lines. Text separated by an empty line is treated as a new paragraph.' },
      { q: 'What if my text has no blank lines?', a: 'Then it is joined into one paragraph. Use the plain Remove Line Breaks tool or add blank lines first.' },
    ],
  }),
  t({
    slug: 'add-line-numbers', title: 'Add Line Numbers', op: 'add-line-numbers', placeholder: 'first line\nsecond line\nthird line',
    summary: 'Number every line of text or code: 1., 2., 3., aligned neatly. Handy for reviews and instructions.',
    keywords: ['line numbers', 'number lines', 'numbered list', 'add numbers'],
    body: `Line numbers make it easy to refer to a specific line in code reviews, legal drafts, poems, scripts and step-by-step instructions. Paste your text and every line gets a number followed by a full stop.

Numbers are padded so the text lines up neatly, even past line 9 or 99. Blank lines are numbered too, so the numbers match what an editor would show.

${LINES}`,
    faq: [
      { q: 'Are blank lines numbered?', a: 'Yes, so numbering matches code editors. Remove empty lines first if you do not want that.' },
      { q: 'Can I start from a different number?', a: 'Not yet. Numbering always starts at 1.' },
    ],
  }),
  t({
    slug: 'reverse-text', title: 'Reverse Text', op: 'reverse-text', placeholder: 'Hello, world! 👋',
    summary: 'Write text backwards, character by character. Emoji and accented letters stay intact.',
    keywords: ['reverse text', 'backwards text', 'mirror text', 'flip text', 'reverse string'],
    body: `Reversing text writes it backwards from the last character to the first, so "hello" becomes "olleh". It is used for puzzles, palindrome checks, playful messages and programming exercises.

Unlike simple tools, this one reverses whole visible characters, so emoji with skin tones, flags and accented letters are not broken into pieces. Line breaks are reversed too, so the last line comes first. To reverse the order of words but keep each word readable, use Reverse Words.`,
    faq: [
      { q: 'Will emoji break when reversed?', a: 'No. Characters made of several code points, like 👋🏽, are kept together.' },
      { q: 'How do I check a palindrome?', a: 'Reverse it. If the result matches the original, ignoring spaces and case, it is a palindrome.' },
    ],
  }),
  t({
    slug: 'reverse-words', title: 'Reverse Words', op: 'reverse-words', placeholder: 'the quick brown fox',
    summary: 'Reverse the order of words in each line while keeping every word readable.',
    keywords: ['reverse words', 'word order', 'flip words', 'backwards sentence'],
    body: `This tool reverses the order of the words on each line, so "the quick brown fox" becomes "fox brown quick the". Each word keeps its own spelling, and the spacing between words is preserved.

Every line is reversed separately, so lists and verses keep their line structure. It is handy for language exercises, puzzles, testing text-processing code and turning "Last, First" style data around. To write each letter backwards, use Reverse Text.`,
    faq: [
      { q: 'What is the difference between Reverse Words and Reverse Text?', a: 'Reverse Words changes the order of words. Reverse Text reverses every character.' },
      { q: 'Is punctuation moved?', a: 'Punctuation stays attached to the word it touches.' },
    ],
  }),
  t({
    slug: 'upside-down-text', title: 'Upside Down Text Generator', op: 'upside-down', placeholder: 'Turn me upside down!',
    summary: 'Flip text upside down (ʇxǝʇ uʍop ǝpısdn) to copy and paste into posts, bios and messages.',
    keywords: ['upside down text', 'flip text', 'rotate text', 'australian text', 'ʇxǝʇ'],
    body: `Upside-down text uses Unicode letters that look like rotated versions of the alphabet, written in reverse order so the whole message reads correctly when you turn your screen around.

Most lowercase and uppercase letters, digits and common punctuation have a flipped look-alike. The few that do not stay as they are. The result is plain text, so it pastes anywhere: social posts, usernames, chat and comments.

Screen readers will not read it as normal words, so keep it for fun messages rather than anything important.`,
    faq: [
      { q: 'How does upside-down text work?', a: 'Each letter is swapped for a Unicode character that looks like it rotated 180°, and the order is reversed.' },
      { q: 'Can I flip it back?', a: 'Paste the flipped text in again. Flipping twice gives back most of the original.' },
    ],
  }),
  t({
    slug: 'text-to-binary', title: 'Text to Binary Converter', op: 'text-to-binary', placeholder: 'Hi',
    summary: 'Convert text to binary code (8-bit bytes in UTF-8), e.g. Hi → 01001000 01101001.',
    keywords: ['text to binary', 'binary code', 'binary translator', 'ascii to binary', 'string to binary'],
    body: `Computers store text as numbers, and binary shows those numbers as ones and zeros. This converter turns each byte of your text into a group of eight bits, separated by spaces: "Hi" becomes 01001000 01101001.

${CODES} English letters take one byte each, while é takes two and most emoji take four. Use Binary to Text to convert back.`,
    faq: [
      { q: 'What is "A" in binary?', a: '01000001, which is 65 in decimal.' },
      { q: 'Why do some characters produce several bytes?', a: 'UTF-8 uses 2 to 4 bytes for characters outside basic English.' },
    ],
  }),
  t({
    slug: 'binary-to-text', title: 'Binary to Text Converter', op: 'binary-to-text', placeholder: '01001000 01101001',
    summary: 'Decode binary code (groups of 8 bits) back into readable text. Supports UTF-8 and emoji.',
    keywords: ['binary to text', 'binary decoder', 'binary translator', 'decode binary', 'binary to ascii'],
    body: `Paste binary made of ones and zeros and get the text back. Bits are read in groups of eight, one byte at a time. Spaces, commas and line breaks between groups are ignored, so formatted and unformatted binary both work.

${CODES} If the number of bits is not a multiple of eight, the tool tells you, since the message is then incomplete or mistyped.`,
    faq: [
      { q: 'What does 01001000 01101001 mean?', a: '"Hi". The two bytes are 72 (H) and 105 (i).' },
      { q: 'Do I need spaces between bytes?', a: 'No. The bits are read in groups of eight either way.' },
    ],
  }),
  t({
    slug: 'text-to-hex', title: 'Text to Hex Converter', op: 'text-to-hex', placeholder: 'Hello',
    summary: 'Convert text to hexadecimal bytes (UTF-8), e.g. Hello → 48 65 6c 6c 6f.',
    keywords: ['text to hex', 'string to hex', 'hex encoder', 'ascii to hex', 'hexadecimal'],
    body: `Hexadecimal is a compact way to write bytes, two digits per byte from 00 to ff. Developers use it to inspect files, debug encodings, write escape sequences and compare data. Paste text to see each byte in hex, separated by spaces.

${CODES} The hex for an emoji like 😀 is f0 9f 98 80, four bytes. Use Hex to Text to decode.`,
    faq: [
      { q: 'What is "A" in hex?', a: '41, which is 65 in decimal.' },
      { q: 'Is this the same as URL encoding?', a: 'Similar bytes, different format. URL encoding writes them as %48%65.' },
    ],
  }),
  t({
    slug: 'hex-to-text', title: 'Hex to Text Converter', op: 'hex-to-text', placeholder: '48 65 6c 6c 6f',
    summary: 'Decode hexadecimal bytes back to readable text. Accepts spaces, 0x prefixes and any case.',
    keywords: ['hex to text', 'hex decoder', 'hex to string', 'hex to ascii', 'decode hex'],
    body: `Paste hex bytes and get the text back. The decoder is forgiving: it accepts bytes separated by spaces, commas or nothing, upper or lower case, and 0x prefixes as in 0x48 0x65.

${CODES} Each byte needs two hex digits, so an odd number of digits is reported as an error rather than silently guessed.`,
    faq: [
      { q: 'What does 48 65 6c 6c 6f decode to?', a: '"Hello".' },
      { q: 'Can I paste hex with 0x prefixes?', a: 'Yes. Prefixes and separators are ignored.' },
    ],
  }),
  t({
    slug: 'text-to-ascii-codes', title: 'Text to ASCII Codes', op: 'text-to-ascii', placeholder: 'Hi!',
    summary: 'Convert each character to its decimal ASCII / Unicode code, e.g. Hi! → 72 105 33.',
    keywords: ['ascii code', 'character code', 'unicode code point', 'char to int', 'text to decimal'],
    body: `Every character has a number. Plain English letters, digits and punctuation use the ASCII codes from 0 to 127: A is 65, a is 97 and a space is 32. This tool lists the code of each character, separated by spaces.

Characters outside ASCII are shown as their Unicode code point, so é is 233 and 😀 is 128512. These numbers are what programming functions like charCodeAt, ord() and Chr work with. Use ASCII Codes to Text to go back.`,
    faq: [
      { q: 'What is the ASCII code for A?', a: '65. Lowercase a is 97.' },
      { q: 'Does it work for emoji?', a: 'Yes. Emoji get their Unicode code point, such as 128512 for 😀.' },
    ],
  }),
  t({
    slug: 'ascii-codes-to-text', title: 'ASCII Codes to Text', op: 'ascii-to-text', placeholder: '72 101 108 108 111',
    summary: 'Turn decimal ASCII or Unicode codes back into text, e.g. 72 105 → Hi.',
    keywords: ['ascii to text', 'decimal to text', 'character codes', 'code point to char'],
    body: `Paste decimal character codes separated by spaces, commas or new lines and they are turned back into text. 72 101 108 108 111 becomes "Hello".

Codes above 127 are read as Unicode code points, so accented letters, other alphabets and emoji work too. Anything that is not a whole number in the valid Unicode range is reported, so a typo does not silently produce the wrong character. This is handy for puzzles, CTF challenges and debugging data that arrived as numbers.`,
    faq: [
      { q: 'What separators can I use?', a: 'Spaces, commas, semicolons or new lines.' },
      { q: 'Can I decode hex codes?', a: 'Use Hex to Text for hexadecimal. This tool reads decimal numbers.' },
    ],
  }),
  t({
    slug: 'morse-code-translator', title: 'Morse Code Translator', op: 'morse-encode', placeholder: 'SOS help',
    summary: 'Translate text to Morse code with dots and dashes. Letters, numbers and punctuation supported.',
    keywords: ['morse code', 'text to morse', 'morse translator', 'dots and dashes', 'sos'],
    body: `Morse code spells each letter with short and long signals, dots and dashes, and is still used by radio amateurs, pilots and in emergencies. Type text and see it in International Morse code: SOS becomes ... --- ...

Letters are separated by a space and words by a slash, the usual written convention. Letters A to Z, digits and common punctuation are supported, while characters with no Morse equivalent are skipped. Capitals do not matter because Morse has no case. To read Morse, use the Morse Code Decoder.`,
    faq: [
      { q: 'What is SOS in Morse code?', a: '... --- ... (three dots, three dashes, three dots).' },
      { q: 'How are words separated?', a: 'With a slash (/), the standard way to write a word gap.' },
    ],
  }),
  t({
    slug: 'morse-code-decoder', title: 'Morse Code Decoder', op: 'morse-decode', placeholder: '.... . .-.. .-.. --- / .-- --- .-. .-.. -..',
    summary: 'Decode Morse code (dots and dashes) back into text. Use spaces between letters and / between words.',
    keywords: ['morse decoder', 'morse to text', 'decode morse', 'read morse code'],
    body: `Paste Morse code and read the message. Separate letters with spaces and words with a slash or three or more spaces. Dots can be written as . or ·, and dashes as -, – or _, so code copied from different sources works.

Any group that is not valid Morse shows as �, which makes typos easy to spot. The result is in capital letters because Morse has no lowercase. To write Morse code, use the Morse Code Translator.`,
    faq: [
      { q: 'How should words be separated?', a: 'With / or three or more spaces. Letters within a word are separated by single spaces.' },
      { q: 'What does � mean in the result?', a: 'That group of dots and dashes is not a valid Morse character. Check it for typos.' },
    ],
  }),
  t({
    slug: 'rot13', title: 'ROT13 Encoder / Decoder', op: 'rot13', placeholder: 'Why did the chicken cross the road?',
    summary: 'Apply ROT13 to hide spoilers and puzzle answers. Run it again to decode. Only letters change.',
    keywords: ['rot13', 'rotate 13', 'spoiler', 'cipher', 'decode rot13'],
    body: `ROT13 replaces each letter with the letter 13 places further along the alphabet: A becomes N and N becomes A. Because the alphabet has 26 letters, applying ROT13 twice gives the original text back, so the same tool both encodes and decodes.

It has long been used on forums to hide spoilers, puzzle answers and punchlines so readers only see them on purpose. It is not encryption and offers no security, since anyone can reverse it instantly. Numbers, punctuation and accented letters are left unchanged.`,
    faq: [
      { q: 'How do I decode ROT13?', a: 'Paste the encoded text here. ROT13 is its own inverse.' },
      { q: 'Is ROT13 secure?', a: 'No. It only hides text from casual reading.' },
    ],
  }),
  t({
    slug: 'caesar-cipher-encoder', title: 'Caesar Cipher Encoder (Shift 3)', op: 'caesar', opts: { shift: 3 }, placeholder: 'Veni, vidi, vici',
    summary: 'Encrypt text with the classic Caesar cipher, shifting every letter 3 places: A→D, B→E.',
    keywords: ['caesar cipher', 'shift cipher', 'encrypt', 'classical cipher', 'julius caesar'],
    body: `The Caesar cipher is one of the oldest known ciphers. Julius Caesar is said to have shifted each letter three places down the alphabet to protect military messages. A becomes D, B becomes E, and X wraps round to A.

This encoder applies that classic shift of 3. Capitals stay capitals, and numbers, spaces and punctuation are unchanged. It is a great introduction to cryptography for classes, escape rooms and puzzles, but it is trivial to break, since there are only 25 possible shifts. Use the Caesar Cipher Decoder to reverse it.`,
    faq: [
      { q: 'What shift does this use?', a: 'Three, the shift attributed to Julius Caesar. A becomes D.' },
      { q: 'Is the Caesar cipher secure?', a: 'No. With only 25 possible shifts, it can be broken by trying them all.' },
    ],
  }),
  t({
    slug: 'caesar-cipher-decoder', title: 'Caesar Cipher Decoder (Shift 3)', op: 'caesar', opts: { shift: -3 }, placeholder: 'Yhql, ylgl, ylfl',
    summary: 'Decrypt classic Caesar cipher text by shifting every letter back 3 places: D→A, E→B.',
    keywords: ['caesar decoder', 'decrypt caesar', 'shift cipher decoder', 'decode cipher'],
    body: `Paste text encrypted with the classic Caesar shift of three and read the original. Each letter moves three places back: D becomes A, E becomes B, and A wraps round to X.

Capital and lowercase letters keep their case, and everything that is not a letter is left alone. If the result still looks scrambled, the message may use a different shift, or ROT13, which is a Caesar cipher with a shift of 13 and has its own tool here.`,
    faq: [
      { q: 'What if my message used another shift?', a: 'This tool reverses a shift of 3. For a shift of 13, use the ROT13 tool.' },
      { q: 'Are numbers decoded?', a: 'No. The Caesar cipher only shifts letters.' },
    ],
  }),
  t({
    slug: 'nato-phonetic-alphabet', title: 'NATO Phonetic Alphabet Converter', op: 'nato', placeholder: 'KF 2026',
    summary: 'Spell text with the NATO phonetic alphabet: Alfa, Bravo, Charlie. Perfect for phone calls.',
    keywords: ['nato alphabet', 'phonetic alphabet', 'alfa bravo charlie', 'spelling alphabet', 'radio alphabet'],
    body: `Spelling a name, booking reference or serial number over the phone is error-prone: B, D, P and V sound alike. The NATO phonetic alphabet gives every letter a distinct code word, from Alfa and Bravo to Yankee and Zulu.

Type text and each letter becomes its code word and each digit its spoken number, with / marking spaces between words. Alfa and Juliett are spelled the official way so speakers of other languages pronounce them correctly. Punctuation is kept as it is.`,
    faq: [
      { q: 'Why is it spelled "Alfa", not "Alpha"?', a: 'The official spelling avoids "ph", which some languages do not pronounce as "f".' },
      { q: 'Is it the same as the police alphabet?', a: 'It is the international standard used by aviation, the military and most emergency services.' },
    ],
  }),
  t({
    slug: 'remove-punctuation', title: 'Remove Punctuation', op: 'remove-punctuation', placeholder: 'Hello, world! (It\'s a "test"...)',
    summary: 'Strip all punctuation marks from text, keeping letters, numbers, spaces and line breaks.',
    keywords: ['remove punctuation', 'strip punctuation', 'clean text', 'text cleanup'],
    body: `Removing punctuation is a common first step before counting words, comparing text, building word clouds or preparing data for analysis. Paste your text and every punctuation mark is removed: full stops, commas, quotes, brackets, dashes, apostrophes and more.

Punctuation from all scripts is recognised, including curly quotes, ellipses and Chinese or Arabic marks. Symbols such as $, + and emoji are not punctuation and stay in place. Note that apostrophes are removed too, so "it's" becomes "its".`,
    faq: [
      { q: 'Are apostrophes removed?', a: 'Yes, so "don\'t" becomes "dont".' },
      { q: 'Are currency symbols removed?', a: 'No. Symbols like $ and € are not punctuation.' },
    ],
  }),
  t({
    slug: 'remove-accents', title: 'Remove Accents (Diacritics)', op: 'remove-accents', placeholder: 'Crème brûlée à la française, São Paulo, Zürich',
    summary: 'Convert accented letters to plain ones: é→e, ü→u, ñ→n. Ideal for URLs, file names and data.',
    keywords: ['remove accents', 'diacritics', 'strip accents', 'normalize', 'ascii letters'],
    body: `Accented letters cause problems in old systems, file names, URLs, email addresses and data matching, where "José" and "Jose" should be the same. This tool removes accents and other diacritical marks while keeping the base letter.

It uses Unicode normalization, so é, è, ê and ë all become e, ñ becomes n and ç becomes c, across all Latin-based languages. Letters that are distinct characters rather than accented versions, such as ß, æ and ø, are left as they are.`,
    faq: [
      { q: 'What happens to ß or ø?', a: 'They stay unchanged, because they are separate letters rather than accented ones.' },
      { q: 'Does it work for Vietnamese?', a: 'Yes. Stacked marks are removed too.' },
    ],
  }),
  t({
    slug: 'strip-html-tags', title: 'Strip HTML Tags', op: 'strip-html', placeholder: '<h1>Title</h1><p>Some <b>bold</b> text &amp; a <a href="#">link</a>.</p>',
    summary: 'Remove HTML tags and get the plain text: scripts and styles dropped, common entities decoded.',
    keywords: ['strip html', 'remove html tags', 'html to text', 'plain text', 'clean html'],
    body: `Paste HTML from a web page, email template or CMS and get clean, readable text. All tags are removed, and the contents of script and style blocks are dropped completely, since they are code rather than text.

Paragraphs, headings, list items, table rows and <br> tags become line breaks, so the structure stays readable. Common entities such as &amp;, &lt;, &nbsp; and &quot; are decoded. For every other entity, use the HTML Entity Decoder after stripping.`,
    faq: [
      { q: 'Is the text inside <script> kept?', a: 'No. Script and style blocks are removed entirely.' },
      { q: 'Are links kept?', a: 'The link text is kept and the URL is removed with the tag.' },
    ],
  }),
  t({
    slug: 'extract-emails', title: 'Extract Email Addresses', op: 'extract-emails', placeholder: 'Contact sales@example.com or support@example.org. Also sales@example.com.',
    summary: 'Pull every email address out of any text, one per line, with duplicates removed.',
    keywords: ['extract emails', 'email extractor', 'find emails', 'email list', 'scrape emails'],
    body: `Need the email addresses buried in a long thread, a CSV export or a web page? Paste the text and every address is listed, one per line, with duplicates removed and in the order they first appear.

The pattern matches standard addresses, including those with dots, plus signs and subdomains, such as first.last+news@mail.example.co.uk. Only use extracted addresses in ways the owners have agreed to, since anti-spam laws such as GDPR and CAN-SPAM apply to mailing lists.`,
    faq: [
      { q: 'Are duplicates removed?', a: 'Yes. Each address appears once, in the order first found.' },
      { q: 'Can I extract from a file?', a: 'Open a .txt file, or paste the contents of a CSV or document.' },
    ],
  }),
  t({
    slug: 'extract-urls', title: 'Extract URLs', op: 'extract-urls', placeholder: 'Read https://kiwiface.com/about and http://example.org/page?id=1, then reply.',
    summary: 'Find every http and https link in text and list them one per line, de-duplicated.',
    keywords: ['extract urls', 'link extractor', 'find links', 'url list', 'get links from text'],
    body: `Pull every web link out of a document, chat log, email or page source. Each http or https URL is listed once, one per line, in the order it first appears.

Punctuation that follows a link in a sentence, such as a full stop or comma, is trimmed off, so "see https://example.com." gives a working link. Query strings and fragments are kept. Links written without http, such as www.example.com, are not detected, because they are hard to tell apart from ordinary text.`,
    faq: [
      { q: 'Are links without http:// found?', a: 'No. Only links starting with http:// or https:// are extracted.' },
      { q: 'Is trailing punctuation removed?', a: 'Yes. Full stops, commas and similar characters at the end are trimmed.' },
    ],
  }),
  t({
    slug: 'extract-numbers', title: 'Extract Numbers from Text', op: 'extract-numbers', placeholder: 'Order 1042 costs $1,299.50; 3 items shipped on 12/05.',
    summary: 'Pull all numbers out of text, one per line, including decimals, negatives and thousands separators.',
    keywords: ['extract numbers', 'find numbers', 'numbers from text', 'digits', 'parse numbers'],
    body: `Pull every number from an invoice, report, chat or log file and get a clean list, one per line, ready to paste into a spreadsheet. Negative numbers, decimals and thousands separators such as 1,299.50 are kept as they are written.

Dates and times are split into their parts, so 12/05 gives 12 and 05. Use the result with the Average Calculator to total or average the values, or with Sort Numbers to order them.`,
    faq: [
      { q: 'Are decimals and negatives kept?', a: 'Yes. -3.5 and 1,299.50 are extracted whole.' },
      { q: 'Can I add up the numbers?', a: 'Paste the list into the Average Calculator to get the sum, mean and more.' },
    ],
  }),
  t({
    slug: 'remove-non-ascii-characters', title: 'Remove Non-ASCII Characters', op: 'remove-non-ascii', placeholder: 'Smart “quotes”, em—dashes, café and emoji 🎉',
    summary: 'Delete every character outside plain ASCII: smart quotes, emoji, accents and hidden symbols.',
    keywords: ['non ascii', 'remove unicode', 'ascii only', 'hidden characters', 'clean text'],
    body: `Some systems, such as legacy databases, old CSV importers, SMS gateways and certain APIs, only accept plain ASCII. This tool removes every character outside the 128 ASCII characters, including smart quotes, em dashes, accented letters, emoji and invisible characters like zero-width spaces.

Because accented letters are deleted rather than converted, run Remove Accents first if you want é to become e instead of disappearing. ${CLEAN}`,
    faq: [
      { q: 'What counts as ASCII?', a: 'The 128 basic characters: English letters, digits, common punctuation and control characters.' },
      { q: 'How do I keep accented letters readable?', a: 'Run Remove Accents first, so é becomes e before this tool removes what is left.' },
    ],
  }),
  t({
    slug: 'remove-emojis', title: 'Remove Emojis', op: 'remove-emoji', placeholder: 'Great job team 🎉👏🏽 see you tomorrow 😀',
    summary: 'Strip all emoji from text, including skin tones and combined family emoji. Keeps everything else.',
    keywords: ['remove emoji', 'strip emoji', 'delete emoji', 'clean text', 'no emoji'],
    body: `Emoji look friendly in chat but break formal documents, some databases, SMS character counts and text analysis. Paste your text and every emoji is removed, including skin tone variants, flags and multi-person emoji built from several characters joined together.

Letters, numbers, punctuation and symbols such as © and ™ stay. Spaces around removed emoji are kept, so run Remove Extra Spaces afterwards if double spaces appear.`,
    faq: [
      { q: 'Are combined emoji like 👨‍👩‍👧 removed completely?', a: 'Yes, including the invisible joiners between their parts.' },
      { q: 'Are symbols like © removed?', a: 'No, only emoji. Use Remove Non-ASCII Characters to remove all symbols.' },
    ],
  }),
  t({
    slug: 'alternating-case', title: 'Alternating Case Converter (aLtErNaTiNg)', op: 'alternating-case', placeholder: 'this is fine',
    summary: 'Convert text to aLtErNaTiNg cAsE, the mocking meme style. Copy and paste anywhere.',
    keywords: ['alternating case', 'mocking text', 'spongebob text', 'random case', 'meme text'],
    body: `Alternating case switches between lowercase and uppercase letter by letter: "this is fine" becomes "tHiS Is fInE". It is best known from the mocking SpongeBob meme, where it signals sarcasm.

The alternation counts letters only, so spaces and punctuation do not break the pattern, and it works for accented letters and other alphabets that have case. It is plain text, so it pastes anywhere. For a fully reversed case, use Inverse Case.`,
    faq: [
      { q: 'Why is it called mocking text?', a: 'It became popular through the Mocking SpongeBob meme, used to repeat someone\'s words sarcastically.' },
      { q: 'Do spaces affect the pattern?', a: 'No. Only letters alternate.' },
    ],
  }),
  t({
    slug: 'inverse-case', title: 'Inverse Case Converter', op: 'inverse-case', placeholder: 'hELLO wORLD, i LEFT CAPS LOCK ON',
    summary: 'Swap the case of every letter: uppercase becomes lowercase and vice versa. Fixes caps-lock typing.',
    keywords: ['inverse case', 'swap case', 'toggle case', 'caps lock fix', 'invert case'],
    body: `Typed a whole paragraph with caps lock on by mistake? "hELLO wORLD" is fixed in one step: inverse case swaps every uppercase letter to lowercase and every lowercase letter to uppercase.

It also helps with toggling the case of identifiers, puzzles and stylized text. Numbers and punctuation are unchanged, and accented letters and other cased alphabets are handled by Unicode rules. For other styles, see the Uppercase, Lowercase, Title Case and Sentence Case converters.`,
    faq: [
      { q: 'How do I fix text typed with caps lock on?', a: 'Paste it here. Every letter\'s case is swapped, so hELLO becomes Hello.' },
      { q: 'Is it the same as alternating case?', a: 'No. Inverse case flips each letter; alternating case switches every other letter.' },
    ],
  }),
  t({
    slug: 'fancy-text-generator', title: 'Fancy Text Generator', op: 'fancy-all', placeholder: 'Fancy text',
    summary: 'Turn text into 17 fancy Unicode styles at once: bold, cursive, gothic, bubble, wide and more.',
    keywords: ['fancy text', 'font generator', 'cool text', 'instagram fonts', 'text styles', 'copy paste fonts'],
    body: `See your text in every fancy style at once: bold, italic, bold italic, script (cursive), bold script, gothic Fraktur, double-struck, three sans-serif styles, monospace, small caps, bubble, squared, wide, strikethrough and underline. Copy the style you like.

${FONT_FAMILY}`,
    faq: [
      { q: 'Are these real fonts?', a: 'No. They are Unicode characters that look like styled letters, which is why they can be pasted where fonts cannot be changed.' },
      { q: 'Where can I use fancy text?', a: 'Social bios, posts, usernames, gaming names and chat apps. Avoid it in important text, because screen readers struggle with it.' },
    ],
  }),
  ...fontTools,
  ...extraTextTools,
];
