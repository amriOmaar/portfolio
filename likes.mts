import { getStore } from "@netlify/blobs";

const headers = { "Cache-Control": "no-store" };

export default async (req: Request) => {
  const store = getStore("likes");
  const current = Number((await store.get("count")) ?? 0);

  if (req.method === "POST") {
    const next = current + 1;
    await store.set("count", String(next));
    return Response.json({ count: next }, { headers });
  }

  if (req.method === "DELETE") {
    const next = Math.max(0, current - 1);
    await store.set("count", String(next));
    return Response.json({ count: next }, { headers });
  }

  return Response.json({ count: current }, { headers });
};

export const config = { path: "/api/likes" };