/** Tesseract language packs offered on KiwiFace, with facts for each tool page. */
export interface OcrLang {
  code: string;
  name: string;
  native: string;
  script: 'latin' | 'cyrillic' | 'greek' | 'arabic' | 'hebrew' | 'devanagari' | 'bengali' | 'gurmukhi' | 'gujarati' | 'tamil' | 'telugu' | 'kannada' | 'malayalam' | 'thai' | 'han' | 'japanese' | 'hangul';
  where: string;
}

export const OCR_LANGS: OcrLang[] = [
  { code: 'eng', name: 'English', native: 'English', script: 'latin', where: 'English is the most common language in printed documents, receipts, books and screenshots worldwide.' },
  { code: 'spa', name: 'Spanish', native: 'Español', script: 'latin', where: 'Spanish is written across Spain and Latin America, so it appears on invoices, forms and textbooks from Mexico to Argentina.' },
  { code: 'fra', name: 'French', native: 'Français', script: 'latin', where: 'French is used in France, Belgium, Switzerland, Quebec and much of West and North Africa, in official forms and literature alike.' },
  { code: 'deu', name: 'German', native: 'Deutsch', script: 'latin', where: 'German appears in documents from Germany, Austria and Switzerland, with its umlauts (ä, ö, ü) and the sharp s (ß).' },
  { code: 'ita', name: 'Italian', native: 'Italiano', script: 'latin', where: 'Italian is used in Italy, Switzerland and San Marino, in contracts, menus, books and university notes.' },
  { code: 'por', name: 'Portuguese', native: 'Português', script: 'latin', where: 'Portuguese is written in Brazil, Portugal, Angola and Mozambique, including accents such as ã, õ and ç.' },
  { code: 'nld', name: 'Dutch', native: 'Nederlands', script: 'latin', where: 'Dutch is used in the Netherlands, Belgium (Flanders) and Suriname, in official letters, manuals and news.' },
  { code: 'pol', name: 'Polish', native: 'Polski', script: 'latin', where: 'Polish uses Latin letters with extra marks such as ą, ę, ł, ś and ż, which general OCR often gets wrong without the Polish model.' },
  { code: 'tur', name: 'Turkish', native: 'Türkçe', script: 'latin', where: 'Turkish includes dotted and dotless i (İ, ı) plus ğ, ş and ç, which the Turkish model reads correctly.' },
  { code: 'vie', name: 'Vietnamese', native: 'Tiếng Việt', script: 'latin', where: 'Vietnamese stacks tone marks on Latin letters, for example ế and ữ, so a dedicated model matters a lot.' },
  { code: 'ind', name: 'Indonesian', native: 'Bahasa Indonesia', script: 'latin', where: 'Indonesian is the national language of Indonesia, written in plain Latin letters on documents, books and signs.' },
  { code: 'msa', name: 'Malay', native: 'Bahasa Melayu', script: 'latin', where: 'Malay is used in Malaysia, Brunei and Singapore, written in Latin letters (Rumi) in nearly all modern print.' },
  { code: 'fil', name: 'Filipino', native: 'Filipino', script: 'latin', where: 'Filipino (Tagalog) is the national language of the Philippines and is often mixed with English in the same document.' },
  { code: 'swa', name: 'Swahili', native: 'Kiswahili', script: 'latin', where: 'Swahili is widely used in Kenya, Tanzania, Uganda and across East Africa in newspapers, schoolbooks and official notices.' },
  { code: 'swe', name: 'Swedish', native: 'Svenska', script: 'latin', where: 'Swedish uses the extra letters å, ä and ö, used in Sweden and parts of Finland.' },
  { code: 'ron', name: 'Romanian', native: 'Română', script: 'latin', where: 'Romanian, used in Romania and Moldova, has letters such as ă, â, î, ș and ț.' },
  { code: 'ces', name: 'Czech', native: 'Čeština', script: 'latin', where: 'Czech uses háčeks and accents such as č, ř, š, ž and ů, which the Czech model recognises reliably.' },
  { code: 'hun', name: 'Hungarian', native: 'Magyar', script: 'latin', where: 'Hungarian has long vowels with double accents, ő and ű, that are easy to misread without the Hungarian model.' },
  { code: 'ell', name: 'Greek', native: 'Ελληνικά', script: 'greek', where: 'Greek is written in the Greek alphabet in Greece and Cyprus, and appears in maths and science everywhere.' },
  { code: 'rus', name: 'Russian', native: 'Русский', script: 'cyrillic', where: 'Russian is written in Cyrillic and is used across Russia, Central Asia and Eastern Europe.' },
  { code: 'ukr', name: 'Ukrainian', native: 'Українська', script: 'cyrillic', where: 'Ukrainian uses Cyrillic with its own letters such as і, ї, є and ґ, which differ from Russian.' },
  { code: 'ara', name: 'Arabic', native: 'العربية', script: 'arabic', where: 'Arabic is written right to left with letters that join together, across the Middle East and North Africa.' },
  { code: 'fas', name: 'Persian', native: 'فارسی', script: 'arabic', where: 'Persian (Farsi) uses an extended Arabic alphabet, written right to left in Iran, Afghanistan (Dari) and Tajik communities.' },
  { code: 'urd', name: 'Urdu', native: 'اردو', script: 'arabic', where: 'Urdu is written right to left in an extended Arabic script in Pakistan and India, often in the slanted Nastaliq style.' },
  { code: 'heb', name: 'Hebrew', native: 'עברית', script: 'hebrew', where: 'Hebrew is written right to left in its own alphabet in Israel and in Jewish texts worldwide.' },
  { code: 'hin', name: 'Hindi', native: 'हिन्दी', script: 'devanagari', where: 'Hindi is written in Devanagari across North and Central India, in government documents, newspapers and textbooks.' },
  { code: 'mar', name: 'Marathi', native: 'मराठी', script: 'devanagari', where: 'Marathi is written in Devanagari and is the main language of Maharashtra, including Mumbai and Pune.' },
  { code: 'nep', name: 'Nepali', native: 'नेपाली', script: 'devanagari', where: 'Nepali is written in Devanagari and is the official language of Nepal.' },
  { code: 'ben', name: 'Bengali', native: 'বাংলা', script: 'bengali', where: 'Bengali (Bangla) is written in the Bengali script in Bangladesh and the Indian state of West Bengal.' },
  { code: 'pan', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'gurmukhi', where: 'Punjabi in India is written in Gurmukhi, the script of Punjab and of Sikh scripture.' },
  { code: 'guj', name: 'Gujarati', native: 'ગુજરાતી', script: 'gujarati', where: 'Gujarati is written in its own script, without the top line of Devanagari, across Gujarat and the Gujarati diaspora.' },
  { code: 'tam', name: 'Tamil', native: 'தமிழ்', script: 'tamil', where: 'Tamil is written in the Tamil script in Tamil Nadu, Sri Lanka, Singapore and Malaysia.' },
  { code: 'tel', name: 'Telugu', native: 'తెలుగు', script: 'telugu', where: 'Telugu has a rounded script used in Andhra Pradesh and Telangana.' },
  { code: 'kan', name: 'Kannada', native: 'ಕನ್ನಡ', script: 'kannada', where: 'Kannada is written in its own rounded script in Karnataka, including Bengaluru.' },
  { code: 'mal', name: 'Malayalam', native: 'മലയാളം', script: 'malayalam', where: 'Malayalam is written in its own script in Kerala and Lakshadweep.' },
  { code: 'tha', name: 'Thai', native: 'ไทย', script: 'thai', where: 'Thai is written without spaces between words, with vowels above, below and around consonants.' },
  { code: 'chi_sim', name: 'Chinese Simplified', native: '简体中文', script: 'han', where: 'Simplified Chinese characters are used in mainland China and Singapore.' },
  { code: 'chi_tra', name: 'Chinese Traditional', native: '繁體中文', script: 'han', where: 'Traditional Chinese characters are used in Taiwan, Hong Kong and Macau, and in many older books.' },
  { code: 'jpn', name: 'Japanese', native: '日本語', script: 'japanese', where: 'Japanese mixes kanji, hiragana and katakana, and is often printed vertically in books and manga.' },
  { code: 'kor', name: 'Korean', native: '한국어', script: 'hangul', where: 'Korean is written in Hangul, whose letters are grouped into square syllable blocks.' },
];

export const SCRIPT_TIP: Record<OcrLang['script'], string> = {
  latin: 'For best results use a sharp photo or scan with the text straight and at least 20 pixels tall. If a page mixes this language with English, also choose English as a second language.',
  cyrillic: 'Cyrillic letters such as с, о and р look like Latin ones, so choosing the right language matters. Add English as a second language when a page mixes both alphabets.',
  greek: 'Greek accents (tonos) are recognised. Pages that mix Greek with English or formulas read better with English added as a second language.',
  arabic: 'The text is returned right to left, with letters in their proper joined order, ready to paste into Word or Google Docs. Printed text works far better than handwriting.',
  hebrew: 'Text is returned in right-to-left order. Vowel points (nikud) are usually dropped; plain printed Hebrew gives the best accuracy.',
  devanagari: 'Conjunct letters and the top line (shirorekha) are handled by the model. Scans at 300 dpi or clear phone photos give the most accurate matras.',
  bengali: 'Bengali conjuncts and vowel signs are recognised. Clear, evenly lit photos give much better results than shadowed ones.',
  gurmukhi: 'Gurmukhi vowel signs above and below letters are recognised. Use a sharp, straight image for the best accuracy.',
  gujarati: 'Gujarati vowel signs and conjuncts are recognised. Make sure the text is in focus and not curved near a book spine.',
  tamil: 'Tamil vowel signs that sit before, after or around consonants are reordered correctly in the output.',
  telugu: 'Telugu round letters and vowel marks are recognised. Clear print at a decent size gives the best results.',
  kannada: 'Kannada letters and vowel signs are recognised. Avoid blurry or very small text for best accuracy.',
  malayalam: 'Both traditional and reformed Malayalam spellings are recognised from clear printed text.',
  thai: 'Thai text has no spaces between words, so the output keeps words joined as printed. Tone marks and vowels are kept.',
  han: 'Each character is recognised separately, so small or low-resolution text suffers. Zoom in or crop to the paragraph you need.',
  japanese: 'Horizontal text works best. For vertical text, rotate the image so lines run left to right, or crop one column at a time.',
  hangul: 'Hangul syllable blocks are recognised as whole characters. Mixed Korean and English pages benefit from adding English.',
};

export const langName = (code: string) => OCR_LANGS.find((l) => l.code === code)?.name ?? code;
export const slugFor = (l: OcrLang) => `${l.name.toLowerCase().replace(/\s+/g, '-')}-ocr`;
