export const config = { runtime: 'edge' };

export default async function handler(request) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: cors });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const name = String(body.name || '').trim().slice(0, 80);
    const notifications = body.notifications === true || body.notifications === 'YES' || body.notifications === 'true';
    const rating = body.rating != null ? String(body.rating) : '';
    const feedback = String(body.feedback || '').slice(0, 500);

    if (!email && !rating) {
      return Response.json({ error: 'Email is required' }, { status: 400, headers: cors });
    }

    const owner = (process.env.OWNER_EMAIL || 'lochlan.nulk@gmail.com').trim();

    const subject = rating
      ? 'ZORVYNT rating: ' + rating
      : notifications
        ? 'ZORVYNT update signup: ' + email
        : 'ZORVYNT account: ' + (email || 'unknown');

    const form = new URLSearchParams();
    form.set('_subject', subject);
    form.set('_captcha', 'false');
    form.set('_template', 'table');
    form.set('from_name', name || 'ZORVYNT user');
    if (email) form.set('subscriber_email', email);
    form.set('wants_updates', notifications ? 'YES' : 'NO');
    if (name) form.set('name', name);
    if (rating) form.set('rating', rating);
    if (feedback) form.set('feedback', feedback);
    form.set('source', 'zorvynt-five.vercel.app');
    form.set('time', new Date().toISOString());

    const url = 'https://formsubmit.co/ajax/' + encodeURIComponent(owner);
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json'
      },
      body: form.toString(),
      signal: AbortSignal.timeout(12000)
    });

    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 200) }; }

    if (!res.ok) {
      return Response.json(
        { error: data.message || data.error || ('Email service HTTP ' + res.status), detail: data },
        { status: 502, headers: cors }
      );
    }

    return Response.json(
      { ok: true, sent: true, to: owner, subscriber: email || null },
      { headers: cors }
    );
  } catch (e) {
    return Response.json(
      { error: e.message || 'Failed to send' },
      { status: 500, headers: cors }
    );
  }
}
