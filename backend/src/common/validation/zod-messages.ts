import z from 'zod';

type RawIssue = z.core.$ZodRawIssue;
type SizeIssue = z.core.$ZodRawIssue<
  z.core.$ZodIssueTooSmall | z.core.$ZodIssueTooBig
>;

const REQUIRED = 'This field is required.';

const TYPE_MESSAGES: Record<string, string> = {
  string: 'Must be text.',
  number: 'Must be a number.',
  int: 'Must be a whole number.',
  bigint: 'Must be a whole number.',
  boolean: 'Must be true or false.',
  date: 'Must be a valid date.',
  array: 'Must be a list.',
  object: 'Must be an object.',
};

const FORMAT_MESSAGES: Record<string, string> = {
  email: 'Enter a valid email address.',
  url: 'Enter a valid URL.',
  uuid: 'Must be a valid UUID.',
  date: 'Enter a valid date (YYYY-MM-DD).',
  datetime: 'Enter a valid date and time (ISO 8601).',
  time: 'Enter a valid time.',
  regex: 'Invalid format.',
};

const isMissing = (input: unknown) => input === undefined || input === null;

const count = (amount: number | bigint, noun: string) =>
  `${amount} ${noun}${Number(amount) === 1 ? '' : 's'}`;

function sizeMessage(
  issue: SizeIssue,
  limit: number | bigint,
  bound: 'min' | 'max',
): string | undefined {
  const isMin = bound === 'min';
  const quantity = issue.exact ? 'exactly' : isMin ? 'at least' : 'at most';

  switch (issue.origin) {
    case 'string':
      return isMin && issue.input === '' && Number(limit) === 1
        ? REQUIRED
        : `Use ${quantity} ${count(limit, 'character')}.`;
    case 'array':
    case 'set':
      return `Choose ${quantity} ${count(limit, 'item')}.`;
    case 'number':
    case 'int':
    case 'bigint':
      if (issue.inclusive === false) {
        return `Must be ${isMin ? 'greater' : 'less'} than ${limit}.`;
      }
      return `Must be ${isMin ? 'at least' : 'at most'} ${limit}.`;
    case 'date': {
      const date = new Date(Number(limit)).toISOString();
      return `Must be ${isMin ? 'on or after' : 'on or before'} ${date}.`;
    }
    default:
      return undefined;
  }
}

function formatMessage(
  issue: z.core.$ZodRawIssue<z.core.$ZodStringFormatIssues>,
): string | undefined {
  switch (issue.format) {
    case 'starts_with':
      return `Must start with "${issue.prefix}".`;
    case 'ends_with':
      return `Must end with "${issue.suffix}".`;
    case 'includes':
      return `Must include "${issue.includes}".`;
    default:
      return FORMAT_MESSAGES[issue.format];
  }
}

function defaultMessage(issue: RawIssue): string | undefined {
  switch (issue.code) {
    case 'invalid_type':
      return isMissing(issue.input) ? REQUIRED : TYPE_MESSAGES[issue.expected];
    case 'invalid_value':
      return isMissing(issue.input)
        ? REQUIRED
        : `Must be one of: ${issue.values.map(String).join(', ')}.`;
    case 'too_small':
      return sizeMessage(issue, issue.minimum, 'min');
    case 'too_big':
      return sizeMessage(issue, issue.maximum, 'max');
    case 'invalid_format':
      return formatMessage(
        issue as z.core.$ZodRawIssue<z.core.$ZodStringFormatIssues>,
      );
    case 'not_multiple_of':
      return `Must be a multiple of ${issue.divisor}.`;
    case 'unrecognized_keys':
      return `Unknown fields: ${issue.keys.join(', ')}.`;
    default:
      return undefined;
  }
}

z.config({ customError: defaultMessage });
