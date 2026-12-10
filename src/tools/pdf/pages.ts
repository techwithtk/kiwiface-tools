import { pdf, PRIVATE } from './helpers';
import type { ToolDef } from '../types';

export const pageTools: ToolDef[] = [
  pdf({
    slug: 'merge-pdf',
    title: 'Merge PDF',
    params: { op: 'merge' },
    summary: 'Combine several PDFs into one file in the order you choose. Free, private, no upload, no watermark.',
    keywords: ['merge', 'combine', 'join', 'append', 'pdf merger', 'unite'],
    body: `Merging PDFs is the quickest way to send one tidy file instead of a pile of attachments: a contract with its annexes, scanned receipts for an expense claim, or chapters of a report written by different people.

Add two or more PDFs, put them in the right order with the up and down arrows, then click Merge. Every page from every file is copied as it is, so text stays selectable, links keep working and the quality does not drop. The merged file is named merged.pdf and downloads straight away.

There is no limit on the number of files and no watermark on the result. Very large merges depend on your device's memory, because the work happens on your computer rather than on a server.

${PRIVATE}`,
    faq: [
      { q: 'How do I change the order of the PDFs?', a: 'Use the ↑ and ↓ buttons next to each file. The files are merged from top to bottom.' },
      { q: 'Will merging reduce quality?', a: 'No. Pages are copied exactly as they are, without re-compressing text or images.' },
      { q: 'Can I merge password-protected PDFs?', a: 'Not directly. Remove the password first with the app you used to open the file, then merge it.' },
    ],
  }),
  pdf({
    slug: 'split-pdf',
    title: 'Split PDF',
    params: { op: 'split', mode: 'each', action: 'Split PDF' },
    summary: 'Split a PDF into single pages, every N pages, or custom ranges. Download as separate files or one ZIP.',
    keywords: ['split', 'separate', 'divide', 'break apart', 'pdf splitter', 'cut pdf'],
    body: `Splitting a PDF breaks one long document into smaller files. It is useful when a scanner put many documents into a single file, when a portal only accepts a few pages at a time, or when you want to send someone just one chapter.

Choose one of three ways to split. Every page into its own PDF gives you one file per page. Every N pages cuts the document into equal parts, for example every 2 pages for double-sided forms. By page ranges lets you type groups such as 1-3, 4-10, 11 and get one file for each group.

When the split produces several files, download them one by one or all together as a ZIP archive. Each file is named after the original with its page numbers, so they stay in order. Pages are copied without any loss of quality.

${PRIVATE}`,
    faq: [
      { q: 'How do I split a PDF into separate pages?', a: 'Choose "Every page into its own PDF" and click Split PDF. Download the pages one by one or as a single ZIP.' },
      { q: 'How do I write page ranges?', a: 'Separate files with commas and use a dash for ranges, for example 1-3, 4-6, 7. Each group becomes one PDF.' },
    ],
  }),
  pdf({
    slug: 'extract-pdf-pages',
    title: 'Extract PDF Pages',
    params: { op: 'extract', action: 'Extract pages' },
    summary: 'Pull selected pages out of a PDF into a new file. Click page thumbnails or type ranges like 1-3, 7.',
    keywords: ['extract', 'select pages', 'save pages', 'pdf page extractor', 'copy pages'],
    body: `Extracting pages creates a new PDF that contains only the pages you need, leaving the original untouched. Use it to send the signature page of a contract, keep only the relevant pages of a bank statement, or pull one form out of a long bundle.

After you open a PDF, a thumbnail of every page appears. Click pages to select them, or type the page numbers in the box: commas separate pages and a dash makes a range, so 1-3, 7 keeps pages one to three and page seven. Pages are saved in the order you type them, so 5, 1 puts page five first.

Click Extract pages to download the new PDF. Text, links and images are copied exactly, with no change in quality and no watermark.

${PRIVATE}`,
    faq: [
      { q: 'Can I extract pages in a different order?', a: 'Yes. Type them in the order you want, for example 4, 1-2. The new PDF follows that order.' },
      { q: 'Does this change my original PDF?', a: 'No. A new file is created and your original stays exactly as it was.' },
    ],
  }),
  pdf({
    slug: 'delete-pdf-pages',
    title: 'Delete PDF Pages',
    params: { op: 'delete', action: 'Delete pages' },
    summary: 'Remove unwanted pages from a PDF. Pick pages visually or by number and download the cleaned file.',
    keywords: ['delete', 'remove pages', 'pdf page remover', 'drop pages', 'erase page'],
    body: `Blank scanner pages, cover sheets, adverts and duplicate pages make a PDF longer than it needs to be. This tool removes the pages you choose and saves the rest as a new PDF.

Open the file and click the thumbnails of the pages you want to delete, or type their numbers, such as 2, 5-6. Selected pages are highlighted so you can check before saving. Click Delete pages and the remaining pages are saved in their original order. The tool tells you how many pages were removed and how many are left.

You cannot delete every page, because a PDF needs at least one. Everything else, including text, links and image quality, is kept exactly as it was.

${PRIVATE}`,
    faq: [
      { q: 'How do I delete a blank page from a PDF?', a: 'Open the PDF, click the blank page thumbnail so it is highlighted, then click Delete pages.' },
      { q: 'Can I undo a deletion?', a: 'Your original file is never changed. If you removed the wrong page, open the original again and start over.' },
    ],
  }),
  pdf({
    slug: 'organize-pdf',
    title: 'Organize PDF Pages',
    params: { op: 'organize', action: 'Save new order' },
    summary: 'Reorder, move and remove PDF pages with thumbnails. Rearrange scanned pages into the right order.',
    keywords: ['organize', 'reorder', 'rearrange', 'sort pages', 'move pages', 'page order'],
    body: `Scanned documents often come out in the wrong order, especially double-sided ones. This tool shows every page as a thumbnail so you can put them back in the right order before sharing the file.

Use the ← and → arrows under each page to move it earlier or later, and ✕ to drop a page you do not need. Reverse order flips the whole document, which fixes a stack that was scanned back to front. Reset brings back the original order if you get lost.

When the thumbnails look right, click Save new order to download the rearranged PDF. Pages are copied without changes, so text stays sharp and searchable.

${PRIVATE}`,
    faq: [
      { q: 'How do I move a page to a different position?', a: 'Click the ← or → arrow under the page. Each click moves it one place.' },
      { q: 'Can I also remove pages here?', a: 'Yes. Click ✕ under any page you want to drop. At least one page must remain.' },
    ],
  }),
  pdf({
    slug: 'reverse-pdf',
    title: 'Reverse PDF Page Order',
    params: { op: 'reverse', action: 'Reverse pages' },
    summary: 'Flip the page order of a PDF so the last page comes first. Fixes documents scanned back to front.',
    keywords: ['reverse', 'flip order', 'backwards', 'invert order', 'last page first'],
    body: `Sheet feeders and phone scanning apps sometimes produce a PDF that runs from the last page to the first. Reversing the page order fixes it in one click, without having to drag pages around one by one.

Open the PDF and click Reverse pages. Page one becomes the last page, the last page becomes page one, and everything in between is flipped. The new file downloads immediately with -reversed added to its name.

Nothing else changes: text, images, links and page sizes are copied as they are. If you need a more specific order than a simple flip, use Organize PDF Pages to move individual pages.

${PRIVATE}`,
    faq: [
      { q: 'Why is my scanned PDF in reverse order?', a: 'Many sheet feeders scan the top of the stack first, which can be the last page. Reversing the PDF fixes it.' },
      { q: 'Does reversing rotate the pages?', a: 'No. Only the order changes. Use Rotate PDF if pages are upside down.' },
    ],
  }),
  pdf({
    slug: 'rotate-pdf',
    title: 'Rotate PDF',
    params: { op: 'rotate', angle: 90, action: 'Rotate' },
    summary: 'Rotate all or selected PDF pages by 90 or 180 degrees and save permanently. Free and private.',
    keywords: ['rotate', 'turn', 'sideways', 'upside down', 'landscape', 'portrait', 'orientation'],
    body: `A sideways or upside-down page is annoying to read and looks careless when you send it on. This tool rotates PDF pages and saves the change permanently, so they open the right way in every viewer.

Choose the direction: 90° clockwise, 180° or 90° counter-clockwise. All pages are selected at first. To rotate only some, click the thumbnails or type the pages, such as 2, 4-6. The thumbnails turn as you select, so you can see the result before saving.

Click Rotate to download the fixed PDF. Rotation is stored in the page settings, so text stays selectable and the quality does not change.

${PRIVATE}`,
    faq: [
      { q: 'How do I rotate only one page?', a: 'Click Select all to clear it, type the page number in Pages (for example 3), choose the direction and click Rotate.' },
      { q: 'Is the rotation permanent?', a: 'Yes. The downloaded PDF opens rotated in every PDF reader.' },
    ],
  }),
  pdf({
    slug: 'add-page-numbers-to-pdf',
    title: 'Add Page Numbers to PDF',
    params: { op: 'numbers', action: 'Add page numbers' },
    summary: 'Number the pages of a PDF: choose position, style (1, Page 1 of 10), start number and font size.',
    keywords: ['page numbers', 'numbering', 'paginate', 'footer', 'bates', 'number pages'],
    body: `Page numbers make long documents easier to discuss, print and file. Courts, universities and clients often require them. This tool stamps a number on every page of a PDF.

Choose where the number goes: bottom or top, and left, centre or right. Pick a style: a plain number, 1 / 10, Page 1, or Page 1 of 10. Set the starting number if the document continues from another one, for example start at 5 if four pages come before it. You can also change the font size and the distance from the edge in millimetres.

Click Add page numbers to download the numbered copy. The numbers are added as real text in a neat dark grey, and the rest of the page is unchanged.

${PRIVATE}`,
    faq: [
      { q: 'Can I start numbering from a number other than 1?', a: 'Yes. Set "Start at" to any number. The first page gets that number and the rest follow.' },
      { q: 'Can I put "Page 1 of 10" on each page?', a: 'Yes. Choose "Page 1 of 10" under Format. The total is worked out for you.' },
    ],
  }),
  pdf({
    slug: 'watermark-pdf',
    title: 'Watermark PDF',
    params: { op: 'watermark', action: 'Add watermark' },
    summary: 'Stamp text like CONFIDENTIAL or DRAFT across every PDF page. Set size, colour, opacity and angle.',
    keywords: ['watermark', 'stamp', 'confidential', 'draft', 'overlay text', 'copy protection'],
    body: `A watermark shows at a glance that a document is a draft, confidential, a copy or a sample. It also discourages people from passing on files as their own. This tool writes your text across the middle of every page.

Type the text, such as CONFIDENTIAL, DRAFT or your company name. Choose the font size, a colour (grey, red, blue or black) and the opacity: around 20 to 30 percent keeps the page readable while the mark stays clear. Diagonal places the text from corner to corner, and turning it off places it straight across the centre.

Click Add watermark to download the stamped PDF. The watermark uses a standard font, so accented Latin letters work, while other scripts are replaced with question marks.

${PRIVATE}`,
    faq: [
      { q: 'Can the watermark be removed?', a: 'It is drawn into the page content, so it cannot be switched off in a viewer, but someone with PDF editing software could remove it.' },
      { q: 'What opacity should I use?', a: 'Twenty to thirty percent is a good balance: clearly visible, while the text underneath stays easy to read.' },
    ],
  }),
  pdf({
    slug: 'edit-pdf-metadata',
    title: 'Edit PDF Metadata',
    params: { op: 'metadata', action: 'Save properties' },
    summary: 'View and change a PDF’s title, author, subject, keywords, creator and producer. No upload needed.',
    keywords: ['metadata', 'properties', 'title', 'author', 'document info', 'pdf properties'],
    body: `Every PDF carries document properties: a title, an author, a subject, keywords and the names of the programs that created it. The title is shown in browser tabs and search results, and the author is visible to anyone who opens the file's properties.

Open a PDF to see its current properties in editable boxes. Change the title to something meaningful, put your own name or your company as the author, and add comma-separated keywords to help people and search engines find the file. Creator and producer record which software made the document. You can change or clear those too.

Click Save properties to download the updated PDF. The pages themselves are not touched.

${PRIVATE}`,
    faq: [
      { q: 'Why does my PDF show the wrong title in the browser tab?', a: 'Browsers show the Title property. Set it here and the tab shows your title instead of the file name or an old title.' },
      { q: 'Does editing metadata change the content?', a: 'No. Only the document properties change. The pages stay exactly the same.' },
    ],
  }),
  pdf({
    slug: 'remove-pdf-metadata',
    title: 'Remove PDF Metadata',
    params: { op: 'strip-metadata', action: 'Remove metadata' },
    summary: 'Strip author, title, software and hidden XMP metadata from a PDF before sharing it. Private.',
    keywords: ['remove metadata', 'strip', 'clean', 'anonymize', 'privacy', 'xmp', 'author'],
    body: `PDFs often reveal more than you intend: the author's full name, the company account that created the file, the software used, and dates that show when it was really written. Journalists, lawyers and job seekers often remove this information before sharing a document.

Open a PDF to see the properties it contains, then click Remove metadata. The tool removes the document information dictionary (title, author, subject, keywords, creator, producer and dates) and the hidden XMP metadata packet that many programs also embed.

The pages, text and images are not changed. Metadata cannot remove names that appear inside the visible content, so check the pages themselves too.

${PRIVATE}`,
    faq: [
      { q: 'What metadata does a PDF contain?', a: 'Usually the title, author, subject, keywords, creating software, producer and creation and modification dates, often duplicated in a hidden XMP block.' },
      { q: 'Is the removal complete?', a: 'Both the information dictionary and the XMP packet are removed. Names written in the page content itself are not changed.' },
    ],
  }),
  pdf({
    slug: 'insert-blank-page-pdf',
    title: 'Insert Blank Pages in PDF',
    params: { op: 'blank', action: 'Insert pages' },
    summary: 'Add one or more blank pages anywhere in a PDF, sized to match. Handy for duplex printing.',
    keywords: ['blank page', 'insert page', 'add page', 'empty page', 'duplex', 'spacer'],
    body: `Blank pages are useful when printing double-sided, so each chapter starts on a right-hand page. They also give space for handwritten notes or a page that will be signed and scanned later.

Open the PDF, enter the page the blank pages should follow (0 puts them at the very start) and how many you need. The new pages take the size of the page next to them, so a blank page in an A4 document is A4 and in a Letter document it is Letter.

Click Insert pages to download the updated PDF. The existing pages are copied without any change in quality.

${PRIVATE}`,
    faq: [
      { q: 'How do I add a blank page at the end of a PDF?', a: 'The page number field starts at the last page, so just click Insert pages.' },
      { q: 'What size are the blank pages?', a: 'The same size as the neighbouring page in your document.' },
    ],
  }),
  pdf({
    slug: 'flatten-pdf',
    title: 'Flatten PDF',
    params: { op: 'flatten', action: 'Flatten' },
    summary: 'Flatten PDF form fields into the page so filled-in answers can no longer be edited.',
    keywords: ['flatten', 'form', 'lock fields', 'fillable', 'non-editable', 'finalize'],
    body: `After filling in a PDF form, the answers stay in editable fields. Anyone who receives the file can change them, and some viewers do not show field contents properly. Flattening turns every field into ordinary page content, so what you see is fixed.

Open a filled-in PDF and click Flatten. The tool reports how many form fields it converted. If the PDF has no fields, it says so and saves the file unchanged.

Flattening is commonly required before submitting forms to government portals and when archiving signed paperwork. Keep a copy of the original if you might need to edit the answers later, because flattening cannot be undone.

${PRIVATE}`,
    faq: [
      { q: 'What does flattening a PDF do?', a: 'It converts fillable form fields and their values into normal page content, so they can no longer be edited.' },
      { q: 'Can I unflatten a PDF?', a: 'No. Keep your original if you might need to change the answers.' },
    ],
  }),
  pdf({
    slug: 'crop-pdf',
    title: 'Crop PDF',
    params: { op: 'crop', action: 'Crop' },
    summary: 'Trim the margins of PDF pages by millimetres on each side. Crop all pages or just some.',
    keywords: ['crop', 'trim', 'margins', 'cut edges', 'whitespace', 'page size'],
    body: `Wide margins waste space on small screens and e-readers, and scans often include dark borders from the scanner lid. Cropping trims the edges of PDF pages so the content fills more of the view.

Enter how many millimetres to remove from the top, right, bottom and left. All pages are selected at first. To crop only some of them, type the pages, for example 1-3. If the margins add up to more than a page's size, the tool stops and tells you which page is too small.

Click Crop to download the result. Cropping changes the visible area of each page. Some editors can still reveal the hidden content, so do not rely on cropping to hide confidential information.

${PRIVATE}`,
    faq: [
      { q: 'Does cropping delete the content outside the area?', a: 'It hides it by changing the page box. To permanently remove sensitive content, use a redaction tool instead.' },
      { q: 'What unit are the margins in?', a: 'Millimetres. 10 mm is about 0.4 inches.' },
    ],
  }),
  pdf({
    slug: 'resize-pdf',
    title: 'Resize PDF Pages',
    params: { op: 'resize', size: 'a4', action: 'Resize pages' },
    summary: 'Scale PDF pages to A4, US Letter, Legal, A3 or A5. Content is fitted and centred, never stretched.',
    keywords: ['resize', 'page size', 'a4', 'letter', 'scale', 'change paper size', 'fit to page'],
    body: `Documents from different countries mix paper sizes: US Letter in North America, A4 almost everywhere else. Mixed sizes print badly and look messy when merged. This tool scales every page to one standard size.

Choose the new size: A4, US Letter, US Legal, A3 or A5. Leave Orientation on Match each page to keep landscape pages landscape, or force portrait or landscape. Each page is scaled to fit and centred, so nothing is stretched or cut off. If the shapes differ, thin white margins are added.

Click Resize pages to download the result. Text and vector graphics stay sharp at any scale. Links and form fields are not carried over to resized pages.

${PRIVATE}`,
    faq: [
      { q: 'How do I convert a Letter PDF to A4?', a: 'Choose A4 as the new page size and click Resize pages. Each page is scaled to fit A4 and centred.' },
      { q: 'Will text become blurry?', a: 'No. Text and vector graphics are scaled, not turned into images, so they stay sharp.' },
    ],
  }),
  pdf({
    slug: 'pdf-info',
    title: 'PDF Page Counter & Info',
    params: { op: 'info' },
    summary: 'Count pages and see a PDF’s page size, version, form fields and hidden properties instantly.',
    keywords: ['page count', 'count pages', 'pdf info', 'pdf properties', 'page size', 'inspect'],
    body: `Need to know how many pages a PDF has before printing, quoting a translation or filling in an upload form? Drop it here and the details appear immediately, without opening a heavy PDF reader.

The tool shows the number of pages, the page sizes (recognising A4, Letter, Legal, A3 and A5, or giving millimetres for anything else), the PDF version, the number of fillable form fields, and the document properties: title, author, subject, keywords, creator and producer.

That last part is a useful privacy check before you send a file, because it shows exactly what names and software the PDF reveals. If you find something you would rather not share, use Remove PDF Metadata.

${PRIVATE}`,
    faq: [
      { q: 'How can I count the pages in a PDF?', a: 'Drop the PDF on this page. The page count appears immediately with the other details.' },
      { q: 'How do I know if a PDF is A4 or Letter?', a: 'The Page size line names the standard size, or shows the exact size in millimetres.' },
    ],
  }),
];
