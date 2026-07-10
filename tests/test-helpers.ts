export const sub2Success = <T>(data: T, status = 200) =>
  new Response(JSON.stringify({ code: 0, message: "success", data }), {
    status,
    headers: { "content-type": "application/json" },
  });

export const sub2Error = (status: number, message: string, reason?: string) =>
  new Response(JSON.stringify({ code: status, message, reason }), {
    status,
    headers: { "content-type": "application/json" },
  });
