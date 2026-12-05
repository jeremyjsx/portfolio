import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site/site";

/** Stable machine-readable error codes. Documented in /openapi.json. */
export const API_ERROR_CODES = [
  "not_found",
  "post_not_found",
  "invalid_amount",
  "method_not_allowed",
  "service_unavailable",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

/**
 * RFC 9457 problem details, extended with `code` (stable identifier) and
 * `hint` (how to recover). Served as `application/problem+json`.
 */
export type ApiProblem = {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: ApiErrorCode;
  hint: string;
  docs: string;
};

const TITLES: Record<number, string> = {
  400: "Bad Request",
  404: "Not Found",
  405: "Method Not Allowed",
  503: "Service Unavailable",
};

export function apiProblem(
  status: number,
  code: ApiErrorCode,
  detail: string,
  hint: string,
): ApiProblem {
  return {
    type: `${SITE_URL}/developers#${code}`,
    title: TITLES[status] ?? "Error",
    status,
    detail,
    code,
    hint,
    docs: `${SITE_URL}/openapi.json`,
  };
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  detail: string,
  hint: string,
  headers?: HeadersInit,
): NextResponse {
  return NextResponse.json(apiProblem(status, code, detail, hint), {
    status,
    headers: {
      "Content-Type": "application/problem+json",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

export function postNotFound(slug: string): NextResponse {
  return apiError(
    404,
    "post_not_found",
    `No published post with slug "${slug}".`,
    `List published posts at ${SITE_URL}/writing (or ${SITE_URL}/md/writing) and use the last path segment of a post URL as the slug.`,
  );
}

export function methodNotAllowed(allow: string[]): () => NextResponse {
  return () =>
    apiError(
      405,
      "method_not_allowed",
      `This endpoint only supports ${allow.join(", ")}.`,
      `Retry with one of: ${allow.join(", ")}. See ${SITE_URL}/openapi.json.`,
      { Allow: allow.join(", ") },
    );
}

export function routeNotFound(pathname: string): NextResponse {
  return apiError(
    404,
    "not_found",
    `No API endpoint at ${pathname}.`,
    `See ${SITE_URL}/api for the endpoint index and ${SITE_URL}/openapi.json for the full spec.`,
  );
}
