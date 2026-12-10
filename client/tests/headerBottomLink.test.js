const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { transform } = require('next/dist/build/swc');

test('dropdown renders configured links, respects empty overrides and preserves automatic subcategories', async () => {
    const file = path.resolve(__dirname, '../components/HeaderBottomLink.js');
    const result = await transform(fs.readFileSync(file, 'utf8'), {
        filename: file,
        jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'classic' } } },
        module: { type: 'commonjs' }
    });
    const loaded = new Module(file, module);
    loaded.filename = file;
    loaded.paths = Module._nodeModulePaths(path.dirname(file));
    loaded._compile(result.code, file);
    const Component = loaded.exports.default;
    const render = (props) => renderToStaticMarkup(React.createElement(Component, {
        linkId: 1,
        categoryId: 2,
        href: '/category/2',
        title: 'פירות',
        subCategories: [{ category: 2, name: 'פרי & נוסף' }],
        ...props
    }));

    const manual = render({ categoryId: null, href: '/about', subItems: [{ title: 'מותאם', href: '/legal' }] });
    assert.match(manual, /href="\/legal"/);
    assert.match(manual, /מותאם/);
    assert.doesNotMatch(manual, /פרי &amp; נוסף/);
    assert.doesNotMatch(render({ subItems: [] }), /subcategories-menu/);
    const automatic = render({});
    assert.match(automatic, /פרי &amp; נוסף/);
    assert.match(automatic, /subcategory=%D7%A4%D7%A8%D7%99%20%26%20/);
    assert.match(render({ menuImage: '/images/menu-images/exotic-fruits.png?v=2' }), /exotic-fruits\.webp\?v=2/);
    assert.match(render({ menuImage: 'https://example.com/exotic-fruits.png' }), /https:\/\/example\.com\/exotic-fruits\.png/);
    assert.match(render({ menuImage: '/images/menu-images/custom.png' }), /\/images\/menu-images\/custom\.png/);
});
