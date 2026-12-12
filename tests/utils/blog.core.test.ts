import { describe, it, expect } from "vitest";
import {
  createPostRouteParams,
  groupPostsByYear,
  resolveImageSrc,
  rewriteMarkdownImageSources,
  sortPostsByDate,
} from "../../src/utils/blog.core.js";
import type { DatedPost } from "../../src/utils/blog.core.js";

const img = { tag: "img" };
const post = (id: string, date: Date) => ({ id, data: { date } });

describe("resolveImageSrc", () => {
  it("prefixes a year directory for a relative link with a ./ prefix", () => {
    expect(resolveImageSrc("./2026-03-31-foo.png", img)).toBe(
      "/assets/images/2026/2026-03-31-foo.png"
    );
  });

  it("prefixes a year directory for a relative link without a ./ prefix", () => {
    expect(resolveImageSrc("2026-06-26-afdp1228.jpg", img)).toBe(
      "/assets/images/2026/2026-06-26-afdp1228.jpg"
    );
  });

  it("leaves an absolute URL untouched", () => {
    expect(
      resolveImageSrc("https://faasandfurious.com/pages/family-tensions.png", img)
    ).toBe("https://faasandfurious.com/pages/family-tensions.png");
  });

  it("leaves a data URI untouched", () => {
    expect(resolveImageSrc("data:image/png;base64,iVBORw0KGgo=", img)).toBe(
      "data:image/png;base64,iVBORw0KGgo="
    );
  });

  it("does not add a year directory when the file name has no leading year", () => {
    expect(resolveImageSrc("./logo.svg", img)).toBe("/assets/images/logo.svg");
  });

  it("leaves non-image links untouched", () => {
    expect(resolveImageSrc("./2026-03-31-foo.png", { tag: "a" })).toBe(
      "./2026-03-31-foo.png"
    );
  });

  it("leaves the link untouched when there is no token", () => {
    expect(resolveImageSrc("./2026-03-31-foo.png", undefined)).toBe(
      "./2026-03-31-foo.png"
    );
  });
});

describe("rewriteMarkdownImageSources", () => {
  it("rewrites a relative image source while leaving its alt text intact", () => {
    expect(rewriteMarkdownImageSources("![the alt](./2026-03-31-foo.png)")).toBe(
      "![the alt](/assets/images/2026/2026-03-31-foo.png)"
    );
  });

  it("rewrites the image but not the surrounding link target", () => {
    expect(
      rewriteMarkdownImageSources(
        "[![afdp1228](2026-06-26-afdp1228.jpg)](https://adamfairhead.com/p1228/)"
      )
    ).toBe(
      "[![afdp1228](/assets/images/2026/2026-06-26-afdp1228.jpg)](https://adamfairhead.com/p1228/)"
    );
  });

  it("leaves an absolute image source untouched", () => {
    const markdown = "![family](https://faasandfurious.com/pages/family-tensions.png)";
    expect(rewriteMarkdownImageSources(markdown)).toBe(markdown);
  });

  it("preserves an image title alongside the rewritten source", () => {
    expect(
      rewriteMarkdownImageSources('![alt](./2026-03-31-foo.png "a title")')
    ).toBe('![alt](/assets/images/2026/2026-03-31-foo.png "a title")');
  });

  it("rewrites every image in a multi-line document", () => {
    const markdown = [
      "# Title",
      "",
      "![one](./2026-03-31-one.png)",
      "",
      "Some prose with a [normal link](./2026-03-31-not-an-image.png).",
      "",
      "![two](2026-06-26-two.jpg)",
    ].join("\n");
    const expected = [
      "# Title",
      "",
      "![one](/assets/images/2026/2026-03-31-one.png)",
      "",
      "Some prose with a [normal link](./2026-03-31-not-an-image.png).",
      "",
      "![two](/assets/images/2026/2026-06-26-two.jpg)",
    ].join("\n");
    expect(rewriteMarkdownImageSources(markdown)).toBe(expected);
  });

  it("leaves a long unterminated image link untouched in linear time", () => {
    const markdown = `![alt](${"a".repeat(100000)}`;
    const start = performance.now();
    expect(rewriteMarkdownImageSources(markdown)).toBe(markdown);
    expect(performance.now() - start).toBeLessThan(500);
  });
});

describe("groupPostsByYear", () => {
  it("returns no group when there is no post", () => {
    expect(groupPostsByYear([])).toEqual([]);
  });

  it("groups posts by year, most recent year and post first", () => {
    const posts = [
      post("2007-a", new Date(2007, 0, 3)),
      post("2026-a", new Date(2026, 1, 7)),
      post("2020-a", new Date(2020, 4, 10)),
      post("2026-b", new Date(2026, 9, 1)),
      post("2007-b", new Date(2007, 10, 30)),
    ];
    expect(
      groupPostsByYear(posts).map(g => ({ year: g.year, ids: g.posts.map(p => p.id) }))
    ).toEqual([
      { year: 2026, ids: ["2026-b", "2026-a"] },
      { year: 2020, ids: ["2020-a"] },
      { year: 2007, ids: ["2007-b", "2007-a"] },
    ]);
  });

  it("splits posts published on either side of New Year", () => {
    const posts = [
      post("new-year", new Date(2021, 0, 1, 0, 0)),
      post("new-year-eve", new Date(2020, 11, 31, 23, 59)),
    ];
    expect(
      groupPostsByYear(posts).map(g => ({ year: g.year, ids: g.posts.map(p => p.id) }))
    ).toEqual([
      { year: 2021, ids: ["new-year"] },
      { year: 2020, ids: ["new-year-eve"] },
    ]);
  });
});

describe("sortPostsByDate", () => {
  it("returns no post when there is no post", () => {
    expect(sortPostsByDate([])).toEqual([]);
  });

  it("sorts posts by date, most recent first", () => {
    const posts = [
      post("2007", new Date(2007, 0, 3)),
      post("2026", new Date(2026, 1, 7)),
      post("2020-evening", new Date(2020, 4, 10, 20, 0)),
      post("2020-morning", new Date(2020, 4, 10, 8, 0)),
    ];
    expect(sortPostsByDate(posts).map(p => p.id)).toEqual(["2026", "2020-evening", "2020-morning", "2007"]);
  });
});

describe.each<{ name: string, orderByDate: (posts: DatedPost[]) => unknown }>([
  { name: "groupPostsByYear", orderByDate: groupPostsByYear },
  { name: "sortPostsByDate", orderByDate: sortPostsByDate },
])("$name", ({ orderByDate }) => {
  it("does not reorder the given posts", () => {
    const posts = [
      post("old", new Date(2007, 0, 3)),
      post("new", new Date(2026, 1, 7)),
    ];
    orderByDate(posts);
    expect(posts.map(p => p.id)).toEqual(["old", "new"]);
  });
});

describe("createPostRouteParams", () => {
  const routablePost = (id: string, category: string, date: Date) => ({ id, data: { category: { id: category }, date } });

  it("builds the route parameters from the category, the date and the file name", () => {
    expect(createPostRouteParams(routablePost("2007/2007-01-03-back-to-business", "software-craftsmanship", new Date(2007, 0, 3)))).toEqual({
      category: "software-craftsmanship",
      year: "2007",
      month: "01",
      day: "03",
      slug: "back-to-business",
    });
  });

  it("keeps two-digit months and days as they are", () => {
    expect(createPostRouteParams(routablePost("2026/2026-10-21-foo", "cat", new Date(2026, 9, 21)))).toMatchObject({
      year: "2026",
      month: "10",
      day: "21",
    });
  });

  it("takes the slug from the file name only, whatever the folder", () => {
    expect(createPostRouteParams(routablePost("2026-03-31-the-benefits", "cat", new Date(2026, 2, 31))).slug).toBe("the-benefits");
  });
});
