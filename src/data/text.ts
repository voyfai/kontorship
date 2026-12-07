// Typographic helpers for copy from site.ts. They never change a word: they only swap a plain space
// for a non-breaking one inside a phrase that must not break (DESIGN.md, Voice: "the&nbsp;big players").
//   nbsp(problem.lead, 'the big', 'call centre', 'That is', 'their strength')

/** Join the words of each phrase with non-breaking spaces. A phrase that is not in the text is a mistake. */
export function nbsp(text: string, ...phrases: string[]): string {
  return phrases.reduce((t, p) => {
    if (!t.includes(p)) throw new Error(`nbsp: "${p}" is not in "${t.slice(0, 60)}"`);
    return t.replace(p, p.replace(/ /g, ' '));
  }, text);
}
