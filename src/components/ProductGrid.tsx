import { useEffect, useState } from 'react';
import { getBestsellers } from '../lib/shopify';
import type { ShopifyProduct } from '../types/tracking';

export default function ProductGrid() {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);

  useEffect(() => {
    getBestsellers().then(setProducts);
  }, []);

  if (products.length === 0) return null;

  return (
    <div className="px-6 mb-8">
      <h2 className="text-base font-bold text-gray-800 mb-1">Unsere Bestseller</h2>
      <p className="text-[13px] text-gray-500 mb-4">Das koennte dir auch gefallen</p>
      <div className="grid grid-cols-2 gap-3">
        {products.map(product => {
          const image = product.images.edges[0]?.node;
          const price = parseFloat(product.priceRange.minVariantPrice.amount);
          return (
            <a
              key={product.id}
              href={product.onlineStoreUrl || `https://${import.meta.env.VITE_SHOPIFY_DOMAIN}/products/${product.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {image && (
                <img
                  src={image.url}
                  alt={image.altText || product.title}
                  className="w-full aspect-square object-cover bg-green-50"
                />
              )}
              <div className="p-3">
                <p className="text-[13px] font-medium leading-tight line-clamp-2 mb-1">{product.title}</p>
                <p className="text-[15px] font-bold text-green-800">{price.toFixed(2).replace('.', ',')} €</p>
              </div>
              <div className="mx-3 mb-3">
                <span className="block text-center py-2 bg-green-800 text-white text-xs font-semibold rounded-md">
                  Jetzt kaufen →
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
