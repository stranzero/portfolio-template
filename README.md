# Portfolio template

A small, fast portfolio site for developers. It's the template behind [samuelcohen.co.uk](https://samuelcohen.co.uk), filled with example content.

It builds to plain HTML, CSS and a little JavaScript. There's no framework, database or tracking.

## Build it

```bash
pip install -r requirements.txt
python build.py
```

The finished site is written to `dist/`.

## Make it yours

- `content/site.json` has your name, contact details, services and skills.
- `content/projects.json` has your projects. Each entry gets a card and its own page.
- `static/img/` has the pictures. Phone screens are 640 × 1385 and wide ones are 1600 × 950. Pictures for smaller projects are 1200 × 750.
- `static/style.css` has the colours, at the top.

## Put it online

Copy `dist/` to any web server. Pages use addresses without `.html`, so in nginx:

```nginx
location / {
    try_files $uri $uri.html $uri/ =404;
}
error_page 404 /404.html;
```

## Credits

The typeface is [Geist](https://vercel.com/font), used under the SIL Open Font License.

## Licence

MIT. Use it for your own site and change whatever you like.
