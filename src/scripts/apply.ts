// Applicants review their answers here. Once the receiving mailbox is verified,
// they can open a draft in their email app. Form copy comes from site.ts.
//
// Errors: nothing is judged while a visitor fills the form in. The first send judges every required
// field; from then on a field is judged again when it is left, and an error clears as soon as the
// field is right. The summary (role="alert") follows: it changes when the problems change and
// clears once every field is right.

type Problem = '' | 'missing' | 'email';
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Field = { id: string; el: Control; check: () => Problem };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function initApply() {
  const form = document.querySelector<HTMLFormElement>('#apply-form');
  const sent = document.querySelector<HTMLElement>('#apply-sent');
  const section = document.getElementById('apply');
  if (!form || !sent || !section) return;
  const d = form.dataset;

  // The button only becomes a submit button here, so without the script nothing can be submitted.
  const button = form.querySelector<HTMLButtonElement>('[data-submit]');
  if (button) button.type = 'submit';

  const control = (id: string) => form.querySelector<Control>(`#f-${id}`)!;
  const value = (id: string) => control(id).value.trim();
  // The visible label text, without its Required or Optional.
  const labelOf = (id: string) => (form.querySelector(`label[for="f-${id}"] > span`)?.textContent ?? '').trim();

  const required: Field[] = [
    { id: 'name', el: control('name'), check: () => (value('name') ? '' : 'missing') },
    { id: 'company', el: control('company'), check: () => (value('company') ? '' : 'missing') },
    { id: 'email', el: control('email'), check: () => (!value('email') ? 'missing' : EMAIL.test(value('email')) ? '' : 'email') },
    { id: 'country', el: control('country'), check: () => (value('country') ? '' : 'missing') },
  ];
  const all = ['name', 'company', 'email', 'country', 'volume', 'message'];

  // ---- Errors ----
  const msg = form.querySelector<HTMLElement>('#apply-msg')!;
  let tried = false;

  const mark = (f: Field): Problem => {
    const problem = f.check();
    const box = f.el.closest<HTMLElement>('.field')!;
    const err = box.querySelector<HTMLElement>('.field__err')!;
    err.textContent = problem === 'email' ? d.fieldEmail! : problem ? d.fieldMissing! : '';
    err.hidden = !problem;
    box.toggleAttribute('data-bad', !!problem);
    if (problem) f.el.setAttribute('aria-invalid', 'true');
    else f.el.removeAttribute('aria-invalid');
    return problem;
  };
  const summary = (problems: Problem[]) =>
    !problems.length ? '' : problems.includes('missing') ? d.missing! : d.badEmail!;
  // Write only a change, so an unchanged message is not read out again on every blur.
  const say = (text: string) => {
    if (msg.textContent !== text) msg.textContent = text;
  };
  const current = () => required.map((f) => f.check()).filter(Boolean);

  for (const f of required) {
    // Left: judged again (after a first send).
    f.el.addEventListener(f.el instanceof HTMLSelectElement ? 'change' : 'blur', () => {
      if (!tried) return;
      mark(f);
      say(summary(current()));
    });
    // Typing: a field that has become right is cleared at once; nothing new is reported while typing.
    if (!(f.el instanceof HTMLSelectElement)) {
      f.el.addEventListener('input', () => {
        if (!tried || f.check()) return;
        mark(f);
        if (!current().length) say('');
      });
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    tried = true;
    const problems = required.map((f) => [f, mark(f)] as const).filter(([, p]) => p);
    if (problems.length) {
      // Cleared first, then written in the next frame, so a second failed send is read out again.
      const text = summary(problems.map(([, p]) => p));
      msg.textContent = '';
      requestAnimationFrame(() => (msg.textContent = text));
      problems[0][0].el.focus();
      return;
    }
    msg.textContent = '';
    showDraft();
  });

  // ---- Application review ----
  const documentPreview = sent.querySelector<HTMLElement>('[data-sent-text]')!;
  const subjectLine = sent.querySelector<HTMLElement>('[data-draft-subject]')!;
  const answerList = sent.querySelector<HTMLDListElement>('[data-draft-answers]')!;
  const status = sent.querySelector<HTMLElement>('[data-status]')!;
  const title = sent.querySelector<HTMLElement>('.sent__h')!;
  let draftText = '';

  // Bring a block to the line where the apply text sticks (nav + 48 px), so the H2 and the block
  // share a cap line, then focus without a second scroll.
  const navHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 64;
  const bring = (block: HTMLElement, focus: HTMLElement) => {
    const top = block.getBoundingClientRect().top;
    const line = navHeight() + 48;
    if (top < line || top > innerHeight * 0.5) scrollTo(0, scrollY + top - line);
    focus.focus({ preventScroll: true });
  };

  const showDraft = () => {
    const subject = `${d.subject}: ${value('company')}`;
    const answers = all.map(id => ({ id, label: labelOf(id), answer: value(id) })).filter(row => row.answer);
    const body = answers.map(row => `${row.label}: ${row.answer}`);
    draftText = [subject, '', ...body].join('\n');
    subjectLine.textContent = subject;
    answerList.replaceChildren(...answers.map(({ id, label, answer }) => {
      const field = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      field.toggleAttribute('data-wide', id === 'volume' || id === 'message');
      term.textContent = label;
      detail.textContent = answer;
      field.append(term, detail);
      return field;
    }));
    status.textContent = '';
    const mail = sent.querySelector<HTMLAnchorElement>('[data-mailto]');
    if (mail && d.email) {
      const lines = body.join('\n').replace(/\r?\n/g, '\r\n');
      mail.href = `mailto:${d.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
    }
    form.hidden = true;
    sent.hidden = false;
    section.setAttribute('aria-labelledby', title.id);
    bring(sent, title);
  };
  const returnToForm = () => {
    sent.hidden = true;
    form.hidden = false;
    status.textContent = '';
    section.setAttribute('aria-labelledby', 'apply-h');
  };

  sent.querySelector('[data-copy]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      status.textContent = '';
      requestAnimationFrame(() => (status.textContent = status.dataset.copied ?? ''));
    } catch {
      // No clipboard: select the text so it can be copied by hand.
      const range = document.createRange();
      range.selectNodeContents(documentPreview);
      const sel = getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  });
  sent.querySelector('[data-mailto]')?.addEventListener('click', () => {
    status.textContent = status.dataset.sentMail ?? '';
  });
  sent.querySelector('[data-change]')?.addEventListener('click', () => {
    returnToForm();
    bring(form, control('name'));
  });

  // ---- A market chosen in Who it is for opens the form with its country set ----
  // Who.astro: <a href="#apply" data-country="Germany">. An empty value (the Nordics: four countries
  // in the list) does not choose for the visitor; it focuses the Country field instead.
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-country]') : null;
    if (!link) return;
    const select = control('country') as HTMLSelectElement;
    const wanted = link.dataset.country ?? '';
    const match = [...select.options].find((o) => o.value && o.value === wanted);
    if (!sent.hidden) returnToForm();
    if (match) {
      select.value = match.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      // After the jump to #apply has landed; focus() then brings the field into view if it is not.
      requestAnimationFrame(() => requestAnimationFrame(() => select.focus()));
    }
  });

  // ---- Any other link to the form ("Apply for a founding seat", step 1 "Apply.") ----
  // The jump scrolls to the section but leaves focus where it was, so a screen reader stays behind and
  // the next Tab starts from the link. Focus moves to the section's heading once the jump has landed,
  // without scrolling again. A pointer click shows no ring (programmatic focus after a click is not
  // focus-visible); a keyboard user sees it on the heading.
  const heading = document.querySelector<HTMLElement>('#apply-h');
  if (heading) {
    heading.tabIndex = -1;
    document.addEventListener('click', (e) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href="#apply"], a[href="/#apply"]') : null;
      if (!link || link.hasAttribute('data-country')) return;
      if (!sent.hidden) returnToForm();
      // Safari shows a focus ring on programmatic focus even after a mouse click; a click (detail > 0)
      // marks the heading quiet until it loses focus. Keyboard activation (detail 0) keeps the ring.
      if (e instanceof MouseEvent && e.detail > 0) {
        heading.dataset.quiet = '';
        heading.addEventListener('blur', () => delete heading.dataset.quiet, { once: true });
      }
      requestAnimationFrame(() => requestAnimationFrame(() => heading.focus({ preventScroll: true })));
    });
  }
}
