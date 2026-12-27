import type { Options } from "docusaurus-plugin-openapi-docs";
import type { SchemaObject } from "docusaurus-plugin-openapi-docs/lib/openapi/types";

// WalletConnect uses JSON-RPC over a session. Keep the OpenAPI schema viewer
// but omit HTTP controls, status codes and synthetic POST routes.
export const walletConnect = {
  specPath: "src/walletconnect-openapi.json",
  outputDir: "docs/sage/walletconnect/",
  infoTemplate: "src/templates/walletconnect-intro.mustache",
  template: "src/templates/walletconnect-method.mustache",
  sidebarOptions: {
    groupPathsBy: "tag",
    sidebarGenerators: {
      createDocItem(item, { basePath }) {
        return { type: "doc", id: `${basePath}/${item.id}`, label: item.title };
      },
    },
  },
  markdownGenerators: {
    createApiPageMD({ api }) {
      const params = api.requestBody?.content["application/json"];
      const result = api.responses["200"].content?.["application/json"];
      if (!params?.schema || !result?.schema) {
        throw new Error(`Missing WalletConnect schema for ${api.operationId}`);
      }

      return [
        api.description,
        "## Parameters",
        renderSchema(params.schema, "request", api.requestBody?.required),
        params.example !== undefined &&
          example("Request", {
            method: api.operationId,
            params: params.example,
          }),
        "## Result",
        renderSchema(result.schema, "response"),
        result.example !== undefined && example("Result", result.example),
      ]
        .filter(Boolean)
        .join("\n\n");
    },
  },
} satisfies Options;

function renderSchema(
  { title: _title, ...schema }: SchemaObject,
  kind: "request" | "response",
  required = false,
) {
  if (schema.properties && Object.keys(schema.properties).length === 0) {
    if (kind === "response") return "Sage returns `{}` on success.";
    return required
      ? "Pass `{}` as `params`."
      : "You can omit `params` or pass `{}`.";
  }
  if (schema.type && Object.keys(schema).length === 1) {
    return `\`${schema.type}\``;
  }

  // The theme labels an anyOf with null as an object and shows forbidden
  // properties (not: {}) as inputs. Adapt only the displayed schema.
  const json = JSON.stringify(schema, (_, field) => {
    if (field?.not && Object.keys(field.not).length === 0) return undefined;
    if (field?.anyOf?.length === 2 && field.anyOf[1].type === "null") {
      return { ...field.anyOf[0], nullable: true };
    }
    return field;
  });
  const viewer = `<div className="walletconnect-schema"><Schema schema={${json}} schemaType="${kind}" /></div>`;
  if (kind === "response") return viewer;
  const instruction = required
    ? "Pass an object as `params`."
    : "You can omit `params`.";
  return `${instruction}\n\n${viewer}`;
}

function example(title: string, value: unknown) {
  return [
    `\`\`\`json title="Example ${title.toLowerCase()}"`,
    JSON.stringify(value, null, 2),
    "```",
  ].join("\n");
}
