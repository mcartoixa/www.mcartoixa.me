import { describe, it, expect } from "vitest";
import { createCanonicalUrl } from "../../src/utils/url.js";

describe("createCanonicalUrl", () => {
  it("keeps the root URL as is", () => {
    expect(createCanonicalUrl(new URL("https://www.mcartoixa.me/")).toString()).toBe("https://www.mcartoixa.me/");
  });

  it("adds a trailing slash to directory index pages", () => {
    expect(createCanonicalUrl(new URL("https://www.mcartoixa.me/blog")).toString()).toBe("https://www.mcartoixa.me/blog/");
  });

  it("keeps URLs that already end with a slash as is", () => {
    expect(createCanonicalUrl(new URL("https://www.mcartoixa.me/blog/")).toString()).toBe("https://www.mcartoixa.me/blog/");
  });

  it("keeps .html page URLs as is", () => {
    expect(createCanonicalUrl(new URL("https://www.mcartoixa.me/about/cv.html")).toString()).toBe("https://www.mcartoixa.me/about/cv.html");
    expect(createCanonicalUrl(new URL("https://www.mcartoixa.me/blog/software-craftsmanship/2007/01/03/back-to-business.html")).toString())
      .toBe("https://www.mcartoixa.me/blog/software-craftsmanship/2007/01/03/back-to-business.html");
  });

  it("does not modify the given URL", () => {
    const url = new URL("https://www.mcartoixa.me/blog");
    createCanonicalUrl(url);
    expect(url.toString()).toBe("https://www.mcartoixa.me/blog");
  });
});
