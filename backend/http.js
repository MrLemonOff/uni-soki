import { NextResponse } from "next/server";

export const json = (data, status = 200) => NextResponse.json(data, { status });

export const fail = (status, errors, message) =>
  NextResponse.json({ ok: false, ...(errors ? { errors } : {}), ...(message ? { message } : {}) }, { status });

export const unauthorized = () => fail(401, null, "unauthorized");

export const readBody = (request) => request.json().catch(() => ({}));
