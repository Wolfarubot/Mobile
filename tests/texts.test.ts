import { describe, expect, it } from 'vitest';
import { editableData, editableTree, englishPlural, fromHtml, plural, pseudo, registerText, TEXT_REGISTRY, tx, txp, txt } from '../src/core/textRegistry';
import { AREAS, EVENTS } from '../src/core/balance';

describe('Text table', () => {
  it('fills placeholders, plurals and markup', () => {
    registerText({ key: 't.one', group: 'T', section: 'T', label: 'L', base: 'Salvaged **{n}** piece{s} in {area}' });
    expect(tx('t.one', { n: 1, area: 'the Woods' })).toBe('Salvaged <b>1</b> piece in the Woods');
    expect(txt('t.one', { n: 3, area: 'X' })).toBe('Salvaged 3 pieces in X');
    registerText({ key: 't.two', group: 'T', section: 'T', label: 'L', base: 'First\nline\n\nSecond {missing}' });
    expect(txp('t.two')).toBe('<p>First<br>line</p><p>Second {missing}</p>');
  });

  it('turns old HTML into the editor markup', () => {
    expect(fromHtml('<p>Tap <b>fast</b>.</p><p>Two<br>lines</p>')).toBe('Tap **fast**.\n\nTwo\nlines');
  });

  it("registers the data's names in place and writes edits onto the objects", () => {
    expect(TEXT_REGISTRY.get('area.forest.name')?.base).toBe(AREAS[0].name);
    expect(TEXT_REGISTRY.get(`event.${EVENTS[0].id}.blurb`)?.text).toBe(EVENTS[0].blurb);
    const obj = { name: 'Old', deep: { names: ['a', 'b'] } };
    editableData('T', 'x', [['o', obj, 'S']], { name: 'Name', 'deep.names.1': 'Second', missing: 'None' });
    expect(TEXT_REGISTRY.has('x.o.name') && TEXT_REGISTRY.has('x.o.deep.names.1') && !TEXT_REGISTRY.has('x.o.missing')).toBe(true);
  });

  it('registers nested data by id, each object once', () => {
    const shared = { name: 'Shared' };
    const tree = { a: [{ id: 'n1', name: 'One', desc: 'First', icon: 'x' }, shared], b: [shared] };
    editableTree('T', 'tr', tree, { name: 'Name', desc: 'Description' });
    expect(TEXT_REGISTRY.get('tr.a.n1.name')?.base).toBe('One');
    expect(TEXT_REGISTRY.get('tr.a.n1.desc')?.base).toBe('First');
    expect(TEXT_REGISTRY.has('tr.a.n1.icon')).toBe(false);
    expect(TEXT_REGISTRY.has('tr.a.1.name') && !TEXT_REGISTRY.has('tr.b.0.name')).toBe(true);
  });

  it('gives names an English plural, and a registered one for the data', () => {
    expect(['Green Slime', 'Staff', 'Succubus', 'Harpy', 'Boots', 'Witch'].map(englishPlural)).toEqual(['Green Slimes', 'Staves', 'Succubi', 'Harpies', 'Boots', 'Witches']);
    expect(plural('Unknown Thing')).toBe('Unknown Things');
    expect(TEXT_REGISTRY.has('plural.monster.greenSlime.name')).toBe(true);
    expect(plural(TEXT_REGISTRY.get('monster.greenSlime.name')!.text)).toBe(txt('plural.monster.greenSlime.name'));
  });

  it('marks pseudo text, keeping placeholders and markup', () => {
    expect(pseudo('Slay {n} <b>monsters</b>')).toBe('[Šláy {n} <b>móñštéŕš</b>]');
  });
});
