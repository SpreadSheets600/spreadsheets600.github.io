import { execSync } from "node:child_process";
import { profile } from "../../data/profile";
import profileNumbers from "../../data/numbers.json";

// The editor saves to the branch it was built from, so a preview never writes to the live site.
const branch = process.env.CF_PAGES_BRANCH || process.env.GITHUB_REF_NAME || execSync("git branch --show-current", { encoding: "utf8" }).trim();

const numbers = Object.entries(profileNumbers).map(([name, fields]) => `          - name: ${name}
            label: ${name}
            widget: object
            fields:
${Object.keys(fields).map((field) => `              - { label: ${field[0].toUpperCase() + field.slice(1)}, name: ${field}, widget: number, value_type: int, min: 0, required: false }`).join("\n")}`).join("\n");

const config = `
backend:
  name: github
  repo: SpreadSheets600/spreadsheets600.github.io
  branch: ${branch}
  base_url: https://sveltia-cms-auth.spreadsheets600.workers.dev
  auth_endpoint: /auth

site_url: ${profile.site}
media_folder: public/uploads
public_folder: /uploads
media_libraries:
  default:
    config:
      slugify_filename: true
      transformations:
        raster_image: { format: webp, quality: 82, width: 1600, height: 1600 }

collections:
  - name: blog
    label: Blog
    label_singular: Post
    folder: src/content/blog
    create: true
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    preview_path: "blog/{{filename}}"
    sortable_fields: { fields: [date, title], default: { field: date, direction: descending } }
    fields:
      - { label: Title, name: title, widget: string }
      - { label: Line under the title, name: quote, widget: string, required: false, hint: "A quote from the post. Without one, the first sentence of the description shows." }
      - { label: Description, name: description, widget: text, required: false, hint: "For search engines and link previews." }
      - { label: Publish date, name: date, widget: datetime, default: "{{now}}" }
      - { label: Draft, name: draft, widget: boolean, default: false, required: false, hint: "Drafts are saved but never shown on the site." }
      - { label: Tags, name: tags, widget: list, required: false }
      - { label: Cover, name: cover, widget: image, required: false, hint: "Without one, the post gets a wallpaper." }
      - { label: Body, name: body, widget: markdown }

  - name: links
    label: Links
    label_singular: Link
    folder: src/content/links
    create: true
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    preview_path: "links/{{filename}}"
    sortable_fields: { fields: [date, title], default: { field: date, direction: descending } }
    fields:
      - { label: Title, name: title, widget: string }
      - { label: URL, name: url, widget: string, pattern: ["^https?://.+", "Start with https://"] }
      - { label: Description, name: description, widget: text, required: false }
      - { label: Publish date, name: date, widget: datetime, default: "{{now}}" }
      - { label: Draft, name: draft, widget: boolean, default: false, required: false }
      - { label: Tags, name: tags, widget: list, required: false }
      - { label: Cover, name: cover, widget: image, required: false, hint: "A picture of the site." }
      - { label: Body, name: body, widget: markdown, required: false }

  - name: prompts
    label: Prompts
    label_singular: Prompt
    folder: src/content/prompts
    create: true
    slug: "{{year}}-{{month}}-{{day}}-{{slug}}"
    preview_path: "prompts/{{filename}}"
    sortable_fields: { fields: [date, title], default: { field: date, direction: descending } }
    fields:
      - { label: Title, name: title, widget: string }
      - { label: Description, name: description, widget: text, required: false }
      - { label: Publish date, name: date, widget: datetime, default: "{{now}}" }
      - { label: Draft, name: draft, widget: boolean, default: false, required: false }
      - { label: Tags, name: tags, widget: list, required: false }
      - { label: Prompt, name: body, widget: markdown }

  - name: site
    label: Site
    files:
      - name: friends
        label: Friends
        file: src/data/friends.json
        fields:
          - name: friends
            label: Friends
            label_singular: Friend
            widget: list
            min: 1
            collapsed: true
            summary: "{{name}}"
            hint: "Shown on the guestbook page in this order, so move them around to change it. The first one is picked when the page opens."
            fields:
              - { label: Name, name: name, widget: string }
              - { label: Class, name: kind, widget: string, hint: "Like in a game, such as Linux Wizard." }
              - { label: About them, name: says, widget: string, hint: "One line." }
              - { label: GitHub username, name: github, widget: string, pattern: ["^[A-Za-z0-9-]+$", "Only the username, not the link"], hint: "Their photo comes from here, and changes when they change it." }
              - { label: Website, name: url, widget: string, pattern: ["^https?://.+", "Start with https://"] }
      - name: numbers
        label: Profile Numbers
        file: src/data/numbers.json
        description: "Shown when someone points at a profile on the Connect page. Empty ones stay hidden. The other profiles update by themselves."
        fields:
${numbers}`;

export const GET = () => new Response(config);
