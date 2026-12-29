import json
import shutil
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).parent
OUTPUT = ROOT / "dist"


def load(name):
    return json.loads((ROOT / "content" / name).read_text(encoding="utf-8"))


def main():
    site = load("site.json")
    projects = load("projects.json")
    environment = Environment(
        loader=FileSystemLoader(ROOT / "templates"),
        autoescape=True,
        trim_blocks=True,
        lstrip_blocks=True,
        undefined=StrictUndefined,
    )
    environment.globals.update(site=site, projects=projects)

    def render(template, slug, **context):
        path = "/" if slug == "index" else f"/{slug}"
        html = environment.get_template(template).render(path=path, **context)
        (OUTPUT / f"{slug}.html").write_text(html.strip() + "\n", encoding="utf-8")

    shutil.copytree(ROOT / "static", OUTPUT, dirs_exist_ok=True)

    for page in site["pages"]:
        render(f"{page['slug']}.html", **page)

    for index, project in enumerate(projects):
        render(
            "project.html",
            project["slug"],
            title=f"{project['name']} | {site['name']}",
            description=project["lead"],
            section="Projects",
            project=project,
            next=projects[(index + 1) % len(projects)],
        )

    colours = "\n".join(
        f".{project['slug']} {{\n  --tint: {project['colour']};\n}}\n"
        for project in projects
    )
    (OUTPUT / "colours.css").write_text(colours, encoding="utf-8")

    print(f"Built {len(site['pages']) + len(projects)} pages in {OUTPUT}")


if __name__ == "__main__":
    main()
