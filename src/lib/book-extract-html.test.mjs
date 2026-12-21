import assert from 'node:assert/strict';
import test from 'node:test';

import { splitBookExtract } from './book-extract-html.ts';

test('empty, null and undefined input yield no parts', () => {
    const empty = { dateline: null, bodyHtml: '' };
    assert.deepEqual(splitBookExtract(null), empty);
    assert.deepEqual(splitBookExtract(undefined), empty);
    assert.deepEqual(splitBookExtract(''), empty);
    assert.deepEqual(splitBookExtract('   \n\r\n  '), empty);
});

test('plain single paragraph is wrapped in p', () => {
    assert.deepEqual(splitBookExtract('Una sola riga.'), {
        dateline: null,
        bodyHtml: '<p>Una sola riga.</p>',
    });
});

test('plain multi-line text with blank lines and CRLF becomes paragraphs', () => {
    const result = splitBookExtract('  Primo.\r\n\r\n\n  Secondo.  \r\nTerzo.\n');
    assert.deepEqual(result, {
        dateline: null,
        bodyHtml: '<p>Primo.</p><p>Secondo.</p><p>Terzo.</p>',
    });
});

test('br variants split plain text into paragraphs', () => {
    const result = splitBookExtract('Uno<br>Due<br/>Tre<br />Quattro');
    assert.deepEqual(result, {
        dateline: null,
        bodyHtml: '<p>Uno</p><p>Due</p><p>Tre</p><p>Quattro</p>',
    });
});

test('plain italic dateline with i tag is extracted', () => {
    const result = splitBookExtract('<i>Luogo, 1943</i>\nIl racconto inizia qui.');
    assert.deepEqual(result, {
        dateline: 'Luogo, 1943',
        bodyHtml: '<p>Il racconto inizia qui.</p>',
    });
});

test('plain italic dateline with em tag is extracted', () => {
    const result = splitBookExtract('<em>Luogo, 1943</em>\nIl racconto inizia qui.');
    assert.deepEqual(result, {
        dateline: 'Luogo, 1943',
        bodyHtml: '<p>Il racconto inizia qui.</p>',
    });
});

test('an extract that is only an italic line is body, not dateline', () => {
    assert.deepEqual(splitBookExtract('<i>Solo questa riga</i>'), {
        dateline: null,
        bodyHtml: '<p><i>Solo questa riga</i></p>',
    });
});

test('partly italic first line is not a dateline', () => {
    assert.deepEqual(splitBookExtract('<i>Luogo</i> e altro\nSeconda riga'), {
        dateline: null,
        bodyHtml: '<p><i>Luogo</i> e altro</p><p>Seconda riga</p>',
    });
});

test('block mode italic paragraph dateline is extracted', () => {
    const result = splitBookExtract('<p><em>Roma, 1944</em></p><p>Corpo del testo.</p>');
    assert.deepEqual(result, {
        dateline: 'Roma, 1944',
        bodyHtml: '<p>Corpo del testo.</p>',
    });
});

test('block mode HTML without italic opening is returned unchanged', () => {
    const html = '  <p>Primo <strong>forte</strong>.</p><h2>Titolo</h2>  ';
    assert.deepEqual(splitBookExtract(html), {
        dateline: null,
        bodyHtml: '<p>Primo <strong>forte</strong>.</p><h2>Titolo</h2>',
    });
});

test('bare em followed by a block element is extracted as dateline', () => {
    const result = splitBookExtract('<em>Parigi, 1900</em>\n<p>Testo.</p>');
    assert.deepEqual(result, {
        dateline: 'Parigi, 1900',
        bodyHtml: '<p>Testo.</p>',
    });
});

test('real library format: italic with attributes before a paragraph', () => {
    assert.deepEqual(
        splitBookExtract('<i style="float:right">Torino estate del 1923</i>\n<p>Suor Turchese seduta.</p>'),
        { dateline: 'Torino estate del 1923', bodyHtml: '<p>Suor Turchese seduta.</p>' }
    );
});

test('real library format: italic closed by a second opening tag', () => {
    assert.deepEqual(
        splitBookExtract('<i style="float:right">Busto Garolfo, gennaio 1970<i>\n<p>Quella che si presenta.</p>'),
        { dateline: 'Busto Garolfo, gennaio 1970', bodyHtml: '<p>Quella che si presenta.</p>' }
    );
});

test('an extract that is one italic passage stays in the body', () => {
    const parts = splitBookExtract('<i style="float:right">A sua Eminenza, vi invio questa missiva.</i>');
    assert.equal(parts.dateline, null);
    assert.match(parts.bodyHtml, /^<p><i/);
});

test('wrongly closed italic followed by plain lines does not leak into the body', () => {
    assert.deepEqual(
        splitBookExtract('<i style="float:right">Torino, 1923<i>\nSuor Turchese seduta.\nSeconda.'),
        { dateline: 'Torino, 1923', bodyHtml: '<p>Suor Turchese seduta.</p><p>Seconda.</p>' }
    );
});
