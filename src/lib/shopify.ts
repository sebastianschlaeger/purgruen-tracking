import type { ShopifyProduct } from '../types/tracking';

const SHOPIFY_DOMAIN = import.meta.env.VITE_SHOPIFY_DOMAIN || '';
const STOREFRONT_TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN || '';
const COLLECTION_HANDLE = 'bestseller';

const QUERY = `
  query GetBestsellers($handle: String!) {
    collection(handle: $handle) {
      products(first: 4) {
        edges {
          node {
            id
            title
            handle
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            images(first: 1) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
            onlineStoreUrl
          }
        }
      }
    }
  }
`;

let cachedProducts: ShopifyProduct[] | null = null;
let cacheExpiry = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function getBestsellers(): Promise<ShopifyProduct[]> {
  if (cachedProducts && Date.now() < cacheExpiry) {
    return cachedProducts;
  }

  if (!SHOPIFY_DOMAIN || !STOREFRONT_TOKEN) {
    console.warn('Shopify credentials not configured');
    return [];
  }

  try {
    const res = await fetch(`https://${SHOPIFY_DOMAIN}/api/2024-01/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { handle: COLLECTION_HANDLE },
      }),
    });

    const json = await res.json();
    const products = json.data?.collection?.products?.edges?.map(
      (edge: any) => edge.node
    ) || [];

    cachedProducts = products;
    cacheExpiry = Date.now() + CACHE_DURATION;
    return products;
  } catch (e) {
    console.error('Shopify fetch failed:', e);
    return cachedProducts || [];
  }
}
