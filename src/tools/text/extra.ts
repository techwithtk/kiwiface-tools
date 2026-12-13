import type { FaqItem, ToolDef } from '../types';

const PRIV = 'Everything runs in your browser as you type or paste. Your text is never uploaded, so it is safe for private notes, drafts and client documents. You can also open a .txt file or download the result.';

interface T { slug: string; title: string; op: string; opts?: Record<string, unknown>; placeholder: string; summary: string; keywords: string[]; body: string; faq: FaqItem[] }
const t = ({ op, opts, placeholder, body, ...d }: T): ToolDef => ({
  ...d, category: 'text', engine: 'text-transform', accepts: ['.txt', 'text/plain'],
  params: { op, opts, placeholder }, body: `${body}\n\n${PRIV}`,
});

const ESSAY = 'Clear writing uses short sentences and familiar words. Readers skim on phones, so every extra clause costs attention. Keep one idea per sentence. Cut filler words. Then read your text aloud and fix anything that makes you stumble.';

export const extraTextTools: ToolDef[] = [
  // ---------- counting and analysis ----------
  t({
    slug: 'reading-time-calculator', title: 'Reading Time Calculator', op: 'reading-time', placeholder: ESSAY,
    summary: 'Estimate how long a text takes to read silently or aloud, at slow, average and fast reading speeds.',
    keywords: ['reading time', 'read time calculator', 'how long to read', 'speaking time', 'words per minute', 'blog reading time'],
    body: `Paste an article, script or essay to see how long it takes to read. The calculator counts words and divides by typical reading speeds: 238 words per minute for an average adult reading silently, 200 for careful reading, 300 for skimming, and 140 for speaking aloud at a comfortable presentation pace.

For example, a 1,190-word blog post takes about 5 minutes at the average speed and about 8 min 30 sec to read aloud. Blogs often show the average figure as "5 min read" under the headline, and video and podcast scripts use the speaking figure to plan running time.

Words are counted the way a person would count them: contractions such as "don't" are one word and numbers count as words.`,
    faq: [
      { q: 'Where does 238 words per minute come from?', a: 'It is the average silent reading speed for adults reading English non-fiction, from a 2019 review of 190 studies. Technical text is read more slowly.' },
      { q: 'How do I estimate the length of a speech?', a: 'Use the speaking line, based on 140 words per minute. Fast talkers reach 160 and slow, deliberate speakers about 120.' },
    ],
  }),
  t({
    slug: 'sentence-counter', title: 'Sentence Counter', op: 'sentence-count', placeholder: ESSAY,
    summary: 'Count sentences, see the average sentence length and find your longest sentence. Free and private.',
    keywords: ['sentence counter', 'count sentences', 'sentence length', 'average sentence length', 'long sentences'],
    body: `This tool counts the sentences in your text and reports the average number of words per sentence, how many sentences run over 25 words, and which sentence is the longest, quoted in full so you can find and split it.

A sentence ends at a full stop, question mark, exclamation mark or ellipsis, and a closing quote or bracket after the mark stays with its sentence. Blank lines also end a sentence, so headings and list items without punctuation are counted separately. For example, "Hello there. How are you? Fine!" is three sentences with an average of 1.7 words.

Style guides for plain English recommend an average of 15 to 20 words per sentence. If yours is well above that, start by splitting the longest sentence the tool shows.`,
    faq: [
      { q: 'Are abbreviations like "Dr." counted as sentence ends?', a: 'Yes. Any full stop followed by a space ends a sentence, so abbreviations can add a few extra sentences. The count is still a close estimate for normal prose.' },
      { q: 'What is a good average sentence length?', a: 'Around 15 to 20 words for general readers. Under 15 reads fast and punchy, and over 25 becomes hard to follow.' },
    ],
  }),
  t({
    slug: 'readability-score-checker', title: 'Readability Score Checker (Flesch)', op: 'readability', placeholder: ESSAY,
    summary: 'Check the Flesch Reading Ease score and Flesch–Kincaid grade level of your text, with word, sentence and syllable counts.',
    keywords: ['readability score', 'flesch reading ease', 'flesch kincaid', 'grade level', 'readability checker', 'reading level'],
    body: `Paste your text to get two standard readability scores. Flesch Reading Ease runs from about 0 to 100, where higher means easier: 60 to 70 is plain English that most adults read comfortably, and below 30 is academic or legal prose. The Flesch–Kincaid Grade Level turns the same inputs into a US school grade, so 8.0 means an eighth-grader can follow it.

Both scores depend only on average sentence length and average syllables per word. For example, "The cat sat on the mat. The dog ran." has short sentences and one-syllable words, so it scores above 100, which is reported as very easy.

Syllables are estimated with English spelling rules rather than a dictionary, so a few words will be off by one, which barely moves the overall score.`,
    faq: [
      { q: 'What score should I aim for?', a: 'For websites and general audiences, aim for a Reading Ease of 60 or more, which is roughly grade 8 to 9. Government plain-language guidance often targets the same range.' },
      { q: 'Does it work for languages other than English?', a: 'The formulas and syllable rules are built for English. Scores for other languages will not be meaningful.' },
    ],
  }),
  t({
    slug: 'syllable-counter', title: 'Syllable Counter', op: 'syllable-count', placeholder: 'An old silent pond, a frog jumps into the pond, splash! Silence again.',
    summary: 'Count syllables in a word, sentence or poem. See the total and the syllable count for every word.',
    keywords: ['syllable counter', 'count syllables', 'haiku syllables', 'syllables in a word', 'poem syllable counter'],
    body: `Type a word, a line of verse or a whole poem to count its syllables. The result shows the total, then each distinct word with its own count, which helps when you are fitting a haiku to its 5-7-5 pattern, checking the meter of a song lyric or choosing a name that sounds right.

For example, "beautiful" has 3 syllables, "table" has 2, and "readability" has 5. The counter uses English pronunciation rules: it counts groups of vowels, treats a silent final e as silent, and counts "-le" endings as a syllable.

Because English spelling is irregular, rule-based counting is right for most words but can miss on a few, such as some names and borrowed words. Check those by saying them aloud.`,
    faq: [
      { q: 'Can I count the syllables of each line of a poem?', a: 'Paste one line at a time to get its total. The word list shows every word so you can spot where a line runs long.' },
      { q: 'Does "fire" have one syllable or two?', a: 'It depends on the accent. The counter says one, following the spelling; many speakers say two.' },
    ],
  }),
  t({
    slug: 'keyword-density-checker', title: 'Keyword Density Checker', op: 'keyword-density', placeholder: 'Green tea is good for you. Green tea has less caffeine than coffee. Many people drink green tea every morning.',
    summary: 'Find the most-used words and two- and three-word phrases in your text, with counts and keyword density percentages.',
    keywords: ['keyword density', 'keyword density checker', 'seo keyword checker', 'word frequency', 'phrase frequency', 'keyword counter'],
    body: `Paste an article or web page copy to see which words and phrases you use most. The checker lists the top single words, two-word phrases and three-word phrases, each with its count and its density: the share of all words in the text taken up by that keyword.

Common words such as "the", "is" and "and" are skipped so that real topics rise to the top, and phrases are only listed when they appear more than once. For example, in a 300-word post that mentions "green tea" 6 times, the phrase uses 12 words, so its density is 4.0%.

Search engines no longer reward a particular density, and repeating a phrase too often reads as spam. Use this check to confirm your main topic is clear and to catch accidental repetition.`,
    faq: [
      { q: 'What is a good keyword density for SEO?', a: 'There is no magic number. Write naturally for readers; most well-ranked pages land around 0.5% to 2% for their main phrase without trying.' },
      { q: 'How is density calculated for phrases?', a: 'Phrase count times the number of words in the phrase, divided by the total word count. That way a two-word phrase is not undercounted.' },
    ],
  }),
  t({
    slug: 'vowel-consonant-counter', title: 'Vowel and Consonant Counter', op: 'vowel-consonant-count', placeholder: 'Hello, World 42',
    summary: 'Count vowels, consonants, digits and spaces in any text, with a breakdown for each vowel a, e, i, o and u.',
    keywords: ['vowel counter', 'consonant counter', 'count vowels', 'letter counter', 'vowels and consonants'],
    body: `Paste text to count its vowels and consonants. You also get a separate count for each of a, e, i, o and u, plus totals for digits, spaces and line breaks, and everything else such as punctuation and emoji.

Accented letters count as their base letter, so "é" is an e and "ñ" is a consonant. The letter y is counted as a consonant and shown separately, because whether it acts as a vowel depends on the word. For example, "Hello, World 42" has 3 vowels (e, o, o), 7 consonants, 2 digits and 2 spaces.

Teachers use counts like these for phonics exercises, puzzle makers use them for word games, and programmers use them to check the output of their own string-counting code.`,
    faq: [
      { q: 'Is y a vowel?', a: 'Sometimes. In "sky" it acts as a vowel and in "yes" as a consonant. The tool counts it with consonants and shows how many there were.' },
      { q: 'Are letters from other alphabets counted?', a: 'Only Latin letters, including accented ones, are split into vowels and consonants. Other scripts are counted under other characters.' },
    ],
  }),
  t({
    slug: 'palindrome-checker', title: 'Palindrome Checker', op: 'palindrome', placeholder: 'A man, a plan, a canal: Panama\nWas it a car or a cat I saw?\nHello',
    summary: 'Check whether words, numbers or sentences read the same backwards. Spaces, punctuation and case are ignored.',
    keywords: ['palindrome checker', 'is it a palindrome', 'palindrome test', 'reverse word check', 'palindrome sentence'],
    body: `A palindrome reads the same forwards and backwards, like "level", "racecar" or 12321. Enter one candidate per line and each line is marked as a palindrome or not.

Only letters and digits are compared. Spaces, punctuation and capital letters are ignored, and accents are stripped, so "A man, a plan, a canal: Panama" passes. Behind the scenes, that phrase becomes "amanaplanacanalpanama", which is the same reversed.

Use it to check puzzle answers, test a palindrome function you wrote for a coding interview, or hunt for palindromic dates such as 12/02/2021. Numbers work too: paste a list of numbers to see which are palindromic.`,
    faq: [
      { q: 'Why does a sentence with punctuation count as a palindrome?', a: 'By convention, sentence palindromes ignore spaces, punctuation and case. Only the sequence of letters and digits must mirror.' },
      { q: 'Can I check many words at once?', a: 'Yes. Put each word or phrase on its own line and every line gets its own result.' },
    ],
  }),
  t({
    slug: 'anagram-checker', title: 'Anagram Checker', op: 'anagram', placeholder: 'Listen\nSilent\nEnlist\nTinsel',
    summary: 'Check whether two or more words or phrases are anagrams of each other, and see which letters are missing or extra.',
    keywords: ['anagram checker', 'are these anagrams', 'anagram test', 'anagram solver check', 'letter rearrangement'],
    body: `Two phrases are anagrams when they use exactly the same letters the same number of times, like "listen" and "silent" or "dormitory" and "dirty room". Put the first word or phrase on line one and each phrase to compare on the lines below.

Every line after the first is checked against it. Spaces, punctuation, capitals and accents are ignored. When a line is not an anagram, the result tells you which letters are missing and which are extra. For example, comparing "Listen" with "Enlists" reports "extra: s".

That makes it useful for crossword and Scrabble players, puzzle writers checking their clues, and students testing an anagram function. It checks the phrases you give it; it does not search a dictionary for new anagrams.`,
    faq: [
      { q: 'Do spaces matter?', a: 'No. "Dormitory" and "dirty room" are anagrams because only letters and digits are compared.' },
      { q: 'Can it find anagrams of a word for me?', a: 'No. It checks phrases you enter rather than searching a word list.' },
    ],
  }),
  // ---------- fun converters ----------
  t({
    slug: 'pig-latin-translator', title: 'Pig Latin Translator', op: 'pig-latin', placeholder: 'Hello world, I am happy to see you!',
    summary: 'Translate English into Pig Latin instantly. Keeps capital letters and punctuation in place.',
    keywords: ['pig latin', 'pig latin translator', 'english to pig latin', 'igpay atinlay', 'word game'],
    body: `Pig Latin is a playful English word game. For words that start with a consonant sound, move the opening consonants to the end and add "ay": "hello" becomes "ellohay" and "string" becomes "ingstray". Words that start with a vowel just get "way" on the end, so "apple" becomes "appleway".

This translator follows those rules for every word you type. "Qu" stays together, so "queen" becomes "eenquay", and y after the first letter counts as a vowel. Capitalised words stay capitalised and punctuation stays where it was. For example, "Hello world, I am happy!" becomes "Ellohay orldway, Iway amway appyhay!".

Use it for party games, secret notes with kids, or checking homework. Different groups use slightly different rules for vowels (way, yay or ay), so you may see small variations elsewhere.`,
    faq: [
      { q: 'What happens to words that start with a vowel?', a: 'They keep their letters and get "way" on the end, so "egg" becomes "eggway".' },
      { q: 'Can it translate Pig Latin back to English?', a: 'Not reliably, because "ay" endings are ambiguous. For example, "eatbay" could come from "beat".' },
    ],
  }),
  t({
    slug: 'zalgo-text-generator', title: 'Zalgo Text Generator (Glitch Text)', op: 'zalgo', placeholder: 'He comes',
    summary: 'Turn text into creepy glitched Zalgo text by stacking combining marks above and below each letter.',
    keywords: ['zalgo text', 'glitch text', 'creepy text', 'cursed text', 'corrupted text generator'],
    body: `Zalgo text looks corrupted, with marks spilling above and below every letter, like H̷̛e̴͠ ç̶ơ̵m̷e̸s̶. It is made by adding Unicode combining characters, the same marks used for accents, but many at once.

Type your text and each letter or digit gets several random marks from the Unicode combining diacritics block. Spaces and punctuation stay clean so the words remain readable. Every change to the input produces a new random mix.

Paste the result into Discord, X, game chats or meme captions for a horror or glitch effect. Some sites trim very long stacks or block Zalgo in usernames, and screen readers will read the marks aloud or skip them, so use it for fun rather than for anything people need to read.`,
    faq: [
      { q: 'How do I remove Zalgo from text?', a: 'Use a remove-accents tool. It strips combining marks and leaves the original letters behind.' },
      { q: 'Why does it look different every time?', a: 'The marks are chosen at random for each letter, so typing or pasting again gives a fresh pattern.' },
    ],
  }),
  t({
    slug: 'text-to-emoji-converter', title: 'Text to Emoji Converter', op: 'text-to-emoji', placeholder: 'I love pizza, coffee and my dog. Happy birthday!',
    summary: 'Add matching emoji after common words in your text: love ❤️, pizza 🍕, dog 🐶. Great for captions and messages.',
    keywords: ['text to emoji', 'emoji translator', 'add emoji to text', 'emoji converter', 'emoji captions'],
    body: `Type a message and the converter adds a matching emoji after every word it recognises, so "I love pizza and dogs" becomes "I love ❤️ pizza 🍕 and dogs 🐶". The original words stay in place, so the text still reads normally and works for search and screen readers.

The built-in list covers about 200 everyday words: feelings, food and drink, animals, weather, travel, sport, money, work and celebrations. Simple plurals are matched too, so "cats" gets the same emoji as "cat".

Use it to liven up Instagram captions, birthday wishes, newsletters or kids' messages. Words that are not in the list stay as they are, and the whole conversion happens on your device.`,
    faq: [
      { q: 'Does it replace the words?', a: 'No. Each emoji is added after its word, which keeps your message readable and accessible.' },
      { q: 'Why did a word not get an emoji?', a: 'Only words in the built-in list are matched. Less common words are left as they are.' },
    ],
  }),
  t({
    slug: 'nato-phonetic-decoder', title: 'NATO Phonetic Alphabet Decoder', op: 'nato-decode', placeholder: 'Hotel Echo Lima Lima Oscar / Two Niner',
    summary: 'Turn NATO phonetic code words like "Alfa Bravo Charlie" back into letters and numbers.',
    keywords: ['nato phonetic decoder', 'phonetic alphabet to text', 'alfa bravo charlie', 'decode spelling alphabet', 'military alphabet translator'],
    body: `The NATO phonetic alphabet replaces each letter with a code word, Alfa for A, Bravo for B and so on, so names and codes survive bad phone lines and radio static. This decoder does the reverse: paste the code words and get the letters back.

Both spellings in common use are understood, such as Alfa and Alpha, Juliett and Juliet, X-ray and Xray. Number words (Zero to Nine, plus the radio forms Niner, Tree and Fife) become digits, and a slash or the word Space marks a gap between words. For example, "Hotel Echo Lima Lima Oscar / Two Niner" decodes to "HELLO 29".

Anything that is not a code word is shown in square brackets, so typing mistakes in a transcript stand out.`,
    faq: [
      { q: 'Is it Alpha or Alfa?', a: 'The official spelling is Alfa (and Juliett), chosen so speakers of other languages pronounce them correctly. Both spellings work here.' },
      { q: 'How do I encode text into the phonetic alphabet?', a: 'Use the NATO Phonetic Alphabet converter, which spells any text as code words.' },
    ],
  }),
  // ---------- cleaning ----------
  t({
    slug: 'remove-duplicate-words', title: 'Remove Duplicate Words', op: 'dedupe-words', placeholder: 'red green blue green red yellow blue',
    summary: 'Delete repeated words from text or a keyword list, keeping only the first time each word appears.',
    keywords: ['remove duplicate words', 'delete repeated words', 'unique words', 'dedupe keywords', 'remove repeated words'],
    body: `This tool removes every repeat of a word after its first appearance. "red green blue green red yellow" becomes "red green blue yellow". Matching ignores capital letters, accents and attached punctuation, so "Red", "red," and "RED" count as the same word, and the first version is the one kept.

It is handy for cleaning keyword and tag lists, removing repeated hashtags, or tidying lists of names that were pasted together from several sources. Line breaks are kept, so a list with one item per line stays that way, and duplicates are removed across the whole text, not just within each line.

If your list has one entry per line and you want to remove whole repeated lines instead, use Remove Duplicate Lines.`,
    faq: [
      { q: 'Is the comparison case-sensitive?', a: 'No. "Apple" and "apple" are treated as the same word, and the first one is kept as written.' },
      { q: 'Does it keep the original order?', a: 'Yes. Words stay in their original order; only later repeats are removed.' },
    ],
  }),
  t({
    slug: 'count-duplicate-lines', title: 'Count Duplicate Lines', op: 'count-duplicate-lines', placeholder: 'apple\nbanana\napple\ncherry\nbanana\napple',
    summary: 'Count how many times each line appears in a list, sorted from most to least frequent.',
    keywords: ['count duplicate lines', 'count occurrences', 'line frequency', 'tally list', 'uniq -c online'],
    body: `Paste a list with one entry per line and get each distinct line with the number of times it appears, most frequent first. It works like the Unix command sort | uniq -c | sort -rn, without needing a terminal.

For example, a list of survey answers "apple, banana, apple, cherry, banana, apple" on separate lines gives:
3 apple
2 banana
1 cherry

Leading and trailing spaces are ignored and blank lines are skipped, so stray whitespace from a spreadsheet does not split one answer into two. The count and the line are separated by a tab, so you can paste the result straight into Excel or Google Sheets as two columns. Use it to tally votes, find the most common errors in a log or spot repeated orders.`,
    faq: [
      { q: 'Is the count case-sensitive?', a: 'Yes. "Apple" and "apple" are counted separately. Convert the list to lowercase first if you want them combined.' },
      { q: 'How do I get just the unique lines?', a: 'Use Remove Duplicate Lines, which keeps the first copy of each line in its original order.' },
    ],
  }),
  t({
    slug: 'remove-invisible-characters', title: 'Remove Invisible Characters', op: 'remove-invisible', placeholder: 'Paste text that contains hidden zero-width spaces here.',
    summary: 'Strip zero-width spaces, byte order marks, soft hyphens and direction marks, and turn non-breaking spaces into normal ones.',
    keywords: ['remove invisible characters', 'zero width space remover', 'hidden characters', 'remove nbsp', 'clean pasted text', 'bom remover'],
    body: `Text copied from web pages, PDFs, chat apps and AI tools often carries characters you cannot see: zero-width spaces (U+200B), zero-width joiners, byte order marks (U+FEFF), soft hyphens, left-to-right and right-to-left marks, and Hangul or Braille blanks. They break searches, make passwords fail, cause "invalid character" errors in code and split words in spreadsheets.

This tool removes them and converts non-breaking and other unusual spaces into ordinary spaces. For example, "pass\\u200Bword" with a hidden zero-width space becomes "password".

Emoji sequences are protected: the joiner inside emoji such as 👨‍👩‍👧 is kept, so family and profession emoji do not fall apart. Visible text, line breaks and tabs are left exactly as they were.`,
    faq: [
      { q: 'Why does my pasted text not match when it looks the same?', a: 'It probably contains a zero-width space or a non-breaking space. Clean it here and compare again.' },
      { q: 'Will it remove accents or emoji?', a: 'No. Only invisible formatting characters are removed. Accents, emoji and all visible characters stay.' },
    ],
  }),
  t({
    slug: 'remove-special-characters', title: 'Remove Special Characters', op: 'remove-special-characters', placeholder: 'Héllo™ wörld! Price: $5 #deal @shop ★★★',
    summary: 'Remove symbols such as ™, $, #, @ and ★ from text, keeping letters, numbers, spaces and basic punctuation.',
    keywords: ['remove special characters', 'strip symbols', 'clean text', 'remove symbols from text', 'alphanumeric only'],
    body: `This tool deletes symbols and keeps the readable parts of your text: letters from any alphabet, including accented letters, digits, spaces, line breaks and the basic punctuation marks . , ; : ! ? ' " ( ) and -. Everything else, such as ™ © $ € # @ & * ★ and emoji, is removed, and the double spaces left behind are tidied up.

For example, "Héllo™ wörld! Price: $5 #deal" becomes "Héllo wörld! Price: 5 deal".

Use it to clean product names before importing them into a shop, prepare text for systems that reject symbols, or tidy scraped data. If you need to remove all punctuation as well, use Remove Punctuation; to drop accents and non-English letters, use Remove Non-ASCII Characters.`,
    faq: [
      { q: 'Are letters with accents kept?', a: 'Yes. Letters from every alphabet are kept, including é, ñ, ü, Cyrillic, Greek and Chinese characters.' },
      { q: 'Which punctuation is kept?', a: 'Full stops, commas, semicolons, colons, exclamation and question marks, quotes, apostrophes, brackets and hyphens.' },
    ],
  }),
  t({
    slug: 'remove-urls-from-text', title: 'Remove URLs from Text', op: 'remove-urls', placeholder: 'Read more at https://example.com/blog?id=1 or visit www.example.org today.',
    summary: 'Delete every web link (http, https and www addresses) from a block of text, leaving the rest intact.',
    keywords: ['remove urls', 'remove links from text', 'strip links', 'delete urls', 'clean links'],
    body: `Paste text full of links and get it back with every web address removed. Anything starting with http://, https:// or www. is deleted up to the next space, including query strings and tracking parameters, and the gap it leaves is closed up.

For example, "Read more at https://example.com/blog?id=1 or visit www.example.org today." becomes "Read more at or visit today."

This is useful for cleaning social media exports before analysis, preparing quotes for print, removing links from comments before translation, or stripping tracking links from a newsletter you want to share as plain text. Email addresses are not touched. To keep the links and discard the text instead, use Extract URLs.`,
    faq: [
      { q: 'Does it remove links without http, like example.com?', a: 'Only when they start with www. Bare domains such as example.com are left, because they are easily confused with normal words.' },
      { q: 'Are line breaks kept?', a: 'Yes. Each line is cleaned separately, so paragraphs and lists keep their layout.' },
    ],
  }),
  t({
    slug: 'remove-line-numbers', title: 'Remove Line Numbers', op: 'remove-line-numbers', placeholder: '1. First line\n2. Second line\n3) Third line\n10\tTenth line',
    summary: 'Strip the numbers from the start of each line, such as 1. 2) or tab-separated numbers from copied code.',
    keywords: ['remove line numbers', 'strip line numbers', 'remove numbering', 'delete numbers at start of line', 'copy code without line numbers'],
    body: `Code copied from a book, tutorial or PDF often arrives with a line number on every line, and numbered lists pasted from documents keep their "1." and "2)" prefixes. This tool removes them so you can run the code or reuse the list.

It removes a number at the very start of each line when it is followed by a full stop, bracket, colon, square bracket, a tab or two or more spaces, plus the spacing after it. For example, "1. First line" becomes "First line" and "10\\tTenth line" becomes "Tenth line". A line holding only a number becomes empty.

Numbers later in a line are never touched, and lines without a leading number are left as they are. Indentation after the number is not removed, so Python code keeps its structure.`,
    faq: [
      { q: 'Will it remove numbers that are part of my text?', a: 'Only a number at the very start of a line followed by a full stop, bracket, colon, tab or two or more spaces. A line such as "2024 was a good year" keeps its number.' },
      { q: 'How do I add line numbers instead?', a: 'Use the Add Line Numbers tool.' },
    ],
  }),
  // ---------- extraction ----------
  t({
    slug: 'extract-hashtags', title: 'Extract Hashtags from Text', op: 'extract-hashtags', placeholder: 'Sunset at the beach #travel #SummerVibes #café then dinner #travel #1',
    summary: 'Pull every unique hashtag out of captions, posts or comments, one per line, ready to copy.',
    keywords: ['extract hashtags', 'hashtag extractor', 'get hashtags from text', 'copy hashtags', 'instagram hashtags list'],
    body: `Paste one or many social media captions and get a clean list of the hashtags they use, one per line, with duplicates removed and the first spelling kept.

Hashtags can contain letters from any language, digits and underscores, so #café and #東京 are found. Pure numbers such as #1 are skipped because platforms do not treat them as tags, and fragments in URLs or HTML entities are ignored. For example, "Sunset #travel #SummerVibes then dinner #travel #1" gives #travel and #SummerVibes.

Use it to audit the tags a competitor uses, collect tags from your own past posts, or move a set of tags into a spreadsheet. To count how often each tag appears, paste the list into Count Duplicate Lines.`,
    faq: [
      { q: 'Are hashtags in other languages supported?', a: 'Yes. Letters from every alphabet are recognised, including accented, Cyrillic, Arabic and CJK characters.' },
      { q: 'Why is #1 not in the list?', a: 'Instagram, X and TikTok do not link hashtags made only of digits, so they are left out.' },
    ],
  }),
  t({
    slug: 'extract-mentions', title: 'Extract @Mentions from Text', op: 'extract-mentions', placeholder: 'Thanks @alice and @bob_99 for the help! Contact me at me@example.com',
    summary: 'List every @username mentioned in posts, comments or chat logs. Email addresses are ignored.',
    keywords: ['extract mentions', 'mention extractor', 'get usernames from text', 'twitter handles', 'instagram usernames'],
    body: `Paste posts, comments, chat logs or a list of replies to pull out every @mention, one per line, without duplicates. Usernames can contain letters, digits, underscores and full stops, which covers X, Instagram, TikTok, Threads, GitHub and Slack handles.

Email addresses are not counted as mentions, because the @ in an email follows other characters. A trailing full stop at the end of a sentence is not included in the handle. For example, "Thanks @alice and @bob_99. Mail me at me@example.com" gives @alice and @bob_99.

Use the list to thank collaborators, check who joined a giveaway thread, or build an outreach list from a conversation export.`,
    faq: [
      { q: 'Are email addresses picked up?', a: 'No. The @ must start a word, so name@example.com is skipped. Use Extract Emails for those.' },
      { q: 'Does it work with Instagram handles that contain dots?', a: 'Yes. Dots inside a username are kept; a dot at the end is treated as punctuation.' },
    ],
  }),
  t({
    slug: 'extract-phone-numbers', title: 'Extract Phone Numbers from Text', op: 'extract-phones', placeholder: 'Call us on +1 (555) 123-4567 or 020 7946 0958. Order 12345 ships 2024-01-05.',
    summary: 'Find phone numbers in any text, in international or local formats, and list each one once.',
    keywords: ['extract phone numbers', 'phone number extractor', 'find phone numbers', 'scrape phone numbers', 'get numbers from text'],
    body: `Paste emails, web page text, CSV exports or signatures to collect the phone numbers in them, one per line, without duplicates. Numbers are kept exactly as written, so you can see the original format.

The extractor looks for runs of 7 to 15 digits, the range allowed for phone numbers worldwide, with optional + country code, brackets, spaces, dots or dashes between groups. Shorter numbers such as order IDs, ISO dates like 2024-01-05 and decimals are ignored. For example, "Call +1 (555) 123-4567 or 020 7946 0958. Order 12345" gives two numbers.

It finds anything that looks like a phone number, so a long account number written with spaces may slip in. Glance over the list before importing it.`,
    faq: [
      { q: 'Does it validate that the numbers exist?', a: 'No. It finds text that has the shape of a phone number. It cannot check whether a number is in service.' },
      { q: 'Can I get the numbers in one format?', a: 'Numbers are kept as written. Paste the list into a spreadsheet or use find and replace to strip spaces and dashes.' },
    ],
  }),
  // ---------- layout ----------
  t({
    slug: 'word-wrap-text', title: 'Word Wrap Text (80 Characters)', op: 'wrap-text', opts: { width: 80 }, placeholder: 'This long paragraph will be wrapped so that no line is longer than eighty characters, breaking only between words, which is how plain-text email and commit messages are traditionally formatted.',
    summary: 'Wrap long lines at 80 characters, breaking between words, for plain-text email, commit messages and code comments.',
    keywords: ['word wrap', 'wrap text', 'line wrap 80 characters', 'hard wrap', 'fold text', 'wrap lines'],
    body: `This tool hard-wraps text so that no line is longer than 80 characters. Lines break between words, never inside one, unless a single word or URL is longer than the limit, in which case it is split.

Each paragraph is wrapped on its own, blank lines are kept, and indentation at the start of a line is repeated on every wrapped line, so indented quotes and list items stay aligned. For example, a 200-character sentence becomes three lines, each under 80 characters.

80 columns is the traditional width for terminals, plain-text email (RFC 5322 recommends 78), Git commit bodies (often 72) and code comments in many style guides. To undo wrapping and join lines back into paragraphs, use Remove Line Breaks.`,
    faq: [
      { q: 'Can I wrap at a different width?', a: 'This page wraps at 80 characters. For justified text at 60 characters use Justify Text.' },
      { q: 'Are characters counted or bytes?', a: 'Characters. Accented letters and most emoji count as one each.' },
    ],
  }),
  t({
    slug: 'justify-text', title: 'Justify Text (Plain Text)', op: 'justify-text', opts: { width: 60 }, placeholder: 'Justified text lines up neatly on both the left and right edges. Extra spaces are spread evenly between the words on each line, and the last line of each paragraph stays left aligned, just like in a printed book or newspaper column.',
    summary: 'Fully justify plain text to 60 characters per line, spreading spaces so both edges line up like a printed column.',
    keywords: ['justify text', 'text justification', 'align text both sides', 'plain text justify', 'monospace justify'],
    body: `Justified text lines up on both the left and right edges, like a newspaper column. This tool wraps each paragraph at 60 characters and then spreads extra spaces between words so every line except the last is exactly 60 characters wide. The last line of each paragraph stays left-aligned, as in print.

Extra spaces are added to the earliest gaps first, which keeps the column even. Paragraphs are separated by blank lines, and the line breaks inside a paragraph are reflowed. For example, "aa b cc dd eee" justified to 8 characters becomes "aa  b cc" and "dd eee".

The result only looks justified in a monospaced font, such as a code editor, README file, terminal or plain-text email. In proportional fonts, use your word processor's justify button instead.`,
    faq: [
      { q: 'Why do the edges look ragged in my email?', a: 'Plain-text justification relies on every character being the same width. Switch to a monospaced font to see straight edges.' },
      { q: 'What happens to a very long word?', a: 'A word longer than 60 characters is split across lines so the column width is kept.' },
    ],
  }),
  t({
    slug: 'tabs-to-spaces', title: 'Convert Tabs to Spaces', op: 'tabs-to-spaces', opts: { size: 4 }, placeholder: 'function hi() {\n\treturn 1;\n}\nname\tage\tcity',
    summary: 'Replace tab characters with spaces using 4-column tab stops, so text and code line up the same everywhere.',
    keywords: ['tabs to spaces', 'convert tabs', 'expand tabs', 'replace tab with spaces', 'indentation converter'],
    body: `Tabs display at different widths in different editors, so code and tables that look aligned on one screen can be jagged on another. This tool replaces every tab with spaces, using tab stops every 4 columns, which is what the Unix expand command does.

Tab stops matter: a tab moves to the next multiple of 4, not always 4 spaces. So "ab\\ty" becomes "ab  y" with two spaces, which keeps columns aligned. A tab at the start of a line becomes four spaces.

Use it before pasting code into a project whose style guide requires spaces (as PEP 8 for Python does), before posting code on forums that render tabs at 8 columns, or to make tab-separated data line up in a plain-text email.`,
    faq: [
      { q: 'Why did one tab become fewer than 4 spaces?', a: 'Tabs jump to the next tab stop. If text already fills part of the column, fewer spaces are needed to reach it.' },
      { q: 'Can I convert spaces back to tabs?', a: 'Yes, with Convert Spaces to Tabs, which converts leading indentation.' },
    ],
  }),
  t({
    slug: 'spaces-to-tabs', title: 'Convert Spaces to Tabs', op: 'spaces-to-tabs', opts: { size: 4 }, placeholder: 'if (ok) {\n    if (ready) {\n        go();\n    }\n}',
    summary: 'Turn leading space indentation into tabs (4 spaces per tab). Spaces inside lines are left alone.',
    keywords: ['spaces to tabs', 'convert spaces to tabs', 'unexpand', 'indent with tabs', 'indentation converter'],
    body: `This tool converts indentation made of spaces into tabs, at 4 spaces per tab. Only the whitespace at the start of each line is changed, so spaces inside strings, comments and aligned text stay exactly as they are.

For example, a line indented with 8 spaces gets two tabs, and a line indented with 6 spaces gets one tab plus 2 spaces, so nothing shifts. Lines that already mix tabs and spaces are normalised in the same way.

Use it when a project's style uses tabs, as Go (gofmt) and Makefiles do, or when you want readers to choose their own indent width in their editor. Makefile recipes must start with a real tab, so this is a quick fix for "missing separator" errors after pasting from a web page.`,
    faq: [
      { q: 'Does it change spaces in the middle of a line?', a: 'No. Only leading indentation is converted, so alignment inside lines is untouched.' },
      { q: 'What if indentation is not a multiple of 4?', a: 'The remainder is kept as spaces after the tabs, so the visible indentation does not change.' },
    ],
  }),
  t({
    slug: 'smart-quotes-to-straight-quotes', title: 'Smart Quotes to Straight Quotes', op: 'smart-to-straight-quotes', placeholder: '“It’s ‘fine’,” she said.',
    summary: 'Replace curly “smart” quotes and apostrophes with plain straight quotes for code, CSV files and terminals.',
    keywords: ['smart quotes to straight quotes', 'curly quotes remover', 'replace curly quotes', 'fix apostrophes', 'straight quotes'],
    body: `Word processors, phones and Google Docs turn the quotes you type into curly ones: “ ” ‘ ’. They look good in print but break code, JSON, CSV files, shell commands and search, which expect the plain ASCII characters " and '.

This tool replaces curly double quotes, low quotes („), guillemets (« »), prime marks and curly apostrophes with straight " and '. For example, “It’s ‘fine’,” becomes "It's 'fine',". Nothing else in the text is changed.

Use it when a command copied from a document fails, when a database import chokes on unusual characters, or when you paste code from a blog that "helpfully" curled every quote.`,
    faq: [
      { q: 'Why did my code break after pasting from Word?', a: 'Word replaced the straight quotes with curly ones, which programming languages do not accept as string delimiters. Convert them here.' },
      { q: 'Are guillemets converted too?', a: 'Yes. « and » become straight double quotes, and ‹ › become single quotes.' },
    ],
  }),
  t({
    slug: 'straight-quotes-to-smart-quotes', title: 'Straight Quotes to Smart Quotes', op: 'straight-to-smart-quotes', placeholder: '"It\'s \'fine\'," she said. Rock music of the \'90s.',
    summary: 'Convert straight quotes and apostrophes into typographic curly quotes for polished, print-ready text.',
    keywords: ['smart quotes', 'curly quotes', 'typographic quotes', 'straight to curly quotes', 'apostrophe converter'],
    body: `Typographic, or smart, quotes curve towards the words they enclose: “like this” and ‘like this’. Published books, magazines and well-designed websites use them, and they make text look finished.

This tool decides which way each straight quote should curl from its position. A quote at the start of a line or after a space or opening bracket opens; anything else closes. Apostrophes inside words become ’, and an apostrophe before a decade, as in '90s, becomes ’ as typographers require. For example, "It's 'fine'," becomes “It’s ‘fine’,”.

Use it for web copy, ebooks, slides and print layouts. Do not use it on code or data, which need straight quotes.`,
    faq: [
      { q: 'Why is the apostrophe in ’90s curled the wrong way in some apps?', a: 'Many apps treat it as an opening quote. The correct mark is ’, which this tool uses before two-digit years.' },
      { q: 'Can I undo it?', a: 'Yes. Smart Quotes to Straight Quotes converts everything back.' },
    ],
  }),
  t({
    slug: 'instagram-line-break-generator', title: 'Instagram Line Break Generator', op: 'instagram-line-breaks', placeholder: 'First paragraph of my caption.\n\nSecond paragraph after a blank line.\n\n#travel #photography',
    summary: 'Keep blank lines and paragraph spacing in Instagram captions and bios by filling empty lines with an invisible character.',
    keywords: ['instagram line break', 'instagram caption spacing', 'line break generator', 'instagram paragraph', 'blank line instagram'],
    body: `Instagram often removes blank lines from captions, squashing your paragraphs together, and trailing spaces at the end of a line can make breaks disappear. This tool fixes both.

Write your caption with blank lines where you want space. Each empty line is filled with a Braille blank character (U+2800), which looks empty but is not whitespace, so Instagram keeps it. Spaces at the end of lines are removed. Copy the result and paste it into the caption box. For example, two paragraphs separated by a blank line stay separated after posting.

It also works for TikTok, Threads, LinkedIn and Facebook posts, and for Instagram bios.`,
    faq: [
      { q: 'Why does Instagram remove my line breaks?', a: 'Instagram collapses lines that contain nothing but whitespace. An invisible non-space character keeps the blank line.' },
      { q: 'Will people see a strange symbol?', a: 'No. The Braille blank renders as empty space on modern phones and browsers.' },
    ],
  }),
  t({
    slug: 'lines-to-comma-separated-list', title: 'Lines to Comma-Separated List', op: 'lines-to-list', placeholder: 'apple\nbanana\ncherry\ndate',
    summary: 'Join a column of items, one per line, into a single comma-separated list. Blank lines and spaces are trimmed.',
    keywords: ['lines to comma separated', 'column to comma list', 'join lines with comma', 'list to csv', 'convert list to comma separated'],
    body: `Copy a column from Excel or Google Sheets, or any list with one item per line, and get it back as a single line with items separated by a comma and a space. For example, apple, banana and cherry on separate lines becomes "apple, banana, cherry".

Spaces around each item are trimmed and empty lines are dropped, so stray blank rows from a spreadsheet do not create empty entries.

This is useful for writing tag lists, filling "comma-separated" form fields, building a list of email recipients, or making the values for an SQL IN clause. For the reverse, use Comma-Separated List to Lines.`,
    faq: [
      { q: 'Can I add quotes around each item?', a: 'Not on this page. The list is joined with ", " only. Use find and replace afterwards if you need quotes.' },
      { q: 'Are duplicates removed?', a: 'No. Every line is kept. Run Remove Duplicate Lines first if you need unique items.' },
    ],
  }),
  t({
    slug: 'comma-separated-list-to-lines', title: 'Comma-Separated List to Lines', op: 'list-to-lines', placeholder: 'apple, banana, cherry; date,,elderberry',
    summary: 'Split a comma- or semicolon-separated list into one item per line, trimmed and without empty entries.',
    keywords: ['comma separated to lines', 'split comma list', 'comma to new line', 'csv list to column', 'split list'],
    body: `Paste a list such as "apple, banana, cherry" and get each item on its own line, ready to paste into a spreadsheet column, a to-do app or a script. Commas, semicolons and existing line breaks all count as separators, so mixed lists are split cleanly.

Spaces around each item are trimmed and empty entries, such as those from double commas, are dropped. For example, "apple, banana; cherry,,date" becomes four lines.

Use it to turn tag lists, keyword lists, email recipients or exported values into a column. For values that themselves contain commas inside quotes, use the CSV tools instead, which follow full CSV rules.`,
    faq: [
      { q: 'Does it understand quoted values with commas?', a: 'No. Every comma is a separator. For real CSV data with quoted fields, use CSV to JSON.' },
      { q: 'How do I join the lines back?', a: 'Use Lines to Comma-Separated List.' },
    ],
  }),
  // ---------- case styles ----------
  t({
    slug: 'apa-title-case-converter', title: 'APA Title Case Converter', op: 'title-case-apa', placeholder: 'the role of social media in a time of crisis: a review of the evidence',
    summary: 'Capitalize titles and headings in APA 7 style: major words and words of four or more letters get capitals.',
    keywords: ['apa title case', 'apa style capitalization', 'apa heading case', 'title case apa 7', 'capitalize title apa'],
    body: `APA style (7th edition) uses title case for paper titles, headings and the titles of books and articles mentioned in your text. This converter applies its rules to each line you paste.

The first word of the title and of any subtitle after a colon is capitalized. Short minor words of three letters or fewer, meaning articles (a, an, the), short conjunctions (and, but, or, nor, for, so, yet, as) and short prepositions (at, by, in, of, off, on, per, to, up, via), stay lowercase. Every other word is capitalized, including verbs and pronouns such as Is and It, and both parts of hyphenated major words, as in Self-Report.

For example, "the role of social media in a time of crisis" becomes "The Role of Social Media in a Time of Crisis". Words with their own capitals, like iPhone or NASA, are left as written.`,
    faq: [
      { q: 'Does APA capitalize words with four or more letters?', a: 'Yes. In APA 7, every word of four letters or more is capitalized, including prepositions such as "With" and "From".' },
      { q: 'What about reference list titles?', a: 'APA reference lists use sentence case for article and book titles. Use the Sentence Case converter for those.' },
    ],
  }),
  t({
    slug: 'chicago-title-case-converter', title: 'Chicago Title Case Converter', op: 'title-case-chicago', placeholder: 'the man who walked through the door and what he was looking for',
    summary: 'Capitalize headlines in Chicago Manual of Style title case: prepositions stay lowercase, first and last words are capitalized.',
    keywords: ['chicago title case', 'chicago manual of style capitalization', 'headline case', 'title capitalization', 'cmos title case'],
    body: `The Chicago Manual of Style headline rules are used by many publishers, blogs and US newspapers. This converter applies them line by line.

The first and last words are always capitalized, as is the first word after a colon. Articles (a, an, the), the coordinating conjunctions and, but, for, or and nor, the words to and as, and all prepositions, whatever their length (through, between, without), are lowercase. Nouns, verbs, adjectives, adverbs and pronouns are capitalized.

For example, "the man who walked through the door" becomes "The Man Who Walked through the Door", and "what are you looking for" ends with "For" because it is the last word. Words with built-in capitals such as iPhone and NASA keep them. Chicago also capitalizes a preposition used as an adverb ("Turn Off the Lights"); that needs a human check.`,
    faq: [
      { q: 'How is Chicago different from APA title case?', a: 'Chicago lowercases all prepositions, even long ones like "between". APA capitalizes any word of four or more letters.' },
      { q: 'Is the last word always capitalized?', a: 'Yes. In Chicago style the last word of a title is capitalized even if it is a preposition.' },
    ],
  }),
];
