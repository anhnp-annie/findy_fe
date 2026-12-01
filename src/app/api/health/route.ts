import { connection } from 'next/server';

export const GET = async (): Promise<Response> => {
  // Opt out of prerendering: health must reflect the live process.
  await connection();
  return Response.json({ status: 'ok', uptime: process.uptime() });
};
