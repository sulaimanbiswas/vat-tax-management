import { z } from "zod";
import MarkdownIt from "markdown-it";
import { escapeHtml } from "@/lib/escape-html";

export const mushakEmailTokens = {
  "supplier.name": "Supplier name",
  "supplier.email": "Supplier email",
  "supplier.bin": "Supplier BIN",
  "supplier.address": "Supplier address",
  "company.name": "Company name",
  "company.bin": "Company BIN",
  "company.address": "Company address",
  "certificate.number": "Certificate number",
} as const;

export type MushakEmailToken = keyof typeof mushakEmailTokens;

const isKnownToken = (token: string): token is MushakEmailToken =>
  Object.hasOwn(mushakEmailTokens, token);

const tokenPattern = /\{\{([^{}]*)\}\}/g;

const validateTokens = (value: string, context: z.RefinementCtx) => {
  const remainder = value.replace(tokenPattern, (_, token: string) => {
    if (!isKnownToken(token)) {
      context.addIssue({
        code: "custom",
        message: `Unknown token: {{${token}}}`,
      });
    }
    return "";
  });
  if (/\{\{|\}\}/.test(remainder)) {
    context.addIssue({
      code: "custom",
      message: "Use the listed tokens with both pairs of braces.",
    });
  }
};

export const mushakEmailTemplateSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, "Enter a subject.")
    .max(250)
    .refine(
      (value) => !/[\r\n]/.test(value),
      "The subject must be on one line.",
    )
    .superRefine(validateTokens),
  body: z
    .string()
    .trim()
    .min(1, "Enter a message.")
    .max(10000)
    .superRefine(validateTokens),
  bodyFormat: z.enum(["plain", "markdown"]).optional(),
});

export type MushakEmailTemplate = z.infer<typeof mushakEmailTemplateSchema>;

export const defaultMushakEmailTemplate: MushakEmailTemplate = {
  subject: "Mushak 6.6 · {{certificate.number}}",
  body: "Please find attached your Mushak 6.6 certificate {{certificate.number}}.",
  bodyFormat: "markdown",
};

const htmlText = (value: string) =>
  escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");

const markdown = new MarkdownIt({ html: false, breaks: true }).disable([
  "image",
  "code",
  "fence",
  "backticks",
]);
markdown.validateLink = (url) => /^(https?:\/\/|mailto:)/i.test(url);
markdown.renderer.rules.text = (tokens, index, _options, env) => {
  const fill = env?.fill as ((text: string) => string) | undefined;
  const text = tokens[index].content;
  return htmlText(fill ? fill(text) : text);
};
markdown.renderer.rules.link_open = (
  tokens,
  index,
  options,
  _env,
  renderer,
) => {
  tokens[index].attrSet("target", "_blank");
  tokens[index].attrSet("rel", "noopener noreferrer");
  return renderer.renderToken(tokens, index, options);
};

export function renderMushakEmail(
  template: MushakEmailTemplate,
  values: Record<MushakEmailToken, unknown>,
) {
  const fill = (value: string) =>
    value.replace(tokenPattern, (match, token: string) => {
      if (!isKnownToken(token)) return match;
      const replacement = values[token];
      return typeof replacement === "string" ? replacement : "";
    });
  const subject = fill(template.subject)
    .replace(/[\r\n]+/g, " ")
    .trim();
  const body = fill(template.body).trim();
  const html =
    body &&
    (template.bodyFormat === "markdown"
      ? markdown.render(template.body, { fill }).trim()
      : `<p>${htmlText(body)}</p>`);
  return {
    subject: subject || fill(defaultMushakEmailTemplate.subject),
    html: html || `<p>${htmlText(fill(defaultMushakEmailTemplate.body))}</p>`,
  };
}
