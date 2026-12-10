import { dev } from './helpers';

export const dataTools = [
  dev({
    slug: 'json-formatter',
    title: 'JSON Formatter',
    params: { op: 'json-format', opts: { indent: 2 }, placeholder: '{"name":"Ana","tags":["a","b"]}', outputExt: '.json' },
    summary: 'Format and pretty-print JSON with clean two-space indentation. Runs in your browser.',
    keywords: ['json', 'pretty print', 'beautify', 'indent', 'prettify'],
    accepts: ['.json', 'application/json'],
    body: `Minified JSON from an API response or a log file is one long line that is almost impossible to read. Paste it here and the formatter rewrites it with two-space indentation, one key per line and nested objects pushed in, so you can see the structure at a glance.

The formatter parses your text with the same JSON parser your browser uses. If the input is not valid JSON, you get the parser's error message instead of output, which usually points to the exact position of a missing comma or quote. That makes it a quick way to find a broken config file too.

Everything happens on your device. You can format API keys, customer records or internal payloads without sending them to anyone. Use Download to save the result as a .json file, or Copy to paste it back into your editor.`,
    faq: [
      { q: 'Does this JSON formatter change my data?', a: 'No. It only changes whitespace. Keys, values and their order stay exactly the same.' },
      { q: 'Why do I get an error instead of formatted JSON?', a: 'The input is not valid JSON. Common causes are trailing commas, single quotes instead of double quotes, and comments, which JSON does not allow.' },
      { q: 'Is there a size limit?', a: 'Files up to 50 MB can be opened. Very large files may take a few seconds on slower devices because all the work happens in your browser.' },
    ],
  }),
  dev({
    slug: 'json-minifier',
    title: 'JSON Minifier',
    params: { op: 'json-minify', placeholder: '{\n  "name": "Ana"\n}', outputExt: '.json' },
    summary: 'Minify JSON by removing all spaces and line breaks to make it as small as possible.',
    keywords: ['json', 'minify', 'compress', 'compact', 'whitespace'],
    accepts: ['.json', 'application/json'],
    body: `Pretty-printed JSON is easy to read but full of spaces and line breaks that add bytes without adding meaning. The JSON minifier strips all of that out and returns the same data on a single line.

Smaller JSON loads faster when you embed it in a web page, store it in a database column or send it in a request body. On a large config file, minifying often cuts the size by a third or more, depending on how deeply the data is nested.

The tool parses your JSON before it rewrites it, so it also acts as a check: if anything is wrong, you see the parser's error instead of broken output. Strings are kept exactly as they are, including any spaces inside them. Your data never leaves this browser tab, so it is safe to use on private payloads.`,
    faq: [
      { q: 'Does minifying JSON lose any data?', a: 'No. Only whitespace between tokens is removed. Every key, value and character inside strings is kept.' },
      { q: 'How do I turn minified JSON back into readable JSON?', a: 'Use the JSON Formatter tool. It adds indentation and line breaks back.' },
    ],
  }),
  dev({
    slug: 'json-validator',
    title: 'JSON Validator',
    params: { op: 'json-validate', placeholder: '{"valid": true}' },
    summary: 'Check whether JSON is valid and see the exact error if it is not.',
    keywords: ['json', 'validate', 'lint', 'check', 'syntax error'],
    accepts: ['.json', 'application/json'],
    body: `A single missing comma can stop an app from starting or make an API reject a request. The JSON validator tells you straight away whether your text is valid JSON. If it is, you see "Valid JSON". If it is not, you see the parser's error message, which names the problem and usually its position.

The most common mistakes it catches are trailing commas after the last item, single-quoted strings, unquoted keys, comments and stray characters pasted from chat apps. These are all allowed in JavaScript but not in strict JSON.

Paste your text or open a .json file. The check runs in your browser as you type, with nothing uploaded, so it works for secrets and private config files. Once your JSON is valid, you can pass it to the formatter or minifier to tidy it up.`,
    faq: [
      { q: 'Are comments allowed in JSON?', a: 'No. Standard JSON does not allow comments. Remove them, or use a format like JSONC or YAML if you need comments.' },
      { q: 'Why is my JSON invalid when it works in JavaScript?', a: 'JavaScript object syntax is looser. JSON requires double-quoted keys and strings and does not allow trailing commas.' },
    ],
  }),
  dev({
    slug: 'json-to-yaml',
    title: 'JSON to YAML Converter',
    params: { op: 'json-to-yaml', placeholder: '{"server":{"port":8080}}', outputExt: '.yaml' },
    summary: 'Convert JSON into clean, readable YAML for config files.',
    keywords: ['json', 'yaml', 'yml', 'convert', 'config', 'kubernetes'],
    accepts: ['.json', 'application/json'],
    body: `Many tools, including Kubernetes, Docker Compose, GitHub Actions and most CI systems, read their configuration as YAML. If your data starts life as JSON, this converter turns it into equivalent YAML in one step.

Objects become indented key: value blocks, arrays become dash lists, and strings are only quoted when YAML needs it, for example when a value looks like a number or a boolean but should stay text. The result is easier to read and edit by hand than the original JSON.

Since YAML is a superset of JSON, the conversion is lossless: converting the output back with the YAML to JSON tool gives you the same data. The work runs locally in your browser, so you can convert files that hold secrets or internal hostnames without uploading them anywhere. Download the result as a .yaml file when you are done.`,
    faq: [
      { q: 'Is YAML the same as JSON?', a: 'They store the same kinds of data. YAML uses indentation instead of braces and is easier to read. Every JSON document is also valid YAML.' },
      { q: 'Will key order be kept?', a: 'Yes. Keys appear in the YAML in the same order as in your JSON.' },
    ],
  }),
  dev({
    slug: 'yaml-to-json',
    title: 'YAML to JSON Converter',
    params: { op: 'yaml-to-json', placeholder: 'server:\n  port: 8080', outputExt: '.json' },
    summary: 'Convert YAML config files into formatted JSON.',
    keywords: ['yaml', 'yml', 'json', 'convert', 'config'],
    accepts: ['.yaml', '.yml'],
    body: `YAML is pleasant to write, but many programs, APIs and validation tools only accept JSON. This converter reads your YAML and returns the same data as formatted JSON with two-space indentation.

It understands the YAML features people actually use: nested maps, lists, multi-line strings, anchors and aliases, and comments, which are dropped because JSON has no place for them. Values like true, 42 and null become real JSON booleans, numbers and nulls.

If the YAML has an indentation problem or another syntax error, you get the parser's message so you can fix the right line. Open a .yaml or .yml file, or paste the text directly. The conversion happens entirely in your browser, which makes it safe for deployment files that contain credentials or internal addresses.`,
    faq: [
      { q: 'What happens to YAML comments?', a: 'They are removed. JSON does not support comments, so there is nowhere to keep them.' },
      { q: 'Why does my YAML fail to convert?', a: 'The most common cause is mixed tabs and spaces or uneven indentation. YAML only allows spaces for indentation.' },
    ],
  }),
  dev({
    slug: 'json-to-csv',
    title: 'JSON to CSV Converter',
    params: { op: 'json-to-csv', placeholder: '[{"name":"Ana","age":30},{"name":"Bo","age":25}]', outputExt: '.csv' },
    summary: 'Turn a JSON array of objects into a CSV file you can open in Excel or Sheets.',
    keywords: ['json', 'csv', 'excel', 'spreadsheet', 'convert', 'export'],
    accepts: ['.json', 'application/json'],
    body: `Spreadsheets are still the fastest way to sort, filter and share data with people who do not write code. This tool takes a JSON array of objects, the shape most APIs return, and turns it into a CSV file that Excel, Google Sheets and Numbers open directly.

Every key that appears in any object becomes a column, so records with missing fields still line up correctly with empty cells. Values that contain commas, quotes or line breaks are quoted and escaped the standard way, and nested objects are written as JSON text inside their cell.

Your input must be an array, such as [{"name":"Ana"}]. If you paste a single object, the tool tells you instead of guessing. Everything runs locally in your browser, so customer lists and exports stay on your machine.`,
    faq: [
      { q: 'What JSON shape does this need?', a: 'An array of objects, like [{"a":1},{"a":2}]. Each object becomes one row.' },
      { q: 'How are nested objects handled?', a: 'They are written into a single cell as JSON text, so no data is lost.' },
      { q: 'Will the CSV open in Excel?', a: 'Yes. Download the .csv file and open it in Excel, Google Sheets or Numbers.' },
    ],
  }),
  dev({
    slug: 'csv-to-json',
    title: 'CSV to JSON Converter',
    params: { op: 'csv-to-json', placeholder: 'name,age\nAna,30\nBo,25', outputExt: '.json' },
    summary: 'Convert CSV or spreadsheet exports into a JSON array of objects.',
    keywords: ['csv', 'json', 'excel', 'spreadsheet', 'convert', 'import'],
    accepts: ['.csv', 'text/csv'],
    body: `When you need spreadsheet data inside an app, a script or an API request, JSON is usually the format you want. This converter reads CSV and returns a JSON array where each row becomes an object and the header row supplies the keys.

The parser follows the CSV rules spreadsheets use: quoted fields can contain commas and line breaks, and doubled quotes inside a field become a single quote. Both Windows and Unix line endings work. Rows with fewer cells than the header get empty strings for the missing values.

All values come out as strings, exactly as they appear in the file, so leading zeros in IDs and postcodes are kept. Export a sheet as CSV from Excel or Google Sheets, open it here and download the JSON. Nothing is uploaded at any point.`,
    faq: [
      { q: 'Does the first row need to be a header?', a: 'Yes. The first row is used for the object keys.' },
      { q: 'Why are numbers in quotes?', a: 'Values are kept as text so things like leading zeros in IDs are not lost. Convert them to numbers in your code if needed.' },
    ],
  }),
  dev({
    slug: 'json-to-xml',
    title: 'JSON to XML Converter',
    params: { op: 'json-to-xml', placeholder: '{"note":{"to":"Ana","body":"Hi"}}', outputExt: '.xml' },
    summary: 'Convert JSON data into indented XML.',
    keywords: ['json', 'xml', 'convert', 'soap'],
    accepts: ['.json', 'application/json'],
    body: `Older enterprise systems, SOAP services, RSS feeds and many government data portals still expect XML. This tool converts JSON into indented XML so you can feed modern data into those systems.

Each JSON key becomes an element, and nested objects become nested elements. Arrays turn into repeated elements with the same name, which is how XML normally represents lists. If your JSON has exactly one top-level key, that key becomes the root element; otherwise everything is wrapped in a <root> element so the result is a single valid XML document.

Keys starting with @_ are written as attributes, which matches the format the XML to JSON tool produces, so you can round-trip data between the two. The conversion runs in your browser and never sends your data to a server.`,
    faq: [
      { q: 'How do I create XML attributes?', a: 'Prefix the key with @_ in your JSON. For example {"item":{"@_id":"7"}} becomes <item id="7">.' },
      { q: 'Why is my output wrapped in <root>?', a: 'XML needs exactly one root element. If your JSON has more than one top-level key or is an array, the tool adds <root> around it.' },
    ],
  }),
  dev({
    slug: 'xml-to-json',
    title: 'XML to JSON Converter',
    params: { op: 'xml-to-json', placeholder: '<note><to>Ana</to></note>', outputExt: '.json' },
    summary: 'Convert XML documents, feeds and SOAP responses into readable JSON.',
    keywords: ['xml', 'json', 'convert', 'rss', 'soap', 'parse'],
    accepts: ['.xml', 'application/xml', 'text/xml'],
    body: `XML is verbose and awkward to work with in JavaScript and most modern languages. This tool parses an XML document and returns the same data as formatted JSON that is far easier to read and use in code.

Elements become keys, repeated elements become arrays, and attributes are kept with an @_ prefix so you can tell them apart from child elements. Numbers and booleans inside elements are turned into real JSON numbers and booleans where that is unambiguous.

It is handy for inspecting RSS and Atom feeds, sitemap files, SOAP responses and exported data from older systems. Paste the XML or open a file. Parsing happens entirely in your browser, so internal documents never leave your device. You can convert the result back with the JSON to XML tool.`,
    faq: [
      { q: 'How are XML attributes shown in JSON?', a: 'As keys starting with @_, for example "@_id": "7".' },
      { q: 'Can it read RSS feeds and sitemaps?', a: 'Yes. Any well-formed XML document works, including RSS, Atom and sitemap.xml files.' },
    ],
  }),
];
