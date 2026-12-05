import { NextResponse } from "next/server";
import { apiError, methodNotAllowed, postNotFound } from "@/lib/api/errors";
import {
  CLAP_MAX_AMOUNT_PER_REQUEST,
  addClaps,
  getClapCounts,
  isValidClapSlug,
} from "@/lib/writing/claps";
import {
  getOrCreateVisitorId,
  withVisitorCookie,
} from "@/lib/writing/visitor";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;

  if (!isValidClapSlug(slug)) {
    return postNotFound(slug);
  }

  const { visitorId, shouldSetCookie } = await getOrCreateVisitorId();
  const counts = await getClapCounts(slug, visitorId);

  return withVisitorCookie(
    NextResponse.json(counts),
    visitorId,
    shouldSetCookie,
  );
}

export async function POST(request: Request, context: RouteContext) {
  const { slug } = await context.params;

  if (!isValidClapSlug(slug)) {
    return postNotFound(slug);
  }

  let amount = 1;
  try {
    const body = (await request.json()) as { amount?: unknown };
    if (typeof body.amount === "number" && Number.isFinite(body.amount)) {
      amount = body.amount;
    }
  } catch {
    amount = 1;
  }

  if (amount < 1 || amount > CLAP_MAX_AMOUNT_PER_REQUEST) {
    return apiError(
      400,
      "invalid_amount",
      `amount must be between 1 and ${CLAP_MAX_AMOUNT_PER_REQUEST}.`,
      `Send a JSON body like {"amount": 1} with an integer from 1 to ${CLAP_MAX_AMOUNT_PER_REQUEST}, or omit the body to add one clap.`,
    );
  }

  const { visitorId, shouldSetCookie } = await getOrCreateVisitorId();
  const counts = await addClaps(slug, visitorId, amount);

  if (!counts) {
    return withVisitorCookie(
      apiError(
        503,
        "service_unavailable",
        "Claps are temporarily unavailable.",
        "The counter store is not reachable. Retry later; reads keep working and return zeros.",
        { "Retry-After": "300" },
      ),
      visitorId,
      shouldSetCookie,
    );
  }

  return withVisitorCookie(
    NextResponse.json(counts),
    visitorId,
    shouldSetCookie,
  );
}

const notAllowed = methodNotAllowed(["GET", "POST"]);
export { notAllowed as PUT, notAllowed as PATCH, notAllowed as DELETE };
