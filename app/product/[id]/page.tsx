
"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  description: string | null;
  image_url: string | null;
  seller_name: string | null;
  university: string;
  stock: number;
};

function ProductDetailsContent() {
  const params = useParams();
  const id = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("university", "INDUS UNIVERSITY")
        .maybeSingle();

      if (error) {
        setMessage(error.message);
      } else {
        setProduct(data as Product | null);
      }

      setLoading(false);
    }

    if (id) fetchProduct();
  }, [id]);

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("en-PK");

  if (loading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[#FAF9F6]"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <div className="text-center">
          <p className="font-serif text-3xl text-[#161614]">
            CampusCart
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#6E6B64]">
            Loading product...
          </p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main
        className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 text-center"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />

        <p className="text-xs uppercase tracking-[0.25em] text-[#6E6B64]">
          CampusCart / Store
        </p>

        <h1
          className="mt-5 text-5xl text-[#161614]"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          Product not found
        </h1>

        <p className="mt-4 max-w-md text-sm leading-7 text-[#6E6B64]">
          {message || "This product may have been removed or is no longer available."}
        </p>

        <Link
          href="/"
          className="mt-8 border border-[#161614] px-8 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#161614] transition hover:bg-[#161614] hover:text-white"
        >
          Back to Store
        </Link>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen bg-[#FAF9F6] text-[#161614]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Navigation */}
      <nav className="border-b border-[#E4E0D8] px-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between py-5">
          <Link
            href="/"
            className="text-3xl font-semibold tracking-tight text-[#161614]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            CampusCart<span className="text-[#A29C90]">.</span>
          </Link>

          <Link
            href="/"
            className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6E6B64] transition hover:text-[#161614]"
          >
            ← Back to Store
          </Link>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8B867D]">
          Home / {product.category} / {product.name}
        </p>
      </div>

      {/* Product Details */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 md:grid-cols-2 md:gap-16 md:py-16">
        {/* Product Image */}
        <div className="flex min-h-[350px] items-center justify-center border border-[#E4E0D8] bg-white p-5 sm:min-h-[500px] sm:p-10">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="max-h-[520px] w-full object-contain"
            />
          ) : (
            <div className="text-center">
              <span className="text-6xl">📦</span>
              <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-[#8B867D]">
                No image available
              </p>
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="flex flex-col justify-center py-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#8B867D]">
            {product.category}
          </p>

          <h1
            className="mt-5 text-5xl font-medium leading-[1.05] text-[#161614] sm:text-6xl"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {product.name}
          </h1>

          <div className="mt-7 border-b border-[#E4E0D8] pb-7">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-2xl font-semibold tracking-tight">
                Rs. {formatPrice(product.price)}
              </span>

              {product.old_price && product.old_price > product.price && (
                <span className="text-base text-[#9A958C] line-through">
                  Rs. {formatPrice(product.old_price)}
                </span>
              )}

              {product.old_price && product.old_price > product.price && (
                <span className="border border-[#E4E0D8] px-2 py-1 text-[9px] uppercase tracking-wider text-[#6E6B64]">
                  Special Price
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="border-b border-[#E4E0D8] py-7">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B867D]">
              Product Description
            </p>

            <p className="whitespace-pre-wrap text-sm leading-8 text-[#6E6B64]">
              {product.description ||
                "No description provided by the seller."}
            </p>
          </div>

          {/* Product Information */}
          <div className="space-y-5 border-b border-[#E4E0D8] py-7">
            <div className="flex justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.15em] text-[#8B867D]">
                Seller
              </span>
              <span className="text-right text-sm font-medium">
                {product.seller_name || "CampusCart Seller"}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.15em] text-[#8B867D]">
                University
              </span>
              <span className="text-right text-sm font-medium">
                INDUS University
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-[10px] uppercase tracking-[0.15em] text-[#8B867D]">
                Availability
              </span>
              <span
                className={`text-right text-sm font-medium ${
                  product.stock > 0 ? "text-[#52664C]" : "text-[#A34D42]"
                }`}
              >
                {product.stock > 0
                  ? `${product.stock} Available`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          {/* Action */}
          <Link
            href="/"
            className="mt-8 flex w-full items-center justify-center border border-[#161614] bg-[#161614] px-7 py-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-transparent hover:text-[#161614]"
          >
            Continue Shopping
          </Link>

          <p className="mt-5 text-center text-[9px] uppercase tracking-[0.18em] text-[#969087]">
            Exclusively for INDUS University
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-10 border-t border-[#E4E0D8] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p
            className="text-2xl text-[#161614]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            CampusCart.
          </p>

          <p className="text-[9px] uppercase tracking-[0.16em] text-[#8B867D]">
            A marketplace for the INDUS University community
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function ProductDetails() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
          <p className="text-xs uppercase tracking-[0.2em] text-[#6E6B64]">
            Loading product...
          </p>
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
