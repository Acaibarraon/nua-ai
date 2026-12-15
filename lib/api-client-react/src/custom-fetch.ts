export type CustomFetchOptions = RequestInit & {
  responseType?: "json" | "text" | "blob" | "auto";
};

export type ErrorType<T = unknown> = ApiError<T>;

export type BodyType<T> = T;

export type AuthTokenGetter = () => Promise<string | null> | string | null;

const NO_BODY_STATUS = new Set([204, 205, 304]);
const DEFAULT_JSON_ACCEPT = "application/json, application/problem+json";

// ---------------------------------------------------------------------------
// Module-level configuration
// ---------------------------------------------------------------------------

let _baseUrl: string | null = null;
let _authTokenGetter: AuthTokenGetter | null = null;

/**
 * Set a base URL that is prepended to every relative request URL
 * (i.e. paths that start with `/`).
 *
 * Useful for Expo bundles that need to call a remote API server.
 * Pass `null` to clear the base URL.
 */
export function setBaseUrl(url: string | null): void {
  _baseUrl = url ? url.replace(/\/+$/, "") : null;
}

/**
 * Register a getter that supplies a bearer auth token.  Before every fetch
 * the getter is invoked; when it returns a non-null string, an
 * `Authorization: Bearer <token>` header is attached to the request.
 *
 * Useful for Expo bundles making token-gated API calls.
 * Pass `null` to clear the getter.
 *
 * NOTE: This function should never be used in web applications where session
 * token cookies are automatically associated with API calls by the browser.
 */
export function setAuthTokenGetter(getter: AuthTokenGetter | null): void {
  _authTokenGetter = getter;
}

function isRequest(input: RequestInfo | URL): input is Request {
  return typeof Request !== "undefined" && input instanceof Request;
}

function resolveMethod(input: RequestInfo | URL, explicitMethod?: string): string {
  if (explicitMethod) return explicitMethod.toUpperCase();
  if (isRequest(input)) return input.method.toUpperCase();
  return "GET";
}

// Use loose check for URL — some runtimes (e.g. React Native) polyfill URL
// differently, so `instanceof URL` can fail.
function isUrl(input: RequestInfo | URL): input is URL {
  return typeof URL !== "undefined" && input instanceof URL;
}

function applyBaseUrl(input: RequestInfo | URL): RequestInfo | URL {
  if (!_baseUrl) return input;
  const url = resolveUrl(input);
  // Only prepend to relative paths (starting with /)
  if (!url.startsWith("/")) return input;

  const absolute = `${_baseUrl}${url}`;
  if (typeof input === "string") return absolute;
  if (isUrl(input)) return new URL(absolute);
  return new Request(absolute, input as Request);
}

function resolveUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (isUrl(input)) return input.toString();
  return input.url;
}

function mergeHeaders(...sources: Array<HeadersInit | undefined>): Headers {
  const headers = new Headers();

  for (const source of sources) {
    if (!source) continue;
    new Headers(source).forEach((value, key) => {
      headers.set(key, value);
    });
  }

  return headers;
}

function getMediaType(headers: Headers): string | null {
  const value = headers.get("content-type");
  return value ? value.split(";", 1)[0].trim().toLowerCase() : null;
}

function isJsonMediaType(mediaType: string | null): boolean {
  return mediaType === "application/json" || Boolean(mediaType?.endsWith("+json"));
}

function isTextMediaType(mediaType: string | null): boolean {
  return Boolean(
    mediaType &&
      (mediaType.startsWith("text/") ||
        mediaType === "application/xml" ||
        mediaType === "text/xml" ||
        mediaType.endsWith("+xml") ||
        mediaType === "application/x-www-form-urlencoded"),
  );
}

// Use strict equality: in browsers, `response.body` is `null` when the
// response genuinely has no content.  In React Native, `response.body` is
// always `undefined` because the ReadableStream API is not implemented —
// even when the response carries a full payload readable via `.text()` or
// `.json()`.  Loose equality (`== null`) matches both `null` and `undefined`,
// which causes every React Native response to be treated as empty.
function hasNoBody(response: Response, method: string): boolean {
  if (method === "HEAD") return true;
  if (NO_BODY_STATUS.has(response.status)) return true;
  if (response.headers.get("content-length") === "0") return true;
  if (response.body === null) return true;
  return false;
}

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function looksLikeJson(text: string): boolean {
  const trimmed = text.trimStart();
  return trimmed.startsWith("{") || trimmed.startsWith("[");
}

function getStringField(value: unknown, key: string): string | undefined {
  if (!value || typeof value !== "object") return undefined;

  const candidate = (value as Record<string, unknown>)[key];
  if (typeof candidate !== "string") return undefined;

  const trimmed = candidate.trim();
  return trimmed === "" ? undefined : trimmed;
}

function truncate(text: string, maxLength = 300): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function buildErrorMessage(response: Response, data: unknown): string {
  const prefix = `HTTP ${response.status} ${response.statusText}`;

  if (typeof data === "string") {
    const text = data.trim();
    return text ? `${prefix}: ${truncate(text)}` : prefix;
  }

  const title = getStringField(data, "title");
  const detail = getStringField(data, "detail");
  const message =
    getStringField(data, "message") ??
    getStringField(data, "error_description") ??
    getStringField(data, "error");

  if (title && detail) return `${prefix}: ${title} — ${detail}`;
  if (detail) return `${prefix}: ${detail}`;
  if (message) return `${prefix}: ${message}`;
  if (title) return `${prefix}: ${title}`;

  return prefix;
}

export class ApiError<T = unknown> extends Error {
  readonly name = "ApiError";
  readonly status: number;
  readonly statusText: string;
  readonly data: T | null;
  readonly headers: Headers;
  readonly response: Response;
  readonly method: string;
  readonly url: string;

  constructor(
    response: Response,
    data: T | null,
    requestInfo: { method: string; url: string },
  ) {
    super(buildErrorMessage(response, data));
    Object.setPrototypeOf(this, new.target.prototype);

    this.status = response.status;
    this.statusText = response.statusText;
    this.data = data;
    this.headers = response.headers;
    this.response = response;
    this.method = requestInfo.method;
    this.url = response.url || requestInfo.url;
  }
}

export class ResponseParseError extends Error {
  readonly name = "ResponseParseError";
  readonly status: number;
  readonly statusText: string;
  readonly headers: Headers;
  readonly response: Response;
  readonly method: string;
  readonly url: string;
  readonly rawBody: string;
  readonly cause: unknown;

  constructor(
    response: Response,
    rawBody: string,
    cause: unknown,
    requestInfo: { method: string; url: string },
  ) {
    super(
      `Failed to parse response from ${requestInfo.method} ${response.url || requestInfo.url} ` +
        `(${response.status} ${response.statusText}) as JSON`,
    );
    Object.setPrototypeOf(this, new.target.prototype);

    this.status = response.status;
    this.statusText = response.statusText;
    this.headers = response.headers;
    this.response = response;
    this.method = requestInfo.method;
    this.url = response.url || requestInfo.url;
    this.rawBody = rawBody;
    this.cause = cause;
  }
}

async function parseJsonBody(
  response: Response,
  requestInfo: { method: string; url: string },
): Promise<unknown> {
  const raw = await response.text();
  const normalized = stripBom(raw);

  if (normalized.trim() === "") {
    return null;
  }

  try {
    return JSON.parse(normalized);
  } catch (cause) {
    throw new ResponseParseError(response, raw, cause, requestInfo);
  }
}

async function parseErrorBody(response: Response, method: string): Promise<unknown> {
  if (hasNoBody(response, method)) {
    return null;
  }

  const mediaType = getMediaType(response.headers);

  // Fall back to text when blob() is unavailable (e.g. some React Native builds).
  if (mediaType && !isJsonMediaType(mediaType) && !isTextMediaType(mediaType)) {
    return typeof response.blob === "function" ? response.blob() : response.text();
  }

  const raw = await response.text();
  const normalized = stripBom(raw);
  const trimmed = normalized.trim();

  if (trimmed === "") {
    return null;
  }

  if (isJsonMediaType(mediaType) || looksLikeJson(normalized)) {
    try {
      return JSON.parse(normalized);
    } catch {
      return raw;
    }
  }

  return raw;
}

function inferResponseType(response: Response): "json" | "text" | "blob" {
  const mediaType = getMediaType(response.headers);

  if (isJsonMediaType(mediaType)) return "json";
  if (isTextMediaType(mediaType) || mediaType == null) return "text";
  return "blob";
}

async function parseSuccessBody(
  response: Response,
  responseType: "json" | "text" | "blob" | "auto",
  requestInfo: { method: string; url: string },
): Promise<unknown> {
  if (hasNoBody(response, requestInfo.method)) {
    return null;
  }

  const effectiveType =
    responseType === "auto" ? inferResponseType(response) : responseType;

  switch (effectiveType) {
    case "json":
      return parseJsonBody(response, requestInfo);

    case "text": {
      const text = await response.text();
      return text === "" ? null : text;
    }

    case "blob":
      if (typeof response.blob !== "function") {
        throw new TypeError(
          "Blob responses are not supported in this runtime. " +
            "Use responseType \"json\" or \"text\" instead.",
        );
      }
      return response.blob();
  }
}

export async function customFetch<T = unknown>(
  input: RequestInfo | URL,
  options: CustomFetchOptions = {},
): Promise<T> {
  input = applyBaseUrl(input);
  const urlString = resolveUrl(input);

  const genericToppingGroups = [
    { label: "Frutas Frescas", type: "fruit", maxFree: 1 },
    { label: "Cremes e Caldas", type: "cream", maxFree: 1 },
    { label: "Caldas Especiais", type: "syrup", maxFree: 0 },
    { label: "Crocantes", type: "crunch", maxFree: 0 },
    { label: "Grãos e Cereais", type: "granola", maxFree: 0 },
    { label: "Extras", type: "extra", maxFree: 0 }
  ];

  if (urlString.includes('/api/products/featured')) {
    return [
      { id: 1, name: "Açaí com Cupuaçu", categoryId: 1, categoryName: "Tigelas Premium", basePrice: 20.90, sizes: [{label: "Pequeno (300ml)", ml: 300, price: 20.90}, {label: "Médio (500ml)", ml: 500, price: 26.90}, {label: "Grande (700ml)", ml: 700, price: 32.90}], description: "A mistura perfeita meio a meio de açaí cremoso e creme de cupuaçu.", featured: true, badge: "MAIS PEDIDO", imageUrl: "/images/product_acai_cupuacu_1784746981381.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
      { id: 2, name: "Açaí com Creme de Pistache", categoryId: 1, categoryName: "Tigelas Premium", basePrice: 28.90, sizes: [{label: "Pequeno (300ml)", ml: 300, price: 28.90}, {label: "Médio (500ml)", ml: 500, price: 34.90}, {label: "Grande (700ml)", ml: 700, price: 42.90}], description: "A nova moda premium: açaí coberto com um generoso creme de pistache e pedaços crocantes.", featured: true, badge: "PREMIUM", imageUrl: "/images/product_acai_pistache_1784746993961.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
      { id: 8, name: "Açaí com Nutella", categoryId: 2, categoryName: "Copos", basePrice: 16.00, sizes: [{label: "300ml", ml: 300, price: 16.00}, {label: "500ml", ml: 500, price: 20.00}, {label: "700ml", ml: 700, price: 25.00}], description: "Açaí em camadas com deliciosa Nutella.", featured: true, badge: "CHOCOLATE", imageUrl: "/images/product-bowl-chocolate.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
      { id: 9, name: "Açaí com Leite em Pó", categoryId: 2, categoryName: "Copos", basePrice: 15.00, sizes: [{label: "300ml", ml: 300, price: 15.00}, {label: "500ml", ml: 500, price: 19.00}, {label: "700ml", ml: 700, price: 23.00}], description: "Açaí intercalado com muito leite em pó.", featured: true, badge: "MAIS PEDIDO", imageUrl: "/images/product-smoothie.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
      { id: 3, name: "Barca de Açaí", categoryId: 4, categoryName: "Especiais", basePrice: 45.90, sizes: [{label: "1 Litro", ml: 1000, price: 45.90}], description: "Uma barca lotada de açaí, ideal para dividir, recheada de frutas e leite condensado.", featured: true, badge: "PARA DIVIDIR", imageUrl: "/images/product_barca_1784747006451.jpg", maxFreeToppings: 5, toppingGroups: genericToppingGroups },
      { id: 4, name: "Petisqueira de Açaí", categoryId: 4, categoryName: "Especiais", basePrice: 59.90, sizes: [{label: "Petisqueira", ml: 1500, price: 59.90}], description: "Perfeita para montar! Açaí no centro e adicionais separados nos compartimentos.", featured: true, badge: "FAMÍLIA", imageUrl: "/images/product_petisqueira_1784747019792.jpg", maxFreeToppings: 5, toppingGroups: genericToppingGroups }
    ] as any;
  }

  const toppings = [
    { id: 1, name: "Morango", type: "fruit", price: 3.50, imageUrl: "/images/topping-strawberry.jpg", available: true },
    { id: 2, name: "Banana", type: "fruit", price: 2.00, imageUrl: "/images/topping-banana.jpg", available: true },
    { id: 3, name: "Kiwi", type: "fruit", price: 4.00, imageUrl: "/images/topping_kiwi_1784747055997.jpg", available: true },
    { id: 4, name: "Leite Condensado", type: "syrup", price: 3.00, imageUrl: "/images/topping-condensed-milk.jpg", available: true },
    { id: 5, name: "Leite Ninho", type: "cream", price: 4.00, imageUrl: "/images/topping-leite-ninho.jpg", available: true },
    { id: 6, name: "Nutella", type: "cream", price: 6.00, imageUrl: "/images/topping_nutella_1784747030980.jpg", available: true },
    { id: 7, name: "Kit Kat", type: "crunch", price: 5.00, imageUrl: "/images/topping_kitkat_1784747043567.jpg", available: true },
    { id: 8, name: "Granola", type: "granola", price: 2.50, imageUrl: "/images/topping-granola.jpg", available: true },
    { id: 9, name: "Paçoca", type: "extra", price: 2.00, imageUrl: "/images/topping-pacoca.jpg", available: true }
  ];



  const productsList = [
    { id: 1, name: "Açaí com Cupuaçu", categoryId: 1, basePrice: 20.90, sizes: [{label: "Pequeno (300ml)", ml: 300, price: 20.90}, {label: "Médio (500ml)", ml: 500, price: 26.90}, {label: "Grande (700ml)", ml: 700, price: 32.90}], description: "A mistura perfeita meio a meio de açaí cremoso e creme de cupuaçu.", featured: true, imageUrl: "/images/product_acai_cupuacu_1784746981381.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    { id: 2, name: "Açaí com Creme de Pistache", categoryId: 1, basePrice: 28.90, sizes: [{label: "Pequeno (300ml)", ml: 300, price: 28.90}, {label: "Médio (500ml)", ml: 500, price: 34.90}, {label: "Grande (700ml)", ml: 700, price: 42.90}], description: "Açaí coberto com um generoso creme de pistache.", featured: true, imageUrl: "/images/product_acai_pistache_1784746993961.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    { id: 3, name: "Tigela Clássica", categoryId: 1, basePrice: 15.90, sizes: [{label: "Pequeno (300ml)", ml: 300, price: 15.90}, {label: "Médio (500ml)", ml: 500, price: 20.90}, {label: "Grande (700ml)", ml: 700, price: 25.90}], description: "Açaí puro e cremoso na tigela.", featured: false, imageUrl: "/images/product-bowl-classic.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    
    { id: 10, name: "Copo de Açaí Tradicional", categoryId: 2, basePrice: 14.00, sizes: [{label: "300ml", ml: 300, price: 14.00}, {label: "500ml", ml: 500, price: 18.00}, {label: "700ml", ml: 700, price: 22.00}], description: "O sabor que conquista! Açaí puro e simples.", featured: false, imageUrl: "/images/acai_tradicional_1785246466092.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    { id: 11, name: "Açaí com Morango", categoryId: 2, basePrice: 15.00, sizes: [{label: "300ml", ml: 300, price: 15.00}, {label: "500ml", ml: 500, price: 19.00}, {label: "700ml", ml: 700, price: 23.00}], description: "Açaí com pedaços frescos de morango.", featured: false, imageUrl: "/images/acai_morango_1785246497597.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    { id: 12, name: "Açaí com Banana e Granola", categoryId: 2, basePrice: 15.00, sizes: [{label: "300ml", ml: 300, price: 15.00}, {label: "500ml", ml: 500, price: 19.00}, {label: "700ml", ml: 700, price: 23.00}], description: "O clássico brasileiro, açaí, banana e granola crocante.", featured: false, imageUrl: "/images/acai_banana_granola_1785246506979.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    { id: 13, name: "Açaí Misto", categoryId: 2, basePrice: 18.00, sizes: [{label: "300ml", ml: 300, price: 18.00}, {label: "500ml", ml: 500, price: 22.00}, {label: "700ml", ml: 700, price: 27.00}], description: "Escolha seus complementos e monte do seu jeito!", featured: false, imageUrl: "/images/product_petisqueira_1784747019792.jpg", maxFreeToppings: 5, toppingGroups: genericToppingGroups },
    { id: 8, name: "Açaí com Nutella", categoryId: 2, basePrice: 16.00, sizes: [{label: "300ml", ml: 300, price: 16.00}, {label: "500ml", ml: 500, price: 20.00}, {label: "700ml", ml: 700, price: 25.00}], description: "Açaí em camadas com deliciosa Nutella.", featured: true, imageUrl: "/images/product-bowl-chocolate.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    { id: 9, name: "Açaí com Leite em Pó", categoryId: 2, basePrice: 15.00, sizes: [{label: "300ml", ml: 300, price: 15.00}, {label: "500ml", ml: 500, price: 19.00}, {label: "700ml", ml: 700, price: 23.00}], description: "Açaí intercalado com muito leite em pó.", featured: true, imageUrl: "/images/acai_leite_po_1785246516309.jpg", maxFreeToppings: 3, toppingGroups: genericToppingGroups },
    
    { id: 6, name: "Barca de Açaí", categoryId: 4, basePrice: 45.90, sizes: [{label: "1 Litro", ml: 1000, price: 45.90}, {label: "1.5 Litros", ml: 1500, price: 59.90}], description: "Uma barca lotada de açaí, ideal para dividir.", featured: true, imageUrl: "/images/product_barca_1784747006451.jpg", maxFreeToppings: 5, toppingGroups: genericToppingGroups },
    { id: 7, name: "Petisqueira de Açaí", categoryId: 4, basePrice: 59.90, sizes: [{label: "Petisqueira P", ml: 1000, price: 59.90}, {label: "Petisqueira G", ml: 1500, price: 79.90}], description: "Açaí no centro e adicionais nos compartimentos.", featured: true, imageUrl: "/images/product_petisqueira_1784747019792.jpg", maxFreeToppings: 5, toppingGroups: genericToppingGroups }
  ];

  if (urlString.includes('/api/menu')) {
    return {
      categories: [
        {
          category: { id: 1, name: "Tigelas Premium", slug: "tigelas-premium", icon: "IceCream", displayOrder: 1 },
          products: productsList.filter(p => p.categoryId === 1)
        },
        {
          category: { id: 2, name: "Copos", slug: "copos", icon: "CupSoda", displayOrder: 2 },
          products: productsList.filter(p => p.categoryId === 2)
        },
        {
          category: { id: 4, name: "Especiais (Para Dividir)", slug: "especiais", icon: "Gift", displayOrder: 3 },
          products: productsList.filter(p => p.categoryId === 4)
        }
      ],
      toppings
    } as any;
  }
  
  if (urlString.includes('/api/categories')) {
    return [
      { id: 1, name: "Tigelas Premium", slug: "tigelas-premium", icon: "IceCream", displayOrder: 1 },
      { id: 2, name: "Copos", slug: "copos", icon: "CupSoda", displayOrder: 2 },
      { id: 4, name: "Especiais (Para Dividir)", slug: "especiais", icon: "Gift", displayOrder: 3 }
    ] as any;
  }
  
  if (urlString.includes('/api/products') && !urlString.includes('featured')) {
     const match = urlString.match(/\/api\/products\/(\d+)/);
     if (match) {
        const id = Number(match[1]);
        const p = productsList.find(p => p.id === id);
        if (p) return p as any;
     }
     return productsList as any;
  }
  
  if (urlString.includes('/api/toppings')) {
    return toppings as any;
  }

  const { responseType = "auto", headers: headersInit, ...init } = options;

  const method = resolveMethod(input, init.method);

  if (init.body != null && (method === "GET" || method === "HEAD")) {
    throw new TypeError(`customFetch: ${method} requests cannot have a body.`);
  }

  const headers = mergeHeaders(isRequest(input) ? input.headers : undefined, headersInit);

  if (
    typeof init.body === "string" &&
    !headers.has("content-type") &&
    looksLikeJson(init.body)
  ) {
    headers.set("content-type", "application/json");
  }

  if (responseType === "json" && !headers.has("accept")) {
    headers.set("accept", DEFAULT_JSON_ACCEPT);
  }

  // Attach bearer token when an auth getter is configured and no
  // Authorization header has been explicitly provided.
  if (_authTokenGetter && !headers.has("authorization")) {
    const token = await _authTokenGetter();
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
  }

  const requestInfo = { method, url: resolveUrl(input) };

  const response = await fetch(input, { ...init, method, headers });

  if (!response.ok) {
    const errorData = await parseErrorBody(response, method);
    throw new ApiError(response, errorData, requestInfo);
  }

  return (await parseSuccessBody(response, responseType, requestInfo)) as T;
}
