import { moreCalcTools } from './more';
import { extraCalcTools } from './extra';
import type { ToolDef } from '../types';

type Def = Omit<ToolDef, 'category' | 'engine' | 'params'> & { calc: string };
const PRIV = 'Results update instantly as you type. Everything is calculated in your browser, so your numbers are never sent anywhere.';
const c = ({ calc, body, ...d }: Def): ToolDef => ({ ...d, category: 'calculator', engine: 'calc', params: { calc }, body: `${body}\n\n${PRIV}` });

export const calcTools: ToolDef[] = [
  c({
    slug: 'percentage-calculator', title: 'Percentage Calculator (X% of Y)', calc: 'percent-of',
    summary: 'Work out X percent of any number instantly, for discounts, tips, commissions, taxes and exam marks.',
    keywords: ['percentage', 'percent of', 'percent', 'what is x percent of y', 'calculate percentage'],
    body: `Finding a percentage of a number is the most common percentage question: 15 percent of a bill, 20 percent of a salary, 8 percent of a price. Enter the percentage and the number, and the answer appears straight away.

The calculation divides the percentage by 100 and multiplies by the number. For example, 20 percent of 150 is 0.20 × 150 = 30. Decimal percentages such as 7.5 percent work too, and so do negative numbers.

For other percentage questions, use What Percent Is X of Y to turn a part into a percentage, or Percentage Change Calculator to find an increase or decrease between two values.`,
    faq: [
      { q: 'How do I calculate a percentage of a number?', a: 'Divide the percentage by 100 and multiply by the number. 20% of 150 = 0.2 × 150 = 30.' },
      { q: 'Can I use decimal percentages?', a: 'Yes. Enter values like 7.5 or 0.25 and the result is exact.' },
    ],
  }),
  c({
    slug: 'what-percent-calculator', title: 'What Percent Is X of Y', calc: 'what-percent',
    summary: 'Find what percentage one number is of another: test scores, progress, market share and budgets.',
    keywords: ['what percent', 'percentage of total', 'x is what percent of y', 'ratio to percent'],
    body: `Use this calculator when you know a part and a whole and want the share as a percentage: 45 correct answers out of 60, 300 dollars spent out of a 1,200 budget, or 18 sales out of 250 visitors.

Enter the part in the first box and the whole in the second. The calculator divides the part by the whole and multiplies by 100. So 30 out of 120 is 30 ÷ 120 × 100 = 25 percent.

The part can be larger than the whole, which gives a result above 100 percent, for example when sales beat a target. The whole cannot be zero, because a share of nothing is undefined.`,
    faq: [
      { q: 'How do I work out what percent one number is of another?', a: 'Divide the first number by the second and multiply by 100. 30 of 120 is 30 ÷ 120 × 100 = 25%.' },
      { q: 'Can the answer be more than 100%?', a: 'Yes, when the first number is bigger than the second, for example 150 of 100 is 150%.' },
    ],
  }),
  c({
    slug: 'percentage-change-calculator', title: 'Percentage Change Calculator', calc: 'percent-change',
    summary: 'Calculate the percentage increase or decrease between two values, such as prices, salaries or stock.',
    keywords: ['percentage change', 'percent increase', 'percent decrease', 'growth rate', 'difference percent'],
    body: `Percentage change shows how much a value has grown or shrunk relative to where it started. It is how price rises, pay increases, weight loss and investment returns are usually reported.

Enter the old value and the new value. The calculator subtracts the old from the new, divides by the old value and multiplies by 100. Going from 80 to 100 is a 25 percent increase, while going from 100 to 80 is a 20 percent decrease. The two are not symmetrical because the starting point differs.

The result also shows the plain difference between the two numbers. The old value cannot be zero, because growth from zero cannot be expressed as a percentage.`,
    faq: [
      { q: 'What is the formula for percentage change?', a: '(new − old) ÷ old × 100. A positive result is an increase and a negative result a decrease.' },
      { q: 'Why is 80 to 100 not the same as 100 to 80?', a: 'Percentage change is measured against the starting value, which is different in each direction: +25% versus −20%.' },
    ],
  }),
  c({
    slug: 'discount-calculator', title: 'Discount Calculator', calc: 'discount',
    summary: 'See the sale price and how much you save with any percent-off discount. Fast, free, no ads in the way.',
    keywords: ['discount', 'sale price', 'percent off', 'savings', 'price after discount', 'coupon'],
    body: `Shop signs say 25 or 40 percent off, but what will you actually pay? Enter the original price and the discount percentage to see the final price and how much money you save.

The sale price is the original price multiplied by (100 − discount) ÷ 100. A 25 percent discount on 80 is 80 × 0.75 = 60, a saving of 20.

To combine two discounts, such as an extra 10 percent off an already reduced price, run the calculator twice: first with the original price, then with the new price and the second discount. Stacked discounts are less than their sum, so 20 percent plus 10 percent is a 28 percent total discount, not 30.`,
    faq: [
      { q: 'How do I calculate a discount?', a: 'Multiply the price by the discount percentage and divide by 100 to get the saving, then subtract it from the price.' },
      { q: 'Is 20% off plus 10% off the same as 30% off?', a: 'No. It is 28% off, because the second discount applies to the already reduced price.' },
    ],
  }),
  c({
    slug: 'tip-calculator', title: 'Tip Calculator', calc: 'tip',
    summary: 'Calculate the tip and split the bill between any number of people. Per-person totals in one glance.',
    keywords: ['tip', 'gratuity', 'split bill', 'restaurant', 'tip per person', 'bill splitter'],
    body: `Splitting a restaurant bill fairly, tip included, is easy to get wrong at the end of a long dinner. Enter the bill, the tip percentage and the number of people, and the calculator shows what each person pays.

You also see the total tip, the total bill and the tip per person. Typical tips in the United States are 15 to 20 percent in restaurants. Many other countries expect around 10 percent or simply rounding up, and some include service in the bill already.

Tip on the amount before tax if you prefer. Enter the pre-tax subtotal as the bill and add the tax yourself afterwards.`,
    faq: [
      { q: 'How much should I tip?', a: 'In US restaurants 15–20% is standard. Elsewhere it varies from nothing to about 10%, so check local custom.' },
      { q: 'How do I split a bill with a tip?', a: 'Enter the bill, the tip percentage and the number of people. The top result is the amount each person pays.' },
    ],
  }),
  c({
    slug: 'sales-tax-calculator', title: 'Sales Tax Calculator', calc: 'sales-tax',
    summary: 'Add sales tax to a price to get the total you will pay. Works with any state, county or city rate.',
    keywords: ['sales tax', 'tax', 'price with tax', 'total cost', 'state tax'],
    body: `US price tags usually exclude sales tax, so the amount at the checkout is higher than the shelf price. Enter the price and your local sales tax rate to see the tax and the total.

Sales tax rates in the US are set by states, counties and cities, and they add up: a state rate of 6 percent plus a local rate of 2.25 percent gives 8.25 percent. Use the combined rate for your location.

The tax is price × rate ÷ 100, and the total is the price plus the tax. For countries that include tax in prices, such as most of Europe, use the VAT calculator instead, which can also remove tax from a price.`,
    faq: [
      { q: 'How do I add sales tax to a price?', a: 'Multiply the price by 1 plus the rate as a decimal. With 8.25% tax, 49.99 × 1.0825 = 54.11.' },
      { q: 'Which rate should I use?', a: 'Use the combined state and local rate for the place where you buy.' },
    ],
  }),
  c({
    slug: 'vat-calculator', title: 'VAT Calculator', calc: 'vat',
    summary: 'Add VAT to a net price or remove VAT from a gross price, at any rate: 20%, 19%, 5% or your own.',
    keywords: ['vat', 'value added tax', 'gst', 'add vat', 'remove vat', 'net gross', 'reverse vat'],
    body: `Value added tax, called GST in some countries, is included in most consumer prices outside the US. Businesses constantly need to add it to quotes or take it out of receipts. This calculator does both.

Enter the amount and the VAT rate, then choose whether the amount excludes VAT (to add it) or already includes it (to remove it). You get the net amount, the VAT and the gross amount.

Removing VAT is not the same as subtracting the rate. To get the net from a gross price with 20 percent VAT, divide by 1.2: 120 becomes 100, not 96. Common rates are 20 percent in the UK, 19 percent in Germany, 10 percent GST in Australia, and reduced rates such as 5 percent on some goods.`,
    faq: [
      { q: 'How do I remove VAT from a price?', a: 'Divide the gross price by 1 plus the rate. With 20% VAT, 120 ÷ 1.2 = 100 net.' },
      { q: 'Why not just subtract 20%?', a: 'VAT was added to the net price, so 20% of 120 is more than the VAT included. Dividing by 1.2 gives the correct net.' },
    ],
  }),
  c({
    slug: 'bmi-calculator', title: 'BMI Calculator', calc: 'bmi',
    summary: 'Calculate your body mass index in metric or US units, see your category and a healthy weight range.',
    keywords: ['bmi', 'body mass index', 'healthy weight', 'overweight', 'obesity', 'weight height'],
    body: `Body mass index compares your weight to your height and is the standard first check for whether weight may affect health. Choose metric or US units, enter your weight and height, and your BMI appears with its category.

BMI is weight in kilograms divided by height in meters squared. The World Health Organization categories for adults are: under 18.5 underweight, 18.5 to 24.9 healthy weight, 25 to 29.9 overweight, and 30 or more obesity. The calculator also shows the weight range that counts as healthy for your height.

BMI is a screening tool, not a diagnosis. It does not distinguish muscle from fat, so athletes can score high, and different cut-offs are used for children and for some ethnic groups. Talk to a doctor about your own health.`,
    faq: [
      { q: 'What is a healthy BMI?', a: 'For adults, 18.5 to 24.9 is classed as a healthy weight by the WHO.' },
      { q: 'Is BMI accurate for athletes?', a: 'Not always. Muscle is heavy, so very muscular people can have a high BMI without excess fat.' },
    ],
  }),
  c({
    slug: 'calorie-calculator', title: 'Calorie Calculator (BMR & TDEE)', calc: 'bmr',
    summary: 'Estimate the calories you burn each day from your age, sex, size and activity, using Mifflin-St Jeor.',
    keywords: ['calories', 'bmr', 'tdee', 'maintenance calories', 'calorie deficit', 'mifflin st jeor', 'weight loss'],
    body: `How many calories do you need each day? This calculator estimates your basal metabolic rate (BMR), the energy your body uses at complete rest, and your total daily energy expenditure (TDEE), which includes activity.

It uses the Mifflin-St Jeor equation, which research has found to be the most accurate simple formula for most adults. Enter your sex, age, weight in kilograms, height in centimeters and a typical activity level. The top result is roughly how many kilocalories keep your weight stable.

Eating about 500 kcal a day below that figure tends to lose about half a kilogram (one pound) a week. These are estimates: real needs vary by a few hundred calories, so adjust based on how your weight actually changes over a few weeks.`,
    faq: [
      { q: 'What is the difference between BMR and TDEE?', a: 'BMR is the energy used at complete rest. TDEE adds everything you do in a day, so it is always higher.' },
      { q: 'How accurate is this?', a: 'Mifflin-St Jeor is usually within about 10% for most adults. Use it as a starting point.' },
    ],
  }),
  c({
    slug: 'age-calculator', title: 'Age Calculator', calc: 'age',
    summary: 'Calculate exact age in years, months and days from a date of birth, plus days until the next birthday.',
    keywords: ['age', 'how old am i', 'date of birth', 'birthday', 'age in days', 'exact age'],
    body: `Forms, visas and eligibility checks often need your exact age on a particular date. Enter a date of birth and the calculator shows the age in years, months and days, today or on any date you choose.

You also see the total number of days and weeks lived, how many days remain until the next birthday and which weekday that falls on, and the weekday of birth. People born on 29 February celebrate on 28 February in non-leap years.

Months are counted on the calendar, so 31 January to 1 March is one month and one day. All dates are handled as calendar days, so time zones and daylight saving never shift the answer.`,
    faq: [
      { q: 'How do I calculate my age on a specific date?', a: 'Enter your date of birth and change "Age on" to the date you need.' },
      { q: 'How is a leap-day birthday handled?', a: 'In years without 29 February, the next birthday is shown as 28 February.' },
    ],
  }),
  c({
    slug: 'date-difference-calculator', title: 'Days Between Dates Calculator', calc: 'date-diff',
    summary: 'Count the days, weeks, months and weekdays between two dates. Great for deadlines and countdowns.',
    keywords: ['days between dates', 'date difference', 'how many days', 'countdown', 'business days', 'weeks between'],
    body: `How many days until a holiday, a wedding or a contract deadline? How long has a project been running? Enter two dates and the calculator counts the time between them.

Results include the number of days, the same span as weeks plus days, as years, months and days, and the number of weekdays from Monday to Friday, useful for working-day deadlines. Public holidays vary by country, so they are not subtracted.

The count excludes the start date and includes the end date, the usual convention for durations. From Monday to the next Monday is 7 days. If the end date is before the start date, the dates are swapped and the result says so.`,
    faq: [
      { q: 'Does the count include both dates?', a: 'It counts from the start date to the end date, so Monday to the following Monday is 7 days. Add one if you need to include both days.' },
      { q: 'Are public holidays excluded from weekdays?', a: 'No. Only Saturdays and Sundays are excluded, because holidays differ by country.' },
    ],
  }),
  c({
    slug: 'add-days-to-date', title: 'Add or Subtract Days from a Date', calc: 'add-days',
    summary: 'Find the date a number of days, weeks, months, years or business days before or after any date.',
    keywords: ['add days', 'subtract days', 'date calculator', 'days from today', 'business days', 'due date'],
    body: `Need to know the date 90 days from today, 6 weeks after a start date, or 10 business days before a deadline? Enter a starting date and a number, choose the unit, and the result date appears with its weekday.

Use a minus sign to go back in time, for example −30 days. Months and years follow the calendar: adding one month to 31 January gives 28 February, or 29 February in a leap year, because February has no 31st. Business days skip Saturdays and Sundays.

This is handy for payment terms, notice periods, warranty end dates, return windows and medication schedules. The ISO date (YYYY-MM-DD) is shown as well, for pasting into spreadsheets and systems.`,
    faq: [
      { q: 'What date is 90 days from today?', a: 'Leave the start date as today, enter 90 and choose Days. The result shows the date and weekday.' },
      { q: 'How are months added to the 31st?', a: 'If the target month is shorter, the result moves to its last day, so 31 January + 1 month = 28 or 29 February.' },
    ],
  }),
  c({
    slug: 'simple-interest-calculator', title: 'Simple Interest Calculator', calc: 'simple-interest',
    summary: 'Calculate simple interest and the total amount from principal, annual rate and time in years.',
    keywords: ['simple interest', 'interest', 'principal', 'rate', 'i = prt', 'loan interest'],
    body: `Simple interest is charged or earned only on the original amount, the principal, never on interest that has already built up. It is used for some car loans, short-term loans, bonds and many school exercises.

The formula is I = P × R × T: principal times the annual rate (as a decimal) times the number of years. 10,000 at 5 percent for 3 years earns 10,000 × 0.05 × 3 = 1,500 in interest, giving a total of 11,500.

For savings accounts and most investments, interest is compounded instead, which grows faster over time. Compare the two by entering the same numbers in the Compound Interest Calculator. For partial years, use decimals, such as 1.5 for eighteen months.`,
    faq: [
      { q: 'What is the simple interest formula?', a: 'Interest = principal × annual rate × years, with the rate as a decimal (5% = 0.05).' },
      { q: 'How is simple interest different from compound interest?', a: 'Simple interest is only paid on the principal. Compound interest is also paid on earlier interest, so it grows faster.' },
    ],
  }),
  c({
    slug: 'compound-interest-calculator', title: 'Compound Interest Calculator', calc: 'compound-interest',
    summary: 'See how savings grow with compound interest and monthly contributions. Choose yearly to daily compounding.',
    keywords: ['compound interest', 'savings', 'investment growth', 'interest on interest', 'monthly contributions'],
    body: `Compound interest is interest on interest: each period's earnings are added to the balance, so the next period earns more. Over long periods it makes a huge difference, which is why starting to save early matters so much.

Enter your initial deposit, the annual interest rate, the number of years and how often interest is compounded. Optionally add a monthly contribution. The calculator shows the final balance, how much you put in and how much came from interest.

For example, 10,000 at 6 percent compounded monthly for 10 years grows to about 18,194. Adding 200 a month makes it about 50,970. Real investments go up and down, so treat the rate as an average, not a promise.`,
    faq: [
      { q: 'Does compounding frequency matter much?', a: 'A little. Monthly compounding beats yearly at the same rate, but the difference is far smaller than the effect of rate and time.' },
      { q: 'When are monthly contributions added?', a: 'At the end of each month, after that month\'s interest.' },
    ],
  }),
  c({
    slug: 'loan-calculator', title: 'Loan Payment Calculator', calc: 'loan',
    summary: 'Calculate the monthly payment, total interest and total cost of any loan from amount, rate and term.',
    keywords: ['loan', 'monthly payment', 'emi', 'personal loan', 'car loan', 'amortization', 'interest cost'],
    body: `Before taking out a personal loan, car loan or student loan, it pays to know what each month will cost and how much interest you pay in total. Enter the amount, the annual interest rate and the term in years.

The calculator uses the standard amortization formula behind fixed-rate loans, also called EMI (equated monthly instalment). Each payment is the same, and early payments are mostly interest while later ones are mostly principal.

The total interest figure is often surprising: a 20,000 loan at 7.5 percent over 5 years costs about 4,045 in interest. A shorter term raises the monthly payment but cuts total interest, and a lower rate helps both. Lender fees are not included.`,
    faq: [
      { q: 'How is the monthly payment calculated?', a: 'With the amortization formula P × r ÷ (1 − (1 + r)^−n), where r is the monthly rate and n the number of payments.' },
      { q: 'Is this the same as an EMI calculator?', a: 'Yes. EMI, equated monthly instalment, is the same fixed monthly payment.' },
    ],
  }),
  c({
    slug: 'mortgage-calculator', title: 'Mortgage Calculator', calc: 'mortgage',
    summary: 'Estimate your monthly mortgage payment from home price, down payment, rate and term, with tax and insurance.',
    keywords: ['mortgage', 'home loan', 'monthly payment', 'down payment', 'house', 'property tax', 'piti'],
    body: `A mortgage is the biggest loan most people take on, so knowing the real monthly cost before you make an offer is essential. Enter the home price, your down payment as a percentage, the interest rate and the term.

The calculator works out the loan amount and the monthly principal and interest using standard fixed-rate amortization. Add yearly property tax and home insurance to see a fuller monthly figure, often called PITI. You also see how much interest you would pay over the whole term.

Putting more down shrinks the loan and the interest. In the US, a down payment under 20 percent usually adds mortgage insurance, which is not included here. Adjustable-rate loans change over time, so use the current rate for an estimate only.`,
    faq: [
      { q: 'What does the monthly payment include?', a: 'Principal and interest, plus property tax and insurance if you enter them. Mortgage insurance and HOA fees are not included.' },
      { q: 'How much does a 15-year mortgage save?', a: 'Try it: change the term from 30 to 15. Payments rise, but total interest usually falls by more than half.' },
    ],
  }),
  c({
    slug: 'average-calculator', title: 'Average Calculator (Mean, Median, Mode)', calc: 'average',
    summary: 'Paste a list of numbers to get the mean, median, mode, sum, count, minimum, maximum and range.',
    keywords: ['average', 'mean', 'median', 'mode', 'range', 'sum', 'statistics'],
    body: `Paste or type a list of numbers, separated by commas, spaces or new lines, and this calculator gives every common summary at once. You can paste a column straight from a spreadsheet.

The mean is the sum divided by the count, the usual "average". The median is the middle value when the numbers are sorted, or the mean of the two middle values when the count is even. It is better than the mean for skewed data such as house prices or salaries. The mode is the value that appears most often, and there can be several, or none if every value is unique.

You also get the sum, the count, the smallest and largest values, and the range between them.`,
    faq: [
      { q: 'What is the difference between mean and median?', a: 'The mean adds everything and divides by the count. The median is the middle value, which one extreme number cannot pull away.' },
      { q: 'Can I paste numbers from Excel?', a: 'Yes. Copy a column or row and paste it. Line breaks and tabs are accepted as separators.' },
    ],
  }),
  c({
    slug: 'standard-deviation-calculator', title: 'Standard Deviation Calculator', calc: 'stdev',
    summary: 'Calculate sample and population standard deviation and variance for a list of numbers.',
    keywords: ['standard deviation', 'variance', 'sigma', 'statistics', 'spread', 'sample', 'population'],
    body: `Standard deviation measures how spread out numbers are around their mean. A small value means the data points are close together, and a large one means they vary widely. It is used in statistics, finance, quality control and science.

Paste your data separated by commas, spaces or new lines. The calculator shows both versions. Use the sample standard deviation (s, dividing by n − 1) when your numbers are a sample from a bigger group, which is the usual case. Use the population standard deviation (σ, dividing by n) when you have every member of the group.

Variance, the square of the standard deviation, is shown for both, along with the mean and the count.`,
    faq: [
      { q: 'Should I use sample or population standard deviation?', a: 'Use sample (n − 1) unless your data includes every member of the whole group you care about.' },
      { q: 'What is variance?', a: 'Variance is the average squared distance from the mean. Its square root is the standard deviation.' },
    ],
  }),
  c({
    slug: 'gcd-lcm-calculator', title: 'GCD and LCM Calculator', calc: 'gcd-lcm',
    summary: 'Find the greatest common divisor and least common multiple of two or more whole numbers.',
    keywords: ['gcd', 'lcm', 'gcf', 'hcf', 'greatest common divisor', 'least common multiple', 'factors'],
    body: `The greatest common divisor (GCD), also called the greatest common factor or highest common factor, is the largest number that divides all your numbers exactly. The least common multiple (LCM) is the smallest number that all of them divide into.

Enter two or more whole numbers. The GCD is found with Euclid's algorithm and the LCM from the GCD, using exact big-integer arithmetic, so even very large numbers give exact answers.

The GCD is used to simplify fractions: 18/30 simplifies by 6 to 3/5. The LCM gives the lowest common denominator when adding fractions, and solves scheduling puzzles such as when two repeating events next happen on the same day.`,
    faq: [
      { q: 'What is the GCD of 12, 18 and 30?', a: '6, the largest number that divides all three exactly. Their LCM is 180.' },
      { q: 'Is GCF the same as GCD?', a: 'Yes. Greatest common factor, highest common factor and greatest common divisor are names for the same thing.' },
    ],
  }),
  c({
    slug: 'decimal-to-fraction-calculator', title: 'Decimal to Fraction Calculator', calc: 'decimal-to-fraction',
    summary: 'Convert a decimal to a simplified fraction and mixed number, plus the closest simple fraction.',
    keywords: ['decimal to fraction', 'fraction', 'simplify', 'mixed number', 'convert decimal'],
    body: `Recipes, measurements and maths homework often need fractions rather than decimals. Enter a decimal and the calculator shows it as an exact fraction in lowest terms, and as a mixed number when it is bigger than one.

The exact fraction comes from the digits you type: 0.375 is 375/1000, which simplifies to 3/8. Rounded inputs like 0.333 give an exact but awkward fraction (333/1000), so the calculator also suggests the closest simple fraction with a denominator up to 100, here 1/3.

Negative decimals work too. For the opposite direction, use the Fraction to Decimal Calculator.`,
    faq: [
      { q: 'How do I convert 0.375 to a fraction?', a: 'Write it as 375/1000 and divide both by their greatest common divisor, 125, to get 3/8.' },
      { q: 'Why does 0.333 not give 1/3?', a: '0.333 is exactly 333/1000. The "closest simple fraction" line shows 1/3 as the likely intended value.' },
    ],
  }),
  c({
    slug: 'fraction-to-decimal-calculator', title: 'Fraction to Decimal Calculator', calc: 'fraction-to-decimal',
    summary: 'Convert any fraction to a decimal and a percentage. Enter the numerator and denominator.',
    keywords: ['fraction to decimal', 'fraction to percent', 'divide', 'numerator', 'denominator'],
    body: `Converting a fraction to a decimal is a single division: the top number (numerator) divided by the bottom number (denominator). 3/8 is 3 ÷ 8 = 0.375. This calculator does the division and also shows the result as a percentage, 37.5 percent.

Enter the numerator and denominator. Improper fractions such as 7/4 give results above 1, and negative numbers are fine. The denominator cannot be zero, since division by zero is undefined.

Some fractions, such as 1/3, become repeating decimals that never end. These are shown to 12 significant digits, plenty for any practical use. To turn a decimal back into a fraction, use the Decimal to Fraction Calculator.`,
    faq: [
      { q: 'How do I convert a fraction to a decimal?', a: 'Divide the numerator by the denominator. 3/8 = 3 ÷ 8 = 0.375.' },
      { q: 'How do I turn a fraction into a percentage?', a: 'Convert it to a decimal and multiply by 100. 3/8 = 0.375 = 37.5%.' },
    ],
  }),
  c({
    slug: 'aspect-ratio-calculator', title: 'Aspect Ratio Calculator', calc: 'aspect-ratio',
    summary: 'Find the aspect ratio of any size (e.g. 1920×1080 = 16:9) and calculate a new height that keeps it.',
    keywords: ['aspect ratio', '16:9', 'resolution', 'resize', 'width height', 'video', 'screen'],
    body: `Aspect ratio is the proportion between width and height. Video is usually 16:9, phone screens about 19.5:9, classic photos 3:2 and Instagram portrait posts 4:5. Keeping the ratio when resizing avoids stretched or squashed images.

Enter a width and height in pixels to see the simplified ratio, such as 1920 × 1080 = 16:9, and the ratio as a decimal. Add a new width and the calculator gives the matching height, so 1920 × 1080 scaled to 1280 wide is 1280 × 720.

The same maths works for any units, including centimeters for prints and inches for screens. To actually resize an image, use the Image Resizer, which keeps the ratio automatically.`,
    faq: [
      { q: 'What aspect ratio is 1920×1080?', a: '16:9, the standard ratio for HD and 4K video and most monitors.' },
      { q: 'How do I keep the aspect ratio when resizing?', a: 'Enter the original size and the new width. The calculator gives the height that keeps the same ratio.' },
    ],
  }),
  c({
    slug: 'profit-margin-calculator', title: 'Profit Margin Calculator', calc: 'margin',
    summary: 'Calculate profit, profit margin and markup from cost and selling price. Know your margins at a glance.',
    keywords: ['profit margin', 'markup', 'gross margin', 'profit', 'pricing', 'cost price'],
    body: `Margin and markup describe the same profit from two angles, and mixing them up is a classic pricing mistake. Enter what an item costs you and what you sell it for, and the calculator shows profit, margin and markup together.

Profit margin is profit divided by the selling price: selling at 50 something that costs 40 is a 20 percent margin. Markup is profit divided by cost: the same sale is a 25 percent markup. Margin can never reach 100 percent, while markup can go far above it.

Retailers usually talk in margins and many manufacturers in markups, so check which one a supplier or investor means before comparing figures.`,
    faq: [
      { q: 'What is the difference between margin and markup?', a: 'Margin is profit as a share of the selling price. Markup is profit as a share of the cost.' },
      { q: 'What markup gives a 50% margin?', a: '100%. Doubling the cost gives a 50% margin.' },
    ],
  }),
  c({
    slug: 'roi-calculator', title: 'ROI Calculator', calc: 'roi',
    summary: 'Calculate return on investment as a percentage, plus the annualized return when you add the years.',
    keywords: ['roi', 'return on investment', 'annualized return', 'investment', 'gain', 'profit percentage'],
    body: `Return on investment (ROI) tells you how much you gained or lost relative to what you put in. It lets you compare a marketing campaign, a stock, a renovation or a piece of equipment on the same scale.

Enter the amount invested and the final value. ROI is (final − invested) ÷ invested × 100, so 5,000 growing to 7,200 is a 44 percent return. Add the number of years to see the annualized return, the steady yearly growth that would give the same result, here about 12.9 percent a year over 3 years.

Annualizing matters: 44 percent over 3 years and 44 percent over 10 years are very different investments. Include all costs, such as fees, in the amount invested.`,
    faq: [
      { q: 'How is ROI calculated?', a: 'ROI = (final value − amount invested) ÷ amount invested × 100.' },
      { q: 'What is annualized return?', a: 'The constant yearly rate that would turn your investment into its final value over the same number of years.' },
    ],
  }),
  c({
    slug: 'cagr-calculator', title: 'CAGR Calculator', calc: 'cagr',
    summary: 'Calculate the compound annual growth rate between a starting and an ending value over any number of years.',
    keywords: ['cagr', 'compound annual growth rate', 'growth rate', 'annual growth', 'investment', 'revenue growth'],
    body: `Compound annual growth rate (CAGR) is the smooth yearly growth rate that takes a value from its start to its end over a period. Investors use it to compare funds, and businesses use it for revenue, users or market size.

Enter the starting value, the ending value and the number of years. The formula is (end ÷ start)^(1 ÷ years) − 1. Growing from 10,000 to 19,000 over 5 years is a CAGR of about 13.7 percent, even if real growth was uneven, such as +30 percent one year and −5 percent the next.

The calculator also shows the total growth over the whole period. Fractional years such as 2.5 are fine. Both values must be positive.`,
    faq: [
      { q: 'What is the CAGR formula?', a: 'CAGR = (ending value ÷ starting value)^(1 ÷ years) − 1.' },
      { q: 'Is CAGR the same as average annual return?', a: 'No. CAGR accounts for compounding, so it is usually lower than the simple average of yearly returns.' },
    ],
  }),
  c({
    slug: 'average-speed-calculator', title: 'Average Speed & Pace Calculator', calc: 'average-speed',
    summary: 'Calculate average speed and running pace from distance and time, in km/h, mph, min/km and min/mile.',
    keywords: ['average speed', 'pace', 'running pace', 'min per km', 'speed distance time', 'marathon'],
    body: `Runners think in pace, minutes per kilometer or mile, while drivers and cyclists think in speed. This calculator gives both from one distance and one time.

Enter the distance in kilometers or miles, then the time in hours, minutes and seconds. Average speed is distance ÷ time, and pace is time ÷ distance. A marathon (42.195 km) in 3 hours 30 minutes is an average of 12.06 km/h, a pace of 4:59 per kilometer or 8:01 per mile.

Use it to plan race splits, check a cycling ride or estimate travel time. Average speed includes every stop, so it is lower than the speed shown while moving.`,
    faq: [
      { q: 'How do I calculate running pace?', a: 'Divide the time by the distance. 50 minutes for 10 km is a pace of 5:00 per km.' },
      { q: 'What pace is a 3:30 marathon?', a: 'About 4:59 per kilometer, or 8:01 per mile.' },
    ],
  }),
  c({
    slug: 'ohms-law-calculator', title: "Ohm's Law Calculator", calc: 'ohms',
    summary: "Find voltage, current or resistance from the other two with Ohm's law (V = I × R), plus power in watts.",
    keywords: ['ohms law', 'voltage', 'current', 'resistance', 'v=ir', 'electronics', 'power watts'],
    body: `Ohm's law links the three basic quantities of an electric circuit: voltage (V) equals current (I) times resistance (R). If you know any two, you can find the third.

Fill in exactly two boxes and leave the one you want empty. The calculator solves for it and also shows the power, P = V × I, in watts. For example, 12 volts across a 6 ohm resistor drives 2 amps and dissipates 24 watts. Check the power rating when choosing resistors.

Use it to choose a current-limiting resistor for an LED, check whether a power supply can drive a load, or work through electronics homework. Enter values in base units (volts, amps, ohms): 20 mA is 0.02 A.`,
    faq: [
      { q: "What is Ohm's law?", a: 'V = I × R: voltage equals current multiplied by resistance.' },
      { q: 'How do I enter milliamps or kilohms?', a: 'Convert to base units first: 20 mA = 0.02 A and 4.7 kΩ = 4700 Ω.' },
    ],
  }),
  c({
    slug: 'pythagorean-theorem-calculator', title: 'Pythagorean Theorem Calculator', calc: 'pythagorean',
    summary: 'Find the missing side of a right triangle from the other two, plus its area and angles.',
    keywords: ['pythagorean theorem', 'hypotenuse', 'right triangle', 'a2 b2 c2', 'triangle side', 'geometry'],
    body: `In a right triangle, the square of the hypotenuse (the longest side, opposite the right angle) equals the sum of the squares of the other two sides: a² + b² = c². Know any two sides and you can find the third.

Enter two sides and leave the missing one empty. To find the hypotenuse, enter a and b. To find a shorter side, enter the hypotenuse and the other side. The calculator also shows the triangle's area and its two acute angles in degrees.

Builders use the 3-4-5 rule to check square corners, and the same maths gives screen diagonals, ladder reach, ramp lengths and straight-line distances on a grid.`,
    faq: [
      { q: 'How do I find the hypotenuse?', a: 'Square both shorter sides, add them and take the square root: √(3² + 4²) = 5.' },
      { q: 'Can I find a shorter side?', a: 'Yes. Enter the hypotenuse and one side. The missing side is √(c² − b²).' },
    ],
  }),
  c({
    slug: 'circle-calculator', title: 'Circle Calculator (Area & Circumference)', calc: 'circle',
    summary: 'Enter a radius, diameter, circumference or area to get all the other circle measurements.',
    keywords: ['circle', 'area of a circle', 'circumference', 'radius', 'diameter', 'pi'],
    body: `Every measurement of a circle follows from any one of the others. Choose whether you know the radius, the diameter, the circumference or the area, enter the value, and get all four.

The formulas are: diameter = 2r, circumference = 2πr and area = πr². Working backwards, the radius is the circumference ÷ 2π or the square root of area ÷ π. A circle with a radius of 5 has a diameter of 10, a circumference of 31.4159 and an area of 78.5398.

Results use the full precision of π and work in any unit: if the radius is in centimeters, the circumference is in centimeters and the area in square centimeters. Handy for pizza comparisons, garden beds, pipes and pool covers.`,
    faq: [
      { q: 'What is the area of a circle?', a: 'Area = π × radius². For a radius of 5, that is about 78.54.' },
      { q: 'How do I find the radius from the circumference?', a: 'Divide the circumference by 2π. Choose "Circumference" in the list and enter it.' },
    ],
  }),
  c({
    slug: 'grade-calculator', title: 'Grade Percentage Calculator', calc: 'grade',
    summary: 'Turn a test score into a percentage and a US letter grade. Enter points scored and points possible.',
    keywords: ['grade', 'test score', 'percentage grade', 'letter grade', 'exam', 'gpa', 'marks'],
    body: `Teachers marking a stack of tests and students checking a result both need the same thing: points scored turned into a percentage and a letter grade. Enter the points earned and the points possible.

The percentage is scored ÷ possible × 100: 43 out of 50 is 86 percent. The letter grade uses the common US scale, where 93 and above is an A, 90 to 92 an A−, 87 to 89 a B+, and so on down to below 60, which is an F.

Schools differ, so check your syllabus if your institution uses a different scale or weights assignments differently. Extra credit can push the percentage above 100.`,
    faq: [
      { q: 'What letter grade is 86%?', a: 'On the common US scale, 86% is a B (83–86).' },
      { q: 'How do I calculate a test percentage?', a: 'Divide the points you scored by the points possible and multiply by 100.' },
    ],
  }),
  c({
    slug: 'fuel-cost-calculator', title: 'Fuel Cost Calculator', calc: 'fuel-cost',
    summary: 'Estimate the fuel cost of a trip from distance, fuel economy and fuel price, in metric or US units.',
    keywords: ['fuel cost', 'gas cost', 'trip cost', 'petrol', 'road trip', 'mpg', 'l/100km'],
    body: `Planning a road trip or splitting travel costs with friends? Enter the distance, your car's fuel economy and the price of fuel to see what the drive will cost.

In metric mode, enter kilometers, liters per 100 km and the price per liter: 350 km at 7 L/100 km uses 24.5 liters. In US mode, enter miles, miles per gallon and the price per gallon. The calculator shows the fuel needed, the one-way cost and the round-trip cost.

Real consumption depends on speed, load, traffic and weather. Highway driving above about 110 km/h (70 mph) noticeably raises fuel use, so round up for a safe budget. Use the Fuel Economy Converter if your car's figure is in a different unit.`,
    faq: [
      { q: 'How do I calculate fuel cost for a trip?', a: 'Fuel needed = distance × consumption ÷ 100 (metric) or distance ÷ mpg (US). Multiply by the fuel price.' },
      { q: 'Where do I find my car\'s fuel economy?', a: 'Check the trip computer, the manual or official ratings, then add 10–20% for real-world driving.' },
    ],
  }),
  c({
    slug: 'unit-price-calculator', title: 'Unit Price Calculator', calc: 'unit-price',
    summary: 'Compare two products by price per unit to see which is the better buy and how much cheaper it is.',
    keywords: ['unit price', 'price per unit', 'better buy', 'compare prices', 'price per kg', 'grocery'],
    body: `Is the big pack really cheaper? Enter the price and quantity of two products and the calculator compares their price per unit and tells you which is the better buy, and by what percentage.

Use any quantity unit, as long as it is the same for both items: grams, milliliters, sheets, tablets or loads. If one is labelled in kilograms and the other in grams, convert first, so 1 kg becomes 1000 g.

Shops sometimes price multipacks higher per unit than single items, and promotions can make smaller sizes cheaper. Checking the unit price is the reliable way to know, and it only takes a few seconds in the aisle.`,
    faq: [
      { q: 'How do I calculate unit price?', a: 'Divide the price by the quantity. 3.49 for 500 g is 0.00698 per gram, or 6.98 per kilogram.' },
      { q: 'Can I compare different units?', a: 'Convert them to the same unit first, for example kilograms to grams, then enter both.' },
    ],
  }),
  c({
    slug: 'time-duration-calculator', title: 'Hours Calculator (Time Duration)', calc: 'time-duration',
    summary: 'Calculate hours and minutes between two times, minus breaks, as h:mm and decimal hours for timesheets.',
    keywords: ['hours calculator', 'time duration', 'timesheet', 'hours worked', 'decimal hours', 'time between'],
    body: `Filling in a timesheet or checking a payslip means working out the time between a start and an end, minus breaks. Enter the start time, end time and any unpaid break, and the calculator shows the duration in hours and minutes and as decimal hours.

Decimal hours are what payroll uses: 7 hours 30 minutes is 7.5 hours, and 7 hours 45 minutes is 7.75 hours. Multiply decimal hours by an hourly rate to get pay.

Shifts that cross midnight work automatically. If the end time is earlier than the start time, the calculator assumes the shift ended the next day, so 22:00 to 06:00 is 8 hours.`,
    faq: [
      { q: 'How do I convert hours and minutes to decimal hours?', a: 'Divide the minutes by 60 and add them to the hours: 7 h 45 min = 7 + 45/60 = 7.75 hours.' },
      { q: 'Does it work for night shifts?', a: 'Yes. An end time earlier than the start time is treated as the next day.' },
    ],
  }),
  ...moreCalcTools,
  ...extraCalcTools,
];
