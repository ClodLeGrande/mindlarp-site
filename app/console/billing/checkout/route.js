import { requireUser, requireCsrf } from '@/src/server/auth.js';
import { billingConfigured } from '@/src/server/config.js';
import { createCheckout, paymentProviderStatus } from '@/src/server/payments.js';
import { htmlResponse } from '@/src/server/html.jsx';
import { billingContent } from '@/src/views/console.js';
import { notFoundContent } from '@/src/views/public.js';
import { formRedirect, readForm } from '@/src/server/responses.js';
import { plans } from '@/src/content.js';

export async function POST(request) {
  const auth = await requireUser();
  const { body, error: bodyError } = await readForm(request);
  if (bodyError) return bodyError;
  if (!requireCsrf(Object.fromEntries(body), auth))
    return htmlResponse(notFoundContent(), 'Forbidden', 403);

  const { user, session } = auth;
  const providers = paymentProviderStatus();
  const options = {
    user,
    csrf: session.csrf,
    path: '/console/billing',
    configured: billingConfigured(),
    paymentProviders: providers,
  };
  if (body.get('consent') !== 'accepted') {
    return htmlResponse(
      billingContent({
        ...options,
        error: 'You must accept the Terms of Service and Privacy Policy to continue.',
      }),
      'Billing',
      400,
      options,
    );
  }

  const provider = body.get('provider');
  const plan = plans.find(item => item.id === body.get('planId'));
  if (!plan || !['platega', 'rollypay'].includes(provider) || !providers[provider]) {
    return htmlResponse(
      billingContent({
        ...options,
        error: 'Choose a configured payment provider and a valid plan.',
      }),
      'Billing',
      400,
      options,
    );
  }

  try {
    const checkout = await createCheckout({
      provider,
      user,
      plan,
      origin: new URL(request.url).origin,
    });
    return formRedirect(request, checkout.url);
  } catch (error) {
    console.error(`Payment checkout (${provider}) failed: ${error.message}`);
    return htmlResponse(
      billingContent({
        ...options,
        error: 'Checkout could not be started. Check the provider configuration and try again.',
      }),
      'Billing',
      502,
      options,
    );
  }
}
