import { z } from "zod";

import { polarServerUrl } from "./polar";

const metadataValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
]);

const rawBenefitSchema = z
  .object({
    description: z.string().nullable().optional(),
  })
  .passthrough();

const rawPriceSchema = z
  .object({
    amount_type: z.string().optional(),
    price_amount: z.number().nullable().optional(),
    recurring_interval: z.string().nullable().optional(),
  })
  .passthrough();

const rawProductSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable().optional(),
    recurring_interval: z.string().nullable().optional(),
    metadata: z.record(metadataValueSchema).optional().default({}),
    prices: z.array(rawPriceSchema).optional().default([]),
    benefits: z.array(rawBenefitSchema).optional().default([]),
  })
  .passthrough();

const rawProductListSchema = z
  .object({
    items: z.array(rawProductSchema),
  })
  .passthrough();

const rawCustomerStateSchema = z
  .object({
    active_subscriptions: z
      .array(
        z
          .object({
            product_id: z.string(),
          })
          .passthrough(),
      )
      .optional()
      .default([]),
  })
  .passthrough();

const checkoutSchema = z
  .object({
    url: z.string().url(),
  })
  .passthrough();

export type PolarProduct = {
  id: string;
  name: string;
  description: string | null;
  metadata: Record<string, string | number | boolean | null>;
  prices: {
    amountType: string;
    priceAmount: number;
    recurringInterval: string | null;
  }[];
  benefits: {
    description: string;
  }[];
};

export type PolarCustomerState = {
  activeSubscriptions: {
    productId: string;
  }[];
};

type CreatePolarCheckoutParams = {
  customerExternalId: string;
  products: string[];
  successUrl: string;
  metadata?: Record<string, string | number | boolean>;
  customFieldData?: Record<string, string | number | boolean>;
};

const getAccessToken = () => {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;

  if (!accessToken) {
    throw new Error("Missing POLAR_ACCESS_TOKEN");
  }

  return accessToken;
};

const polarFetch = async (path: string) => {
  const response = await fetch(`${polarServerUrl}${path}`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${getAccessToken()}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Polar request failed with status ${response.status}`);
  }

  return response.json();
};

const polarPost = async (path: string, body: unknown) => {
  const response = await fetch(`${polarServerUrl}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${getAccessToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Polar request failed with status ${response.status}`);
  }

  return response.json();
};

const mapProduct = (product: z.infer<typeof rawProductSchema>): PolarProduct => ({
  id: product.id,
  name: product.name,
  description: product.description ?? null,
  metadata: product.metadata,
  prices: product.prices.map((price) => ({
    amountType: price.amount_type ?? "fixed",
    priceAmount: price.price_amount ?? 0,
    recurringInterval: price.recurring_interval ?? product.recurring_interval ?? null,
  })),
  benefits: product.benefits
    .map((benefit) => benefit.description?.trim())
    .filter((description): description is string => Boolean(description))
    .map((description) => ({ description })),
});

export const listPolarProducts = async () => {
  const searchParams = new URLSearchParams({
    is_archived: "false",
    is_recurring: "true",
  });
  searchParams.append("sorting", "price_amount");

  const data = await polarFetch(`/v1/products/?${searchParams.toString()}`);
  const products = rawProductListSchema.parse(data);

  return products.items.map(mapProduct);
};

export const createPolarCheckout = async ({
  customerExternalId,
  products,
  successUrl,
  metadata,
  customFieldData,
}: CreatePolarCheckoutParams) => {
  const checkout = await polarPost("/v1/checkouts/", {
    allow_discount_codes: true,
    custom_field_data: customFieldData,
    customer_external_id: customerExternalId,
    is_business_customer: false,
    metadata,
    products,
    require_billing_address: false,
    success_url: successUrl,
  });

  return checkoutSchema.parse(checkout);
};

export const getPolarProduct = async (id: string) => {
  const data = await polarFetch(`/v1/products/${encodeURIComponent(id)}`);
  const product = rawProductSchema.parse(data);

  return mapProduct(product);
};

export const getPolarCustomerState = async (
  externalId: string,
): Promise<PolarCustomerState> => {
  const response = await fetch(
    `${polarServerUrl}/v1/customers/external/${encodeURIComponent(
      externalId,
    )}/state`,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${getAccessToken()}`,
      },
      cache: "no-store",
    },
  );

  if (response.status === 404) {
    return { activeSubscriptions: [] };
  }

  if (!response.ok) {
    throw new Error(`Polar request failed with status ${response.status}`);
  }

  const customer = rawCustomerStateSchema.parse(await response.json());

  return {
    activeSubscriptions: customer.active_subscriptions.map((subscription) => ({
      productId: subscription.product_id,
    })),
  };
};
