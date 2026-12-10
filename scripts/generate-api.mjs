import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const configPath = path.join(projectRoot, 'api-sources.json');
const skipMissing = process.argv.includes('--if-available');

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'];

function toCamelCase(str) {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[A-Z]/, (chr) => chr.toLowerCase());
}

function resolveRefName(ref) {
  return ref.split('/').pop();
}

function schemaToTs(schema, indent = '  ') {
  if (!schema) return 'unknown';
  if (schema.$ref) return resolveRefName(schema.$ref);

  let tsType = 'unknown';

  if (Array.isArray(schema.enum) && schema.enum.length > 0) {
    tsType = schema.enum.map((v) => JSON.stringify(v)).join(' | ');
  } else if (schema.oneOf || schema.anyOf) {
    const variants = (schema.oneOf ?? schema.anyOf).map((s) => schemaToTs(s, indent));
    tsType = variants.join(' | ');
  } else if (schema.allOf) {
    const parts = schema.allOf.map((s) => schemaToTs(s, indent));
    tsType = parts.join(' & ');
  } else if (schema.type === 'string') {
    tsType = 'string';
  } else if (schema.type === 'integer' || schema.type === 'number') {
    tsType = 'number';
  } else if (schema.type === 'boolean') {
    tsType = 'boolean';
  } else if (schema.type === 'array') {
    const itemType = schemaToTs(schema.items, indent);
    tsType = itemType.includes('|') ? `(${itemType})[]` : `${itemType}[]`;
  } else if (schema.type === 'object' || schema.properties) {
    const props = schema.properties ?? {};
    const required = new Set(schema.required ?? []);
    const entries = Object.entries(props);
    if (entries.length === 0) {
      if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        tsType = `Record<string, ${schemaToTs(schema.additionalProperties, indent)}>`;
      } else {
        tsType = 'Record<string, unknown>';
      }
    } else {
      const lines = entries.map(([key, propSchema]) => {
        const opt = required.has(key) ? '' : '?';
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
        return `${indent}${safeKey}${opt}: ${schemaToTs(propSchema, indent + '  ')};`;
      });
      tsType = `{\n${lines.join('\n')}\n${indent.slice(2)}}`;
    }
  }

  return schema.nullable ? `${tsType} | null` : tsType;
}

function generateSchemas(spec) {
  const schemas = spec.components?.schemas ?? {};
  const blocks = [];

  for (const [name, schema] of Object.entries(schemas)) {
    if (schema.type === 'object' || schema.properties) {
      const props = schema.properties ?? {};
      const required = new Set(schema.required ?? []);
      const lines = Object.entries(props).map(([key, propSchema]) => {
        const opt = required.has(key) ? '' : '?';
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
        return `  ${safeKey}${opt}: ${schemaToTs(propSchema, '    ')};`;
      });
      blocks.push(`export interface ${name} {\n${lines.join('\n')}\n}`);
    } else {
      blocks.push(`export type ${name} = ${schemaToTs(schema)};`);
    }
  }

  return blocks.join('\n\n');
}

function resolveResponseType(operation) {
  const responses = operation.responses ?? {};
  const successKey = ['200', '201', '202', '204'].find((code) => responses[code]);
  if (!successKey || successKey === '204') return 'void';
  const jsonContent = responses[successKey]?.content?.['application/json'];
  if (!jsonContent?.schema) return 'void';
  return schemaToTs(jsonContent.schema);
}

function resolveRequestBodyType(operation) {
  const jsonContent = operation.requestBody?.content?.['application/json'];
  if (!jsonContent?.schema) return null;
  return schemaToTs(jsonContent.schema);
}

function buildMethod(httpMethod, routePath, operation) {
  const opId = operation.operationId
    ? toCamelCase(operation.operationId)
    : toCamelCase(`${httpMethod}_${routePath.replace(/[/{}-]+/g, '_')}`);

  const params = operation.parameters ?? [];
  const pathParams = params.filter((p) => p.in === 'path');
  const queryParams = params.filter((p) => p.in === 'query');
  const bodyType = resolveRequestBodyType(operation);
  const responseType = resolveResponseType(operation);

  const args = [];
  for (const p of pathParams) {
    args.push(`${toCamelCase(p.name)}: ${schemaToTs(p.schema ?? { type: 'string' })}`);
  }
  if (bodyType) {
    args.push(`body: ${bodyType}`);
  }
  if (queryParams.length > 0) {
    const qProps = queryParams.map((q) => {
      const opt = q.required ? '' : '?';
      return `${toCamelCase(q.name)}${opt}: ${schemaToTs(q.schema ?? { type: 'string' })}`;
    });
    const allOptional = queryParams.every((q) => !q.required);
    args.push(`query${allOptional ? '?' : ''}: { ${qProps.join('; ')} }`);
  }

  // Interpolate path parameters safely
  const normalizedRoute = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
  const interpolatedPath = normalizedRoute.replace(/\{([^}]+)\}/g, (_, paramName) => {
    return `\${encodeURIComponent(String(${toCamelCase(paramName)}))}`;
  });
  const urlExpr = `\`\${this.baseUrl}${interpolatedPath}\``;

  const lines = [];
  if (operation.summary || operation.description) {
    lines.push(`  /** ${operation.summary ?? operation.description} */`);
  }
  lines.push(`  ${opId}(${args.join(', ')}): Observable<${responseType}> {`);

  let hasOptions = false;
  if (queryParams.length > 0) {
    hasOptions = true;
    lines.push(`    let params = new HttpParams();`);
    lines.push(`    if (query) {`);
    for (const q of queryParams) {
      const key = toCamelCase(q.name);
      lines.push(`      if (query.${key} !== undefined && query.${key} !== null) {`);
      lines.push(`        params = params.set(${JSON.stringify(q.name)}, String(query.${key}));`);
      lines.push(`      }`);
    }
    lines.push(`    }`);
  }

  const hasBodyArg = ['post', 'put', 'patch'].includes(httpMethod);
  const callArgs = [urlExpr];
  if (hasBodyArg) {
    callArgs.push(bodyType ? 'body' : 'null');
  }
  if (hasOptions) {
    callArgs.push('{ params }');
  }

  lines.push(`    return this.http.${httpMethod}<${responseType}>(${callArgs.join(', ')});`);
  lines.push(`  }`);

  return {
    code: lines.join('\n'),
    usesHttpParams: queryParams.length > 0,
  };
}

async function loadSpec(specLocation) {
  if (/^https?:\/\//i.test(specLocation)) {
    const res = await fetch(specLocation);
    if (!res.ok) {
      throw new Error(`Failed to fetch OpenAPI spec from ${specLocation} (HTTP ${res.status})`);
    }
    return res.json();
  }

  const resolved = path.resolve(projectRoot, specLocation);
  if (!existsSync(resolved)) {
    if (skipMissing) {
      return null;
    }
    throw new Error(`OpenAPI spec not found: ${resolved}`);
  }
  return JSON.parse(readFileSync(resolved, 'utf8'));
}

function generateServiceFile(serviceConfig, spec) {
  const apiPrefix = `/api/${serviceConfig.name}`;
  const pathKeys = Object.keys(spec.paths ?? {});
  const routesIncludePrefix =
    pathKeys.length > 0 && pathKeys.every((p) => p.startsWith(apiPrefix));

  const serverUrl = spec.servers?.[0]?.url ?? '';
  const isRelativeServer = serverUrl.startsWith('/');
  const baseUrl = routesIncludePrefix
    ? ''
    : (isRelativeServer ? serverUrl : apiPrefix).replace(/\/+$/, '');

  const schemasCode = generateSchemas(spec);
  const methodBlocks = [];
  let usesHttpParams = false;

  for (const [routePath, pathItem] of Object.entries(spec.paths ?? {})) {
    for (const method of HTTP_METHODS) {
      if (!pathItem[method]) continue;
      const built = buildMethod(method, routePath, pathItem[method]);
      methodBlocks.push(built.code);
      if (built.usesHttpParams) usesHttpParams = true;
    }
  }

  const httpImports = usesHttpParams ? 'HttpClient, HttpParams' : 'HttpClient';

  const sections = [
    `/* eslint-disable */`,
    `// AUTO-GENERATED FROM OpenAPI (${serviceConfig.spec}) — DO NOT EDIT MANUALLY.`,
    `// Run "npm run generate:api" to regenerate after updating any microservice openapi.json.`,
    ``,
    `import { HttpClient${usesHttpParams ? ', HttpParams' : ''} } from '@angular/common/http';`,
    `import { Injectable, inject } from '@angular/core';`,
    `import { Observable } from 'rxjs';`,
  ];

  if (schemasCode) {
    sections.push('', schemasCode);
  }

  sections.push(
    '',
    `@Injectable({ providedIn: 'root' })`,
    `export class ${serviceConfig.className} {`,
    `  private readonly http = inject(${httpImports.split(',')[0]});`,
    `  private readonly baseUrl = ${JSON.stringify(baseUrl)};`,
    '',
    methodBlocks.join('\n\n'),
    `}`,
    '',
  );

  return sections.join('\n');
}

async function main() {
  const config = JSON.parse(readFileSync(configPath, 'utf8'));
  const outputDir = path.resolve(projectRoot, config.outputDir);
  mkdirSync(outputDir, { recursive: true });

  const exports = [];
  let generatedCount = 0;

  for (const svc of config.services) {
    const spec = await loadSpec(svc.spec);
    const fileName = `${svc.name}.api.service`;
    const filePath = path.join(outputDir, `${fileName}.ts`);

    if (!spec) {
      console.warn(`[generate:api] Skipped ${svc.name} (spec not present in this environment)`);
      if (existsSync(filePath)) {
        exports.push(`export * from './${fileName}';`);
      }
      continue;
    }

    const content = generateServiceFile(svc, spec);
    writeFileSync(filePath, content, 'utf8');
    exports.push(`export * from './${fileName}';`);
    generatedCount++;
    console.log(`[generate:api] Generated ${path.relative(projectRoot, filePath)}`);
  }

  if (exports.length > 0) {
    const indexContent = [
      `// AUTO-GENERATED BARREL — Run "npm run generate:api" to update.`,
      ...exports,
      '',
    ].join('\n');
    writeFileSync(path.join(outputDir, 'index.ts'), indexContent, 'utf8');
  }

  console.log(`[generate:api] Done (${generatedCount} service(s) generated).`);
}

main().catch((err) => {
  console.error('[generate:api] Error:', err.message);
  process.exit(1);
});
