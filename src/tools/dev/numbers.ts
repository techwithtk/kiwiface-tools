import { dev, TEXT_FILES } from './helpers';
import type { ToolDef } from '../types';

type Base = 2 | 8 | 10 | 16;

const BASES: Record<Base, { name: string; key: string; desc: string; sample: string; prefix: string; bigPrefix: string }> = {
  2: {
    name: 'binary', key: 'binary', prefix: '0b', bigPrefix: '0b', sample: '101101',
    desc: 'Binary (base 2) uses only the digits 0 and 1. It is how computers store every value, and you meet it in bit flags, subnet masks, hardware registers and low-level debugging.',
  },
  8: {
    name: 'octal', key: 'octal', prefix: '0o', bigPrefix: '0o', sample: '755',
    desc: 'Octal (base 8) uses the digits 0 to 7. Today it mostly appears in Unix file permissions such as 755 and 644, where each digit sets read, write and execute rights for one group of users.',
  },
  10: {
    name: 'decimal', key: 'decimal', prefix: '', bigPrefix: '', sample: '2026',
    desc: 'Decimal (base 10) is the everyday number system with digits 0 to 9, the one people use for counting, prices and most input fields.',
  },
  16: {
    name: 'hexadecimal', key: 'hex', prefix: '0x', bigPrefix: '0x', sample: 'ff8800',
    desc: 'Hexadecimal (base 16) uses 0 to 9 and the letters a to f. Each hex digit is exactly four bits, which is why it is used for memory addresses, colour codes like #ff8800, byte dumps and hash values.',
  },
};

const USAGE: Record<string, string> = {
  '2-10': 'This is the classic exercise in computer science classes, and a daily task when you read bit fields or register values in a debugger.',
  '10-2': 'You need it when setting bit flags, working out subnet masks, or checking which bits of a number are switched on.',
  '16-10': 'It is useful when a log, error code or memory address shows a hex value and you need its ordinary size or count.',
  '10-16': 'Programmers use it to write constants, colour values, byte offsets and protocol fields the way specifications print them.',
  '2-16': 'Hex is a compact way to write long bit patterns, so engineers convert binary to hex to read and share them.',
  '16-2': 'Expanding hex into bits shows exactly which flags, permissions or pixels a value switches on.',
  '8-10': 'It helps you understand Unix permission numbers and values from older systems that print octal.',
  '10-8': 'It is mainly used to build Unix file permission modes such as 644 and 755 from their decimal values.',
  '2-8': 'Each octal digit is three bits, so this is how Unix read, write and execute bits become permission numbers.',
  '8-2': 'Expanding a permission like 755 into bits shows exactly which read, write and execute rights each group has.',
  '16-8': 'It comes up when moving values between tools that print hex and tools that expect octal, such as permission masks.',
  '8-16': 'It is handy when an older system or file format prints octal and your current tool or language works in hex.',
};

function method(from: Base, to: Base): string {
  if (to === 10) return `Multiply each ${BASES[from].name} digit by ${from} raised to the power of its position, counting from 0 on the right, then add the results.`;
  if (from === 10) return `Divide the number by ${to} repeatedly and write down each remainder. Read the remainders from last to first to get the ${BASES[to].name} result.`;
  if ((from === 2 && to === 16) || (from === 16 && to === 2)) return 'Each hex digit equals exactly four binary digits, so group bits in fours from the right, or expand each hex digit into four bits.';
  if ((from === 2 && to === 8) || (from === 8 && to === 2)) return 'Each octal digit equals exactly three binary digits, so group bits in threes from the right, or expand each octal digit into three bits.';
  return 'Go through binary: expand each digit into bits, then regroup the bits for the target base. Each octal digit is three bits and each hex digit is four.';
}

function baseTool(from: Base, to: Base): ToolDef {
  const f = BASES[from], t = BASES[to];
  const result = BigInt(f.bigPrefix + f.sample).toString(to);
  const prefixNote = f.prefix ? `The ${f.prefix} prefix is accepted, ` : 'Commas are not allowed, but ';
  return dev({
    slug: `${f.key}-to-${t.key}`,
    title: `${cap(f.name)} to ${cap(t.name)} Converter`,
    params: { op: 'base-convert', opts: { from, to }, placeholder: f.sample },
    summary: `Convert ${f.name} numbers to ${t.name}, one per line, with exact results for very large values.`,
    keywords: [f.name, t.name, f.key, t.key, 'base', 'convert', 'number system'],
    accepts: TEXT_FILES,
    body: `Converting ${f.name} to ${t.name} by hand is slow and easy to get wrong. ${USAGE[`${from}-${to}`]}

${f.desc} ${t.desc}

For example, ${f.sample} in ${f.name} is ${result} in ${t.name}. Enter one number per line to convert a whole list at once. ${prefixNote}underscores and spaces inside numbers are ignored and negative numbers work too. Large numbers are converted exactly, with no rounding, because the tool uses arbitrary-precision integers rather than floating point.

The conversion runs in your browser as you type, and nothing is sent to a server.`,
    faq: [
      { q: `How do I convert ${f.name} to ${t.name} by hand?`, a: method(from, to) },
      { q: `What is ${f.sample} in ${t.name}?`, a: `${f.sample} in ${f.name} equals ${result} in ${t.name}.` },
    ],
  });
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const PAIRS: [Base, Base][] = [
  [2, 10], [10, 2], [16, 10], [10, 16], [2, 16], [16, 2],
  [8, 10], [10, 8], [2, 8], [8, 2], [16, 8], [8, 16],
];

export const numberTools = PAIRS.map(([a, b]) => baseTool(a, b));
