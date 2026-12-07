import { MathJaxTexFont } from "@mathjax/mathjax-tex-font/js/svg.js";
import { liteAdaptor } from "@mathjax/src/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "@mathjax/src/js/handlers/html.js";
import { MathML } from "@mathjax/src/js/input/mathml.js";
import { mathjax } from "@mathjax/src/js/mathjax.js";
import { SVG } from "@mathjax/src/js/output/svg.js";
import "@mathjax/src/js/util/asyncLoad/esm.js";
import { load } from "cheerio";

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);

export async function typesetArticleMath(html: string) {
  const $ = load(html, {}, false);
  const document = mathjax.document("", {
    InputJax: new MathML(),
    OutputJax: new SVG({ fontData: MathJaxTexFont, fontCache: "none" })
  });

  for (const element of $("math").toArray()) {
    const math = $(element);
    const display = math.attr("display") === "block" || math.parent().hasClass("equation");
    const output = await document.convertPromise($.xml(element), { display });
    adaptor.setAttribute(output, "aria-hidden", "true");
    // Keep the original, navigable MathML alongside the visual TeX glyphs.
    math.wrap('<span class="visually-hidden"></span>');
    math.parent().before(adaptor.outerHTML(output));
  }
  return $.html();
}
