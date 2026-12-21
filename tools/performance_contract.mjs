import ts from 'typescript';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';

const slash = value => value.replaceAll('\\', '/');
export function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(file) : /\.tsx?$/.test(file) ? [file] : [];
  });
}

/** Parse runtime imports, not comments or type-only contracts. */
export function inspectSource(name, source) {
  const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
  const imports = [], calls = { Worker: 0, requestAnimationFrame: 0 }, dynamicImports = [];
  const memberName = node => ts.isIdentifier(node) ? node.text
    : ts.isPropertyAccessExpression(node) ? node.name.text
    : ts.isElementAccessExpression(node) && ts.isStringLiteral(node.argumentExpression) ? node.argumentExpression.text : '';
  const isValueImport = clause => !clause || (!clause.isTypeOnly && (clause.name || !clause.namedBindings
    || ts.isNamespaceImport(clause.namedBindings) || clause.namedBindings.elements.some(item => !item.isTypeOnly)));
  function visit(node) {
    if (ts.isImportDeclaration(node) && isValueImport(node.importClause)) imports.push(node.moduleSpecifier.text);
    if (ts.isExportDeclaration(node) && node.moduleSpecifier && !node.isTypeOnly
      && (!node.exportClause || !ts.isNamedExports(node.exportClause) || node.exportClause.elements.some(item => !item.isTypeOnly))) {
      imports.push(node.moduleSpecifier.text);
    }
    if (ts.isCallExpression(node)) {
      if (node.expression.kind === ts.SyntaxKind.ImportKeyword || memberName(node.expression) === 'require') {
        if (node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) imports.push(node.arguments[0].text);
        else dynamicImports.push(file.getLineAndCharacterOfPosition(node.pos).line + 1);
      }
      if (memberName(node.expression) === 'requestAnimationFrame') calls.requestAnimationFrame++;
    }
    if (ts.isImportEqualsDeclaration(node) && !node.isTypeOnly && ts.isExternalModuleReference(node.moduleReference)
      && node.moduleReference.expression && ts.isStringLiteral(node.moduleReference.expression)) imports.push(node.moduleReference.expression.text);
    if (ts.isNewExpression(node) && memberName(node.expression) === 'Worker') calls.Worker++;
    ts.forEachChild(node, visit);
  }
  visit(file);
  return { imports, calls, dynamicImports };
}

export function loadGraph(root) {
  const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
  if (config.error) throw new Error('Cannot read tsconfig.json');
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const graph = new Map();
  for (const file of sourceFiles(path.join(root, 'src/frontend'))) {
    const name = slash(path.relative(root, file)), source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
    const info = inspectSource(name, source), dependencies = [];
    for (const specifier of info.imports) {
      const resolved = ts.resolveModuleName(specifier, file, options, ts.sys).resolvedModule;
      if (resolved && !resolved.isExternalLibraryImport) dependencies.push(slash(path.relative(root, resolved.resolvedFileName)));
      else if (!resolved && (specifier.startsWith('.') || specifier.startsWith('@')) && !/\.(css|glb|png|svg|jpg)$/.test(specifier)) {
        throw new Error(`Unresolved local import ${name}: ${specifier}`);
      }
    }
    graph.set(name, { ...info, dependencies, source });
  }
  return graph;
}

export function reachable(graph, roots) {
  const visited = new Set(), queue = [...roots];
  while (queue.length) {
    const name = queue.pop();
    if (visited.has(name)) continue;
    const node = graph.get(name);
    if (!node) throw new Error(`Missing contract source: ${name}`);
    visited.add(name);
    // An unscanned local helper must not become an escape hatch around the
    // worker boundary (for example a newly imported JavaScript wrapper).
    queue.push(...node.dependencies);
  }
  return visited;
}

export function checkArchitecture(graph, policy) {
  const errors = [], main = reachable(graph, policy.browserEntries), compilers = reachable(graph, policy.compilerEntries);
  for (const name of policy.workerOnly) if (main.has(name)) errors.push(`Worker-only compiler reachable from browser entry: ${name}`);
  for (const name of policy.forbiddenCompilerDependencies) if (compilers.has(name)) errors.push(`Compiler depends on commands/state: ${name}`);
  for (const [name, info] of graph) {
    for (const kind of ['Worker', 'requestAnimationFrame']) {
      const allowed = policy.callSites[kind][name] ?? 0;
      if (info.calls[kind] > allowed) errors.push(`${name}: ${kind} sites ${info.calls[kind]} exceed reviewed limit ${allowed}`);
    }
    if (info.dynamicImports.length) errors.push(`${name}: non-literal imports cannot be checked (${info.dynamicImports.join(', ')})`);
  }
  return errors;
}

export function compilerFingerprint(root, graph, policy) {
  const files = [...reachable(graph, policy.compilerEntries)].sort();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file + '\0' + graph.get(file).source + '\0');
  // Toolchain/runtime dependency upgrades can also change emitted geometry.
  hash.update(readFileSync(path.join(root, 'package-lock.json'), 'utf8').replaceAll('\r\n', '\n'));
  const version = /RENDER_COMPILER_VERSION\s*=\s*['"]([^'"]+)['"]/.exec(graph.get('src/frontend/render/render_artifact.ts').source)?.[1];
  if (!version) throw new Error('Missing render compiler version');
  return { compilerVersion: version, sha256: hash.digest('hex'), files };
}

export function checkCompilerLock(recorded, current) {
  return recorded.compilerVersion === current.compilerVersion && recorded.sha256 === current.sha256 ? []
    : ['Compiler sources or dependencies changed. Increment RENDER_COMPILER_VERSION and run npm run performance:accept-compiler.'];
}

export function acceptCompilerLock(recorded, current) {
  if (recorded && (recorded.sha256 !== current.sha256 || recorded.compilerVersion !== current.compilerVersion)) {
    const oldVersion = /\.v(\d+)$/.exec(recorded.compilerVersion), newVersion = /\.v(\d+)$/.exec(current.compilerVersion);
    if (!oldVersion || !newVersion || Number(newVersion[1]) <= Number(oldVersion[1])) {
      throw new Error('Compiler lock update requires a strictly newer RENDER_COMPILER_VERSION.');
    }
  }
  return current;
}

export function readJson(file) { return JSON.parse(readFileSync(file, 'utf8')); }
export function readOptionalJson(file) { return existsSync(file) ? readJson(file) : undefined; }
