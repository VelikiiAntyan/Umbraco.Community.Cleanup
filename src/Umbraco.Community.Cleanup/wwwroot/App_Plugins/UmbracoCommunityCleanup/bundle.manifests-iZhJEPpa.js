import { UMB_AUTH_CONTEXT as ee } from "@umbraco-cms/backoffice/auth";
const te = {
  bodySerializer: (t) => JSON.stringify(t, (e, r) => typeof r == "bigint" ? r.toString() : r)
};
function re({
  onRequest: t,
  onSseError: e,
  onSseEvent: r,
  responseTransformer: a,
  responseValidator: o,
  sseDefaultRetryDelay: c,
  sseMaxRetryAttempts: s,
  sseMaxRetryDelay: n,
  sseSleepFn: i,
  url: h,
  ...u
}) {
  let l;
  const U = i ?? ((m) => new Promise((p) => setTimeout(p, m)));
  return { stream: async function* () {
    let m = c ?? 3e3, p = 0;
    const C = u.signal ?? new AbortController().signal;
    for (; !C.aborted; ) {
      p++;
      const A = u.headers instanceof Headers ? u.headers : new Headers(u.headers);
      l !== void 0 && A.set("Last-Event-ID", l);
      try {
        const w = {
          redirect: "follow",
          ...u,
          body: u.serializedBody,
          headers: A,
          signal: C
        };
        let g = new Request(h, w);
        t && (g = await t(h, w));
        const f = await (u.fetch ?? globalThis.fetch)(g);
        if (!f.ok) throw new Error(`SSE failed: ${f.status} ${f.statusText}`);
        if (!f.body) throw new Error("No body in SSE response");
        const S = f.body.pipeThrough(new TextDecoderStream()).getReader();
        let y = "";
        const O = () => {
          try {
            S.cancel();
          } catch {
          }
        };
        C.addEventListener("abort", O);
        try {
          for (; ; ) {
            const { done: Q, value: Z } = await S.read();
            if (Q) break;
            y += Z, y = y.replace(/\r\n?/g, `
`);
            const N = y.split(`

`);
            y = N.pop() ?? "";
            for (const X of N) {
              const K = X.split(`
`), _ = [];
              let z;
              for (const E of K)
                if (E.startsWith("data:"))
                  _.push(E.replace(/^data:\s*/, ""));
                else if (E.startsWith("event:"))
                  z = E.replace(/^event:\s*/, "");
                else if (E.startsWith("id:"))
                  l = E.replace(/^id:\s*/, "");
                else if (E.startsWith("retry:")) {
                  const x = Number.parseInt(E.replace(/^retry:\s*/, ""), 10);
                  Number.isNaN(x) || (m = x);
                }
              let T, v = !1;
              if (_.length) {
                const E = _.join(`
`);
                try {
                  T = JSON.parse(E), v = !0;
                } catch {
                  T = E;
                }
              }
              v && (o && await o(T), a && (T = await a(T))), r?.({
                data: T,
                event: z,
                id: l,
                retry: m
              }), _.length && (yield T);
            }
          }
        } finally {
          C.removeEventListener("abort", O), S.releaseLock();
        }
        break;
      } catch (w) {
        if (e?.(w), s !== void 0 && p >= s)
          break;
        const g = Math.min(m * 2 ** (p - 1), n ?? 3e4);
        await U(g);
      }
    }
  }() };
}
const ne = (t) => {
  switch (t) {
    case "label":
      return ".";
    case "matrix":
      return ";";
    case "simple":
      return ",";
    default:
      return "&";
  }
}, ae = (t) => {
  switch (t) {
    case "form":
      return ",";
    case "pipeDelimited":
      return "|";
    case "spaceDelimited":
      return "%20";
    default:
      return ",";
  }
}, se = (t) => {
  switch (t) {
    case "label":
      return ".";
    case "matrix":
      return ";";
    case "simple":
      return ",";
    default:
      return "&";
  }
}, Y = ({
  allowReserved: t,
  explode: e,
  name: r,
  style: a,
  value: o
}) => {
  if (!e) {
    const n = (t ? o : o.map((i) => encodeURIComponent(i))).join(ae(a));
    switch (a) {
      case "label":
        return `.${n}`;
      case "matrix":
        return `;${r}=${n}`;
      case "simple":
        return n;
      default:
        return `${r}=${n}`;
    }
  }
  const c = ne(a), s = o.map((n) => a === "label" || a === "simple" ? t ? n : encodeURIComponent(n) : P({
    allowReserved: t,
    name: r,
    value: n
  })).join(c);
  return a === "label" || a === "matrix" ? c + s : s;
}, P = ({
  allowReserved: t,
  name: e,
  value: r
}) => {
  if (r == null)
    return "";
  if (typeof r == "object")
    throw new Error(
      "Deeply-nested arrays/objects aren’t supported. Provide your own `querySerializer()` to handle these."
    );
  return `${e}=${t ? r : encodeURIComponent(r)}`;
}, V = ({
  allowReserved: t,
  explode: e,
  name: r,
  style: a,
  value: o,
  valueOnly: c
}) => {
  if (o instanceof Date)
    return c ? o.toISOString() : `${r}=${o.toISOString()}`;
  if (a !== "deepObject" && !e) {
    let i = [];
    Object.entries(o).forEach(([u, l]) => {
      i = [...i, u, t ? l : encodeURIComponent(l)];
    });
    const h = i.join(",");
    switch (a) {
      case "form":
        return `${r}=${h}`;
      case "label":
        return `.${h}`;
      case "matrix":
        return `;${r}=${h}`;
      default:
        return h;
    }
  }
  const s = se(a), n = Object.entries(o).map(
    ([i, h]) => P({
      allowReserved: t,
      name: a === "deepObject" ? `${r}[${i}]` : i,
      value: h
    })
  ).join(s);
  return a === "label" || a === "matrix" ? s + n : n;
}, ie = /\{[^{}]+\}/g, oe = ({ path: t, url: e }) => {
  let r = e;
  const a = e.match(ie);
  if (a)
    for (const o of a) {
      let c = !1, s = o.substring(1, o.length - 1), n = "simple";
      s.endsWith("*") && (c = !0, s = s.substring(0, s.length - 1)), s.startsWith(".") ? (s = s.substring(1), n = "label") : s.startsWith(";") && (s = s.substring(1), n = "matrix");
      const i = t[s];
      if (i == null)
        continue;
      if (Array.isArray(i)) {
        r = r.replace(o, Y({ explode: c, name: s, style: n, value: i }));
        continue;
      }
      if (typeof i == "object") {
        r = r.replace(
          o,
          V({
            explode: c,
            name: s,
            style: n,
            value: i,
            valueOnly: !0
          })
        );
        continue;
      }
      if (n === "matrix") {
        r = r.replace(
          o,
          `;${P({
            name: s,
            value: i
          })}`
        );
        continue;
      }
      const h = encodeURIComponent(
        n === "label" ? `.${i}` : i
      );
      r = r.replace(o, h);
    }
  return r;
}, ce = ({
  baseUrl: t,
  path: e,
  query: r,
  querySerializer: a,
  url: o
}) => {
  const c = o.startsWith("/") ? o : `/${o}`;
  let s = (t ?? "") + c;
  e && (s = oe({ path: e, url: s }));
  let n = r ? a(r) : "";
  return n.startsWith("?") && (n = n.substring(1)), n && (s += `?${n}`), s;
};
function $(t) {
  const e = t.body !== void 0;
  if (e && t.bodySerializer)
    return "serializedBody" in t ? t.serializedBody !== void 0 && t.serializedBody !== "" ? t.serializedBody : null : t.body !== "" ? t.body : null;
  if (e)
    return t.body;
}
const le = async (t, e) => {
  const r = typeof e == "function" ? await e(t) : e;
  if (r)
    return t.scheme === "bearer" ? `Bearer ${r}` : t.scheme === "basic" ? `Basic ${btoa(r)}` : r;
}, G = ({
  parameters: t = {},
  ...e
} = {}) => (a) => {
  const o = [];
  if (a && typeof a == "object")
    for (const c in a) {
      const s = a[c];
      if (s == null)
        continue;
      const n = t[c] || e;
      if (Array.isArray(s)) {
        const i = Y({
          allowReserved: n.allowReserved,
          explode: !0,
          name: c,
          style: "form",
          value: s,
          ...n.array
        });
        i && o.push(i);
      } else if (typeof s == "object") {
        const i = V({
          allowReserved: n.allowReserved,
          explode: !0,
          name: c,
          style: "deepObject",
          value: s,
          ...n.object
        });
        i && o.push(i);
      } else {
        const i = P({
          allowReserved: n.allowReserved,
          name: c,
          value: s
        });
        i && o.push(i);
      }
    }
  return o.join("&");
}, ue = (t) => {
  if (!t)
    return "stream";
  const e = t.split(";")[0]?.trim();
  if (e) {
    if (e.startsWith("application/json") || e.endsWith("+json"))
      return "json";
    if (e === "multipart/form-data")
      return "formData";
    if (["application/", "audio/", "image/", "video/"].some((r) => e.startsWith(r)))
      return "blob";
    if (e.startsWith("text/"))
      return "text";
  }
}, me = (t, e) => e ? !!(t.headers.has(e) || t.query?.[e] || t.headers.get("Cookie")?.includes(`${e}=`)) : !1;
async function de(t) {
  for (const e of t.security ?? []) {
    if (me(t, e.name))
      continue;
    const r = await le(e, t.auth);
    if (!r)
      continue;
    const a = e.name ?? "Authorization";
    switch (e.in) {
      case "query":
        t.query || (t.query = {}), t.query[a] = r;
        break;
      case "cookie":
        t.headers.append("Cookie", `${a}=${r}`);
        break;
      default:
        t.headers.set(a, r);
        break;
    }
  }
}
const M = (t) => ce({
  baseUrl: t.baseUrl,
  path: t.path,
  query: t.query,
  querySerializer: typeof t.querySerializer == "function" ? t.querySerializer : G(t.querySerializer),
  url: t.url
}), q = (t, e) => {
  const r = { ...t, ...e };
  return r.baseUrl?.endsWith("/") && (r.baseUrl = r.baseUrl.substring(0, r.baseUrl.length - 1)), r.headers = F(t.headers, e.headers), r;
}, pe = (t) => {
  const e = [];
  return t.forEach((r, a) => {
    e.push([a, r]);
  }), e;
}, F = (...t) => {
  const e = new Headers();
  for (const r of t) {
    if (!r)
      continue;
    const a = r instanceof Headers ? pe(r) : Object.entries(r);
    for (const [o, c] of a)
      if (c === null)
        e.delete(o);
      else if (Array.isArray(c))
        for (const s of c)
          e.append(o, s);
      else c !== void 0 && e.set(
        o,
        typeof c == "object" ? JSON.stringify(c) : c
      );
  }
  return e;
};
class j {
  constructor() {
    this.fns = [];
  }
  clear() {
    this.fns = [];
  }
  eject(e) {
    const r = this.getInterceptorIndex(e);
    this.fns[r] && (this.fns[r] = null);
  }
  exists(e) {
    const r = this.getInterceptorIndex(e);
    return !!this.fns[r];
  }
  getInterceptorIndex(e) {
    return typeof e == "number" ? this.fns[e] ? e : -1 : this.fns.indexOf(e);
  }
  update(e, r) {
    const a = this.getInterceptorIndex(e);
    return this.fns[a] ? (this.fns[a] = r, e) : !1;
  }
  use(e) {
    return this.fns.push(e), this.fns.length - 1;
  }
}
const fe = () => ({
  error: new j(),
  request: new j(),
  response: new j()
}), ye = G({
  allowReserved: !1,
  array: {
    explode: !0,
    style: "form"
  },
  object: {
    explode: !0,
    style: "deepObject"
  }
}), be = {
  "Content-Type": "application/json"
}, J = (t = {}) => ({
  ...te,
  headers: be,
  parseAs: "auto",
  querySerializer: ye,
  ...t
}), he = (t = {}) => {
  let e = q(J(), t);
  const r = () => ({ ...e }), a = (u) => (e = q(e, u), r()), o = fe(), c = async (u) => {
    const l = {
      ...e,
      ...u,
      fetch: u.fetch ?? e.fetch ?? globalThis.fetch,
      headers: F(e.headers, u.headers),
      serializedBody: void 0
    };
    l.security && await de(l), l.requestValidator && await l.requestValidator(l), l.body !== void 0 && l.bodySerializer && (l.serializedBody = l.bodySerializer(l.body)), (l.body === void 0 || l.serializedBody === "") && l.headers.delete("Content-Type");
    const U = l, b = M(U);
    return { opts: U, url: b };
  }, s = async (u) => {
    const l = u.throwOnError ?? e.throwOnError, U = u.responseStyle ?? e.responseStyle;
    let b, d;
    try {
      const { opts: m, url: p } = await c(u), C = {
        redirect: "follow",
        ...m,
        body: $(m)
      };
      b = new Request(p, C);
      for (const f of o.request.fns)
        f && (b = await f(b, m));
      const A = m.fetch;
      d = await A(b);
      for (const f of o.response.fns)
        f && (d = await f(d, b, m));
      const w = {
        request: b,
        response: d
      };
      if (d.ok) {
        const f = (m.parseAs === "auto" ? ue(d.headers.get("Content-Type")) : m.parseAs) ?? "json";
        if (d.status === 204 || d.headers.get("Content-Length") === "0") {
          let y;
          switch (f) {
            case "arrayBuffer":
            case "blob":
            case "text":
              y = await d[f]();
              break;
            case "formData":
              y = new FormData();
              break;
            case "stream":
              y = d.body;
              break;
            default:
              y = {};
              break;
          }
          return m.responseStyle === "data" ? y : {
            data: y,
            ...w
          };
        }
        let S;
        switch (f) {
          case "arrayBuffer":
          case "blob":
          case "formData":
          case "text":
            S = await d[f]();
            break;
          case "json": {
            const y = await d.text();
            S = y ? JSON.parse(y) : {};
            break;
          }
          case "stream":
            return m.responseStyle === "data" ? d.body : {
              data: d.body,
              ...w
            };
        }
        return f === "json" && (m.responseValidator && await m.responseValidator(S), m.responseTransformer && (S = await m.responseTransformer(S))), m.responseStyle === "data" ? S : {
          data: S,
          ...w
        };
      }
      const g = await d.text();
      let k;
      try {
        k = JSON.parse(g);
      } catch {
      }
      throw k ?? g;
    } catch (m) {
      let p = m;
      for (const C of o.error.fns)
        C && (p = await C(p, d, b, u));
      if (p = p || {}, l)
        throw p;
      return U === "data" ? void 0 : {
        error: p,
        request: b,
        response: d
      };
    }
  }, n = (u) => (l) => s({ ...l, method: u }), i = (u) => async (l) => {
    const { opts: U, url: b } = await c(l);
    return re({
      ...U,
      body: U.body,
      method: u,
      onRequest: async (d, m) => {
        let p = new Request(d, m);
        for (const C of o.request.fns)
          C && (p = await C(p, U));
        return p;
      },
      serializedBody: $(U),
      url: b
    });
  };
  return {
    buildUrl: (u) => M({ ...e, ...u }),
    connect: n("CONNECT"),
    delete: n("DELETE"),
    get: n("GET"),
    getConfig: r,
    head: n("HEAD"),
    interceptors: o,
    options: n("OPTIONS"),
    patch: n("PATCH"),
    post: n("POST"),
    put: n("PUT"),
    request: s,
    setConfig: a,
    sse: {
      connect: i("CONNECT"),
      delete: i("DELETE"),
      get: i("GET"),
      head: i("HEAD"),
      options: i("OPTIONS"),
      patch: i("PATCH"),
      post: i("POST"),
      put: i("PUT"),
      trace: i("TRACE")
    },
    trace: n("TRACE")
  };
}, Ce = he(J({ baseUrl: "https://localhost:44342", throwOnError: !0 })), Ue = async (t) => {
  const e = await t.getContext(ee);
  e && e.configureClient(Ce);
}, Se = () => {
}, Ee = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  onInit: Ue,
  onUnload: Se
}, Symbol.toStringTag, { value: "Module" })), we = [
  {
    name: "Umbraco Community Cleanup Entrypoint",
    alias: "Umbraco.Community.Cleanup.Entrypoint",
    type: "backofficeEntryPoint",
    // Not a file of its own: one that loads late would let a tab send its requests before the client has its address
    js: Ee
  }
], D = "Umbraco.Community.Cleanup.Section", ge = "cleanup", I = "Umbraco.Community.Cleanup.Menu", W = "cleanup-unused-data-types", B = "cleanup-unused-media", R = "cleanup-unpublished-pages", L = "cleanup-unused-dictionary-items", H = "cleanup-unused-properties", Oe = "https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/issues/new/choose", Ne = [10, 50, 100], ze = 10, ve = 30, xe = 1, Te = [
  {
    type: "section",
    alias: D,
    name: "Cleanup Section",
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_section",
      pathname: ge
    }
  },
  {
    type: "sectionSidebarApp",
    alias: "Umbraco.Community.Cleanup.SectionSidebarApp",
    name: "Cleanup Sidebar Menu",
    element: () => import("./sidebar-menu.element-Dse9moYj.js"),
    conditions: [
      {
        alias: "Umb.Condition.SectionAlias",
        match: D
      }
    ]
  },
  {
    type: "menu",
    alias: I,
    name: "Cleanup Menu"
  },
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.Overview",
    name: "Cleanup Overview Menu Item",
    element: () => import("./menu-item.element-CLhDu8nE.js"),
    weight: 600,
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      menus: [I]
    }
  },
  {
    type: "dashboard",
    alias: "Umbraco.Community.Cleanup.Dashboard",
    name: "Cleanup Overview Dashboard",
    element: () => import("./cleanup-overview.element-DM5JDCQS.js"),
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      pathname: "overview"
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionAlias",
        match: D
      }
    ]
  }
], Ie = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedMedia",
    name: "Unused Media Menu Item",
    element: () => import("./menu-item.element-CLhDu8nE.js"),
    weight: 500,
    meta: {
      label: "#umbracoCommunityCleanup_unusedMedia",
      entityType: B,
      menus: [I]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Media"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedMedia",
    name: "Unused Media Workspace",
    element: () => import("./unused-media-workspace.element-BIcIylWg.js"),
    meta: {
      entityType: B
    }
  }
], Ae = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDataTypes",
    name: "Unused Data Types Menu Item",
    element: () => import("./menu-item.element-CLhDu8nE.js"),
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDataTypes",
      entityType: W,
      menus: [I]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Settings"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedDataTypes",
    name: "Unused Data Types Workspace",
    element: () => import("./unused-data-types-workspace.element-ByZJAtiK.js"),
    meta: {
      entityType: W
    }
  }
], _e = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnpublishedPages",
    name: "Unpublished Pages Menu Item",
    element: () => import("./menu-item.element-CLhDu8nE.js"),
    weight: 400,
    meta: {
      label: "#umbracoCommunityCleanup_unpublishedPages",
      entityType: R,
      menus: [I]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Content"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnpublishedPages",
    name: "Unpublished Pages Workspace",
    element: () => import("./unpublished-pages-workspace.element-CpBd_sXQ.js"),
    meta: {
      entityType: R
    }
  }
], Pe = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDictionaryItems",
    name: "Unused Dictionary Items Menu Item",
    element: () => import("./menu-item.element-CLhDu8nE.js"),
    weight: 300,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDictionaryItems",
      entityType: L,
      menus: [I]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Translation"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedDictionaryItems",
    name: "Unused Dictionary Items Workspace",
    element: () => import("./unused-dictionary-items-workspace.element-CDP6tNGS.js"),
    meta: {
      entityType: L
    }
  }
], ke = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedProperties",
    name: "Unused Properties Menu Item",
    element: () => import("./menu-item.element-CLhDu8nE.js"),
    weight: 200,
    meta: {
      label: "#umbracoCommunityCleanup_unusedProperties",
      entityType: H,
      menus: [I]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Settings"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedProperties",
    name: "Unused Properties Workspace",
    element: () => import("./unused-properties-workspace.element-BEyR3uxQ.js"),
    meta: {
      entityType: H
    }
  }
], je = [
  {
    type: "localization",
    alias: "Umbraco.Community.Cleanup.Localization.En",
    name: "Cleanup English",
    meta: {
      culture: "en"
    },
    js: () => import("./en-C5KxsouK.js")
  }
], $e = [
  ...we,
  ...je,
  ...Te,
  ...Ie,
  ...Ae,
  ..._e,
  ...Pe,
  ...ke
];
export {
  I as C,
  ze as D,
  Oe as N,
  Ne as P,
  W as U,
  ge as a,
  H as b,
  L as c,
  R as d,
  B as e,
  xe as f,
  ve as g,
  Ce as h,
  $e as m
};
//# sourceMappingURL=bundle.manifests-iZhJEPpa.js.map
