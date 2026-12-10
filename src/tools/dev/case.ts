import { dev, TEXT_FILES } from './helpers';

const LOCAL = 'The conversion runs in your browser as you type, so nothing you paste is uploaded.';

function caseTool(slug: string, title: string, op: string, example: string, summary: string, keywords: string[], body: string, faq: { q: string; a: string }[]) {
  return dev({
    slug,
    title,
    params: { op, placeholder: example },
    summary,
    keywords: [...keywords, 'case', 'convert', 'text'],
    accepts: TEXT_FILES,
    body: `${body}\n\n${LOCAL}`,
    faq,
  });
}

export const caseTools = [
  caseTool('uppercase-converter', 'Uppercase Converter', 'upper', 'make this loud',
    'Convert text to UPPERCASE letters instantly.', ['uppercase', 'caps', 'capital letters'],
    `Typed a heading with caps lock off, or need a label, warning or button text in capitals? Paste your text and every letter becomes uppercase at once, while numbers, punctuation and line breaks stay where they are.

The converter follows Unicode rules, so it works for accented letters and other alphabets, not just English. A few languages have special cases, such as the German ß, which becomes SS in uppercase, and the tool handles those the same way your browser does.

Use uppercase sparingly in body text. Whole paragraphs in capitals are harder to read and look like shouting in emails and chat. It works well for short headings, acronyms, codes and labels where you want the words to stand out.`,
    [
      { q: 'Does it change numbers or symbols?', a: 'No. Only letters change. Numbers, punctuation, spaces and line breaks stay the same.' },
      { q: 'Does it work with accented letters?', a: 'Yes. It uses Unicode case rules, so é becomes É and so on.' },
    ]),
  caseTool('lowercase-converter', 'Lowercase Converter', 'lower', 'STOP SHOUTING PLEASE',
    'Convert text to lowercase letters instantly.', ['lowercase', 'small letters', 'uncapitalize'],
    `Text pasted from an old system, a spreadsheet or someone who left caps lock on is hard to read and awkward to reuse. This tool turns every letter into lowercase in one step, keeping spacing, punctuation and line breaks exactly as they were.

Lowercase is also what you want before comparing or deduplicating values such as email addresses, tags and usernames, because "Ana@Example.com" and "ana@example.com" should usually count as the same thing. Many URLs, file names and CSS class names are lowercase by convention too.

The converter uses Unicode rules, so accented capitals like É and letters from other alphabets are lowercased correctly. If you want proper capitals back afterwards, run the result through the sentence case or title case converter.`,
    [
      { q: 'Will this fix text typed with caps lock on?', a: 'Yes. Convert it to lowercase, then use the sentence case converter to restore capitals at the start of sentences.' },
      { q: 'Are email addresses case-sensitive?', a: 'The domain part is not. The part before @ technically can be, but almost every provider treats it as case-insensitive.' },
    ]),
  caseTool('title-case-converter', 'Title Case Converter', 'title', 'the quick brown fox jumps over the lazy dog',
    'Capitalize the first letter of every word, for headings and titles.', ['title case', 'capitalize', 'headline'],
    `Title case capitalizes the first letter of each word, the way book titles, headlines and many page headings are written. Paste a heading in any case and this tool returns it with each word starting with a capital and the rest of the letters in lowercase.

This version capitalizes every word, including short ones like "a", "of" and "the". Style guides such as AP and Chicago keep some of those small words lowercase in the middle of a title, so check the result against the guide your publication uses and adjust a few words by hand if needed.

Because the rest of each word is lowercased, acronyms like NASA or brand names like iPhone will change. Fix those few words afterwards. The tool is also useful for cleaning up names and product lists copied from spreadsheets in all caps.`,
    [
      { q: 'Does it follow AP or Chicago style?', a: 'No. It capitalizes every word. Those guides keep short words like "of" and "the" lowercase, so adjust those by hand.' },
      { q: 'What happens to acronyms?', a: 'They become lowercase after the first letter, so NASA becomes Nasa. Fix acronyms after converting.' },
    ]),
  caseTool('sentence-case-converter', 'Sentence Case Converter', 'sentence', 'THIS IS A SENTENCE. THIS IS ANOTHER ONE!',
    'Capitalize only the first letter of each sentence, like normal writing.', ['sentence case', 'capitalize first letter', 'fix caps'],
    `Sentence case is how normal prose is written: the first letter of each sentence is a capital and the rest is lowercase. It is the easiest way to rescue text that was typed in all caps or pasted from a source with random capitals.

The converter lowercases everything, then capitalizes the first letter of the text and the first letter after each full stop, question mark or exclamation mark. Many modern style guides, including those used by Google, Microsoft and the UK government, also prefer sentence case for headings and buttons because it is easier to read.

Names and proper nouns such as London, Monday or Ana will come out lowercase, because the tool cannot tell them apart from ordinary words. Read the result once and capitalize those by hand.`,
    [
      { q: 'Why are names lowercase after converting?', a: 'The tool cannot tell names from ordinary words, so it lowercases everything except sentence starts. Fix names by hand.' },
      { q: 'Should headings use sentence case or title case?', a: 'Both are common. Many modern style guides prefer sentence case because it is easier to read.' },
    ]),
  caseTool('camel-case-converter', 'camelCase Converter', 'camel', 'user first name',
    'Convert words or phrases to camelCase for JavaScript and Java names.', ['camelcase', 'camel case', 'variable name', 'javascript'],
    `camelCase joins words without spaces, starts with a lowercase letter and capitalizes each following word, as in userFirstName. It is the standard naming style for variables and functions in JavaScript, TypeScript, Java, Swift and Kotlin, and for keys in many JSON APIs.

This converter splits your input into words wherever it finds spaces, hyphens, underscores, dots or an existing change from lowercase to uppercase. That means it can convert from any other style, so snake_case, kebab-case, PascalCase and plain phrases all work. Each line is converted separately, which lets you convert a whole list of field names at once.

Characters that are not letters or digits are removed, because they are not allowed in most identifiers. Use it when mapping database columns to code, or tidying up names from a spec.`,
    [
      { q: 'What is the difference between camelCase and PascalCase?', a: 'camelCase starts with a lowercase letter (userName). PascalCase starts with a capital (UserName).' },
      { q: 'Can I convert several names at once?', a: 'Yes. Put one name per line and each line is converted separately.' },
    ]),
  caseTool('pascal-case-converter', 'PascalCase Converter', 'pascal', 'user profile card',
    'Convert words to PascalCase for class, type and component names.', ['pascalcase', 'pascal case', 'upper camel case', 'class name'],
    `PascalCase, also called upper camel case, joins words without spaces and capitalizes the first letter of every word, as in UserProfileCard. It is the convention for class names in most languages, for types and interfaces in TypeScript, for React and Vue component names, and for public members in C#.

Paste any phrase or identifier and this tool splits it into words, then joins them in PascalCase. It recognises spaces, hyphens, underscores, dots and existing camelCase boundaries, so you can convert user_profile_card, user-profile-card or userProfileCard with the same result. Each line is handled separately.

All the letters after the first in each word are lowercased, so acronyms like HTTP become Http. That matches the guidance in many style guides; if your codebase keeps acronyms in capitals, adjust them after converting.`,
    [
      { q: 'Where is PascalCase used?', a: 'For class names, TypeScript types and interfaces, React components and C# public members.' },
      { q: 'How are acronyms handled?', a: 'Only their first letter stays capital, so HTTPServer becomes HttpServer.' },
    ]),
  caseTool('snake-case-converter', 'snake_case Converter', 'snake', 'User First Name',
    'Convert text to snake_case for Python, Ruby and database column names.', ['snake case', 'snake_case', 'underscore', 'python', 'database'],
    `snake_case writes words in lowercase and joins them with underscores, as in user_first_name. It is the standard style for variables and functions in Python and Ruby, for column and table names in most SQL databases, and for many JSON and environment-style keys.

This converter splits your input into words at spaces, hyphens, dots and camelCase boundaries, so userFirstName, User First Name and user-first-name all become user_first_name. Symbols that are not letters or digits are dropped. Put one name per line to convert a whole list of fields at once, such as the headers of a spreadsheet you are importing into a database.

If you need the uppercase version used for constants and environment variables, use the CONSTANT_CASE converter instead.`,
    [
      { q: 'What is snake_case used for?', a: 'Python and Ruby variable names, SQL column names, and many API and config keys.' },
      { q: 'How do I get uppercase with underscores?', a: 'Use the CONSTANT_CASE converter, which gives USER_FIRST_NAME.' },
    ]),
  caseTool('kebab-case-converter', 'kebab-case Converter', 'kebab', 'Primary Button Large',
    'Convert text to kebab-case for URLs, CSS classes and file names.', ['kebab case', 'kebab-case', 'hyphen', 'css', 'url'],
    `kebab-case writes words in lowercase and joins them with hyphens, as in primary-button-large. It is the usual style for CSS class names, HTML attributes, URL paths, file names and command-line flags, and it is what Angular and web components use for element names.

Paste any text or identifier and the tool splits it into words at spaces, underscores, dots and camelCase boundaries, then joins them with hyphens. Converting primaryButtonLarge, Primary Button Large or primary_button_large all give the same result. Each line is converted on its own.

Unlike the slug generator, this tool does not remove accents from letters, and it keeps digits attached to their words. For page URLs that might contain accented titles, the slug generator is the better choice.`,
    [
      { q: 'What is kebab-case used for?', a: 'CSS classes, URL paths, file names, HTML attributes and command-line options.' },
      { q: 'Is kebab-case the same as a URL slug?', a: 'Very similar. A slug generator also strips accents, which makes it safer for URLs.' },
    ]),
  caseTool('constant-case-converter', 'CONSTANT_CASE Converter', 'constant', 'max retry count',
    'Convert text to CONSTANT_CASE for constants and environment variables.', ['constant case', 'screaming snake case', 'env var', 'uppercase underscore'],
    `CONSTANT_CASE, sometimes called screaming snake case, writes words in capitals joined by underscores, as in MAX_RETRY_COUNT. It is the convention for constants in JavaScript, Java, C and Python, and for environment variables such as DATABASE_URL in almost every deployment tool.

Type a phrase or paste an existing identifier, and the converter splits it into words at spaces, hyphens, dots and camelCase boundaries before joining them in capitals with underscores. That makes it quick to turn a list of settings from a spec or a config file into environment variable names. Each line is handled separately.

Characters other than letters and digits are removed, which keeps the output valid for shells and .env files, where hyphens and spaces in names cause errors.`,
    [
      { q: 'Why do environment variables use CONSTANT_CASE?', a: 'It is a long-standing Unix convention, and shells do not allow hyphens or spaces in variable names.' },
      { q: 'Is this the same as uppercase?', a: 'No. Uppercase only changes letters. CONSTANT_CASE also replaces spaces and separators with underscores.' },
    ]),
  caseTool('dot-case-converter', 'dot.case Converter', 'dot', 'App Settings Theme Color',
    'Convert text to dot.case for config keys and translation IDs.', ['dot case', 'dot notation', 'config key', 'i18n'],
    `dot.case writes words in lowercase separated by dots, as in app.settings.theme.color. It is common for configuration keys in Java properties files and Spring, translation IDs in i18n libraries, logger names, analytics event names and nested paths in tools that read dot notation.

The converter splits your input at spaces, hyphens, underscores and camelCase boundaries, lowercases every word and joins them with dots. So appSettingsThemeColor, App Settings Theme Color and app_settings_theme_color all give app.settings.theme.color. One name per line lets you convert a full list of keys at once.

Note that some tools treat each dot as a level of nesting, so app.settings.theme means the theme key inside settings inside app. Make sure that is what you want before using the output as keys.`,
    [
      { q: 'Where is dot.case used?', a: 'Java and Spring properties, translation keys in i18n libraries, logger names and analytics events.' },
      { q: 'Do dots mean nesting?', a: 'In many config and translation tools, yes. Each dot steps one level deeper into a nested object.' },
    ]),
];
