
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  description: string | null;
  image_url: string | null;
  seller_name: string | null;
  seller_email: string | null;
  university: string;
  stock: number;
};

type CartItem = {
  id: number;
  quantity: number;
};

const categories = [
  { name: "All Items", number: "01" },
  { name: "Books", number: "02" },
  { name: "Electronics", number: "03" },
  { name: "Accessories", number: "04" },
];

const inputStyle =
  "w-full border border-[#E3E8EB] bg-white px-4 py-3 text-sm text-[#17232B] outline-none transition focus:border-[#75B9D8]";

const buttonStyle =
  "inline-flex items-center justify-center border border-[#17232B] bg-[#17232B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#314653] disabled:cursor-not-allowed disabled:bg-gray-300";

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Items");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    studentId: "",
    department: "",
    deliveryMethod: "Campus Pickup",
    address: "",
  });

  useEffect(() => {
    async function fetchProducts() {
      setLoadingProducts(true);
      setProductError("");

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("university", "INDUS UNIVERSITY")
        .order("created_at", { ascending: false });

      if (error) {
        setProductError(error.message);
        setDbProducts([]);
      } else {
        setDbProducts((data || []) as Product[]);
      }

      setLoadingProducts(false);
    }

    fetchProducts();
  }, []);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const getProduct = (id: number) =>
    dbProducts.find((product) => product.id === id);

  const subtotal = cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? Number(product.price) * item.quantity : 0);
  }, 0);

  const filteredProducts = dbProducts.filter((product) => {
    const matchesCategory =
      activeCategory === "All Items" ||
      product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  function addToCart(id: number) {
    const product = getProduct(id);
    if (!product || product.stock <= 0) return;

    setCart((previous) => {
      const existing = previous.find((item) => item.id === id);
      const currentQuantity = existing?.quantity || 0;

      if (currentQuantity >= product.stock) {
        window.alert("Sorry! Available stock limit reached.");
        return previous;
      }

      if (existing) {
        return previous.map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { id, quantity: 1 }];
    });

    setIsCartOpen(true);
  }

  function changeQuantity(id: number, amount: number) {
    const product = getProduct(id);

    setCart((previous) =>
      previous
        .map((item) => {
          if (item.id !== id) return item;

          const newQuantity = item.quantity + amount;

          if (product && newQuantity > product.stock) return item;

          return { ...item, quantity: newQuantity };
        })
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(id: number) {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  }

  function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOrderPlaced(true);
  }

  function finishOrder() {
    setCart([]);
    setIsCheckoutOpen(false);
    setOrderPlaced(false);
    setIsCartOpen(false);

    setForm({
      fullName: "",
      phone: "",
      email: "",
      studentId: "",
      department: "",
      deliveryMethod: "Campus Pickup",
      address: "",
    });
  }

  return (
    <main className="min-h-screen bg-[#F8FAFB] text-[#17232B]">

      {/* FONTS */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />

      <style jsx global>{`
        * {
          font-family: "Inter", sans-serif;
        }

        .editorial-heading {
          font-family: "Cormorant Garamond", serif;
          letter-spacing: -0.035em;
        }

        html {
          scroll-behavior: smooth;
        }

        button, a, input, select, textarea {
          -webkit-tap-highlight-color: transparent;
        }

        .product-image {
          transition: transform 500ms ease;
        }

        .product-card:hover .product-image {
          transform: scale(1.035);
        }

        ::selection {
          background: #d8edf7;
          color: #17232b;
        }
      `}</style>

      {/* ANNOUNCEMENT */}
      <div className="bg-[#17232B] px-4 py-2 text-center text-[10px] font-medium tracking-[0.16em] text-white">
        INDUS UNIVERSITY MARKETPLACE · BUY & SELL WITHIN YOUR CAMPUS
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8EB] bg-[#F8FAFB]/95 backdrop-blur-sm">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 lg:px-12">

          <div className="hidden flex-1 items-center gap-8 md:flex">
            <a href="#" className="text-xs font-semibold text-[#17232B]">
              Home
            </a>
            <a href="#categories" className="text-xs text-[#66747C] transition hover:text-[#168BCB]">
              Categories
            </a>
            <a href="#products" className="text-xs text-[#66747C] transition hover:text-[#168BCB]">
              Marketplace
            </a>
          </div>

          <Link href="/" className="flex-1 text-center md:flex-none">
            <span className="editorial-heading text-3xl font-semibold tracking-tight text-[#17232B] sm:text-4xl">
              CampusCart<span className="text-[#75B9D8]">.</span>
            </span>
            <span className="mt-0.5 block text-[8px] font-semibold tracking-[0.25em] text-[#77858D]">
              INDUS UNIVERSITY
            </span>
          </Link>

          <div className="flex flex-1 items-center justify-end gap-4">
            <a
              href="/auth/login"
              className="hidden text-xs font-semibold text-[#17232B] transition hover:text-[#168BCB] sm:block"
            >
              Sign In
            </a>

            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 border border-[#DCE4E8] px-3 py-2 text-xs font-semibold transition hover:border-[#75B9D8]"
            >
              <span>Bag</span>
              <span className="flex h-5 min-w-5 items-center justify-center bg-[#17232B] px-1 text-[10px] text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </nav>

        <div className="flex items-center justify-center gap-7 border-t border-[#E8ECEE] px-4 py-3 md:hidden">
          <a href="#" className="text-[10px] font-semibold">Home</a>
          <a href="#categories" className="text-[10px] text-[#66747C]">Categories</a>
          <a href="#products" className="text-[10px] text-[#66747C]">Marketplace</a>
          <a href="/auth/login" className="text-[10px] text-[#66747C]">Sign In</a>
        </div>
      </header>

      {/* HERO */}
      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-14 lg:px-12 lg:pb-24 lg:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">

          <div className="order-2 lg:order-1">
            <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#168BCB]">
              A marketplace for your campus
            </p>

            <h1 className="editorial-heading max-w-xl text-6xl font-medium leading-[0.95] text-[#17232B] sm:text-7xl lg:text-[88px]">
              Good finds.
              <br />
              Right here.
            </h1>

            <p className="mt-7 max-w-md text-sm leading-7 text-[#697982]">
              Buy and sell books, electronics and everyday essentials
              directly within the INDUS University community.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <a href="#products" className={buttonStyle}>
                Explore Marketplace <span className="ml-3">→</span>
              </a>

              <a
                href="/auth/signup"
                className="border-b border-[#17232B] pb-1 text-xs font-semibold transition hover:border-[#168BCB] hover:text-[#168BCB]"
              >
                Become a Seller
              </a>
            </div>

            <div className="mt-14 grid max-w-md grid-cols-2 border-t border-[#DFE6E9] pt-6">
              <div>
                <p className="editorial-heading text-4xl font-medium">
                  {dbProducts.length.toString().padStart(2, "0")}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#77858D]">
                  Listed Products
                </p>
              </div>

              <div className="border-l border-[#DFE6E9] pl-7">
                <p className="editorial-heading text-4xl font-medium">01</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#77858D]">
                  University
                </p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative overflow-hidden bg-[#E7F0F4]">
              <img
                src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1400&q=85"
                alt="Workspace with laptop and study essentials"
                className="h-[320px] w-full object-cover sm:h-[430px] lg:h-[560px]"
              />
              <div className="absolute bottom-0 left-0 bg-[#F8FAFB] px-5 py-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                  Made for student life
                </p>
                <p className="editorial-heading mt-1 text-2xl">
                  Your campus. Your marketplace.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-[#E1E7EA] bg-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-[#E7EBED] px-5 sm:grid-cols-4 sm:divide-y-0 lg:px-12">
          {[
            ["01", "Student sellers"],
            ["02", "Campus pickup"],
            ["03", "Cash on delivery"],
            ["04", "Local marketplace"],
          ].map(([number, title]) => (
            <div key={number} className="flex items-center gap-3 py-6 sm:justify-center">
              <span className="text-[10px] text-[#168BCB]">{number}</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#4D5B63]">
                {title}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-28">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DFE6E9] pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#168BCB]">
              Browse the marketplace
            </p>
            <h2 className="editorial-heading mt-2 text-5xl font-medium">
              Shop by category
            </h2>
          </div>
          <p className="max-w-xs text-xs leading-6 text-[#77858D]">
            A considered selection of everyday student essentials.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-px border border-[#E1E7EA] bg-[#E1E7EA] sm:grid-cols-4">
          {[
            {
              name: "Books",
              image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=80",
              number: "01",
            },
            {
              name: "Electronics",
              image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&q=80",
              number: "02",
            },
            {
              name: "Accessories",
              image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80",
              number: "03",
            },
            {
              name: "All Items",
              image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=600&q=80",
              number: "04",
            },
          ].map((category) => (
            <button
              key={category.name}
              onClick={() => {
                setActiveCategory(category.name);
                document.getElementById("products")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="group bg-white text-left"
            >
              <div className="overflow-hidden bg-[#EDF3F5]">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-44 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56"
                />
              </div>
              <div className="flex items-center justify-between px-4 py-4 sm:px-5">
                <span className="text-xs font-semibold">{category.name}</span>
                <span className="text-[10px] text-[#8A969C]">{category.number} ↗</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="border-y border-[#E1E7EA] bg-[#F1F6F8]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-28">

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#168BCB]">
                The campus edit
              </p>
              <h2 className="editorial-heading mt-2 text-5xl font-medium">
                Marketplace
              </h2>
              <p className="mt-3 text-xs text-[#77858D]">
                Products listed by your university community.
              </p>
            </div>

            <div className="w-full lg:max-w-sm">
              <label className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.16em] text-[#77858D]">
                Search products
              </label>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by product name..."
                className={inputStyle}
              />
            </div>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-y border-[#DCE5E9] py-4">
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {categories.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setActiveCategory(category.name)}
                  className={`border-b pb-1 text-[10px] font-semibold transition ${
                    activeCategory === category.name
                      ? "border-[#168BCB] text-[#168BCB]"
                      : "border-transparent text-[#697982] hover:text-[#17232B]"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <p className="text-[10px] text-[#77858D]">
              {filteredProducts.length} products
            </p>
          </div>

          {loadingProducts && (
            <div className="py-24 text-center">
              <p className="editorial-heading text-3xl">Loading the marketplace...</p>
              <p className="mt-3 text-xs text-[#77858D]">Please wait a moment.</p>
            </div>
          )}

          {!loadingProducts && productError && (
            <div className="mt-10 border border-red-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-red-700">
                Unable to load products
              </p>
              <p className="mt-2 text-xs text-red-600">{productError}</p>
            </div>
          )}

          {!loadingProducts && !productError && (
            <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-2 sm:gap-x-7 lg:grid-cols-3 xl:grid-cols-4">

              {filteredProducts.map((product) => (
                <article key={product.id} className="product-card group min-w-0">

                  <Link
                    href={`/product/${product.id}`}
                    className="relative block overflow-hidden bg-[#E8EFF2]"
                  >
                    <div className="aspect-[3/4]">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="product-image h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-6xl text-[#A4B5BE]">
                          {product.category === "Books"
                            ? "▤"
                            : product.category === "Electronics"
                            ? "⌘"
                            : "◇"}
                        </div>
                      )}
                    </div>

                    <span className="absolute left-3 top-3 bg-white px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#53636C]">
                      {product.category}
                    </span>
                  </Link>

                  <div className="pt-4">
                    <Link
                      href={`/product/${product.id}`}
                      className="block truncate text-xs font-semibold text-[#17232B] transition hover:text-[#168BCB] sm:text-sm"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold tabular-nums text-[#17232B]">
                        Rs. {Number(product.price).toLocaleString("en-PK")}
                      </span>

                      {product.old_price && (
                        <span className="text-[10px] text-[#9AA4A9] line-through">
                          Rs. {Number(product.old_price).toLocaleString("en-PK")}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[9px] text-[#7B898F]">
                      {product.stock > 0
                        ? `${product.stock} available`
                        : "Currently unavailable"}
                    </p>

                    <button
                      onClick={() => addToCart(product.id)}
                      disabled={product.stock <= 0}
                      className="mt-4 w-full border border-[#17232B] px-3 py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#17232B] transition hover:bg-[#17232B] hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent"
                    >
                      {product.stock > 0 ? "Add to Bag +" : "Out of Stock"}
                    </button>
                  </div>
                </article>
              ))}

              {filteredProducts.length === 0 && (
                <div className="col-span-full py-20 text-center">
                  <h3 className="editorial-heading text-4xl">
                    Nothing here just yet.
                  </h3>
                  <p className="mt-3 text-xs text-[#77858D]">
                    Try another search or category.
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setActiveCategory("All Items");
                    }}
                    className="mt-6 border-b border-[#17232B] pb-1 text-xs font-semibold"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SELLER SECTION */}
      <section id="about" className="mx-auto max-w-[1440px] px-5 py-20 lg:px-12 lg:py-28">
        <div className="grid overflow-hidden border border-[#E0E7EA] bg-white md:grid-cols-2">
          <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-16">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#168BCB]">
              For student sellers
            </p>

            <h2 className="editorial-heading mt-4 text-5xl font-medium leading-[1.05] sm:text-6xl">
              Give your things a second life.
            </h2>

            <p className="mt-5 max-w-md text-xs leading-7 text-[#77858D]">
              Have books, gadgets or other essentials you no longer use?
              List them on CampusCart and connect with buyers at your university.
            </p>

            <div className="mt-8">
              <a href="/auth/signup" className={buttonStyle}>
                Start Selling <span className="ml-3">→</span>
              </a>
            </div>
          </div>

          <div className="min-h-[300px] bg-[#E6F0F4]">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=85"
              alt="Students working together"
              className="h-full min-h-[300px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#17232B] text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-14 lg:px-12 lg:py-20">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">

            <div>
              <p className="editorial-heading text-4xl font-semibold">
                CampusCart<span className="text-[#75B9D8]">.</span>
              </p>
              <p className="mt-4 max-w-xs text-xs leading-7 text-[#AAB8BF]">
                A student marketplace for buying and selling within
                the INDUS University community.
              </p>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#75B9D8]">
                Explore
              </p>
              <div className="mt-5 flex flex-col gap-4 text-xs text-[#D2DBDF]">
                <a href="#products" className="hover:text-[#75B9D8]">Marketplace</a>
                <a href="#categories" className="hover:text-[#75B9D8]">Categories</a>
                <a href="/auth/signup" className="hover:text-[#75B9D8]">Become a Seller</a>
              </div>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#75B9D8]">
                Account
              </p>
              <div className="mt-5 flex flex-col gap-4 text-xs text-[#D2DBDF]">
                <a href="/auth/login" className="hover:text-[#75B9D8]">Sign In</a>
                <a href="/auth/signup" className="hover:text-[#75B9D8]">Create Account</a>
                <a href="#about" className="hover:text-[#75B9D8]">About CampusCart</a>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[#35434A] pt-7 sm:flex-row">
            <p className="text-[10px] text-[#AAB8BF]">
              © 2026 CampusCart. All rights reserved.
            </p>
            <p className="text-[10px] text-[#AAB8BF]">
              Made for INDUS University.
            </p>
          </div>
        </div>
      </footer>

      {/* CART DRAWER */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-[#111B21]/50"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-[460px] flex-col bg-[#F8FAFB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E1E7EA] px-6 py-6">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                  Your selection
                </p>
                <h2 className="editorial-heading mt-1 text-3xl">
                  Shopping Bag
                </h2>
                <p className="mt-1 text-[10px] text-[#77858D]">
                  {cartCount} items
                </p>
              </div>

              <button
                onClick={() => setIsCartOpen(false)}
                className="border border-[#DDE5E9] px-3 py-2 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="editorial-heading text-4xl">
                    Your bag is empty.
                  </p>
                  <p className="mt-3 max-w-xs text-xs leading-6 text-[#77858D]">
                    Browse the marketplace and add something you need.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-7 border-b border-[#17232B] pb-1 text-xs font-semibold"
                  >
                    Continue Shopping →
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cart.map((item) => {
                    const product = getProduct(item.id);
                    if (!product) return null;

                    return (
                      <div key={item.id} className="flex gap-4 border-b border-[#E1E7EA] pb-6">
                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#E8EFF2]">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-3xl">◇</div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold">{product.name}</p>
                          <p className="mt-2 text-xs tabular-nums">
                            Rs. {Number(product.price).toLocaleString("en-PK")}
                          </p>

                          <div className="mt-4 flex items-center gap-3">
                            <button
                              onClick={() => changeQuantity(product.id, -1)}
                              className="flex h-7 w-7 items-center justify-center border border-[#DDE5E9] text-sm"
                            >
                              −
                            </button>
                            <span className="text-xs tabular-nums">{item.quantity}</span>
                            <button
                              onClick={() => changeQuantity(product.id, 1)}
                              disabled={item.quantity >= product.stock}
                              className="flex h-7 w-7 items-center justify-center border border-[#DDE5E9] text-sm disabled:opacity-40"
                            >
                              +
                            </button>

                            <button
                              onClick={() => removeItem(product.id)}
                              className="ml-auto text-[10px] text-[#77858D] underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-[#E1E7EA] bg-white p-6">
              <div className="flex justify-between text-xs text-[#77858D]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  Rs. {subtotal.toLocaleString("en-PK")}
                </span>
              </div>

              <p className="mt-3 text-[10px] leading-5 text-[#929DA2]">
                Delivery charges, if applicable, will be confirmed separately.
              </p>

              <button
                disabled={cart.length === 0}
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className={`${buttonStyle} mt-6 w-full`}
              >
                Proceed to Checkout →
              </button>

              <button
                onClick={() => setIsCartOpen(false)}
                className="mt-3 w-full py-3 text-xs font-semibold text-[#66747C]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-[#F8FAFB]">
          <div className="mx-auto max-w-[1100px] px-5 py-8 md:py-12">

            <div className="flex items-center justify-between border-b border-[#E1E7EA] pb-6">
              <button
                onClick={() => {
                  setIsCheckoutOpen(false);
                  setOrderPlaced(false);
                }}
                className="text-xs font-semibold text-[#168BCB]"
              >
                ← Back to Shopping
              </button>

              <Link href="/" className="editorial-heading text-2xl font-semibold">
                CampusCart.
              </Link>
            </div>

            {orderPlaced ? (
              <div className="mx-auto mt-16 max-w-xl border border-[#E1E7EA] bg-white p-8 text-center md:p-12">
                <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#B9DCCB] text-2xl text-[#367A55]">
                  ✓
                </div>

                <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#367A55]">
                  Order confirmation
                </p>

                <h1 className="editorial-heading mt-3 text-5xl">
                  Thank you, {form.fullName}.
                </h1>

                <p className="mt-5 text-xs leading-7 text-[#77858D]">
                  Your demo order has been placed successfully.
                  This is a frontend demonstration; no real payment
                  or database order has been created.
                </p>

                <div className="mt-8 border border-[#E1E7EA] p-5 text-left">
                  <div className="flex justify-between gap-4 text-xs">
                    <span className="text-[#77858D]">University</span>
                    <span className="font-semibold">INDUS UNIVERSITY</span>
                  </div>

                  <div className="mt-4 flex justify-between gap-4 text-xs">
                    <span className="text-[#77858D]">Payment</span>
                    <span className="font-semibold">Cash on Delivery</span>
                  </div>

                  <div className="mt-4 flex justify-between gap-4 text-xs">
                    <span className="text-[#77858D]">Delivery</span>
                    <span className="font-semibold">{form.deliveryMethod}</span>
                  </div>

                  <div className="mt-4 flex justify-between gap-4 border-t border-[#E1E7EA] pt-4 text-xs">
                    <span className="font-semibold">Order Total</span>
                    <span className="font-bold tabular-nums">
                      Rs. {subtotal.toLocaleString("en-PK")}
                    </span>
                  </div>
                </div>

                <button
                  onClick={finishOrder}
                  className={`${buttonStyle} mt-8 w-full`}
                >
                  Continue Shopping →
                </button>
              </div>
            ) : (
              <>
                <div className="mt-12">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                    Almost there
                  </p>
                  <h1 className="editorial-heading mt-2 text-6xl">
                    Checkout
                  </h1>
                  <p className="mt-3 text-xs text-[#77858D]">
                    Complete your student details to place your order.
                  </p>
                </div>

                <form
                  onSubmit={placeOrder}
                  className="mt-10 grid items-start gap-8 lg:grid-cols-[1.5fr_0.9fr]"
                >
                  <div className="border border-[#E1E7EA] bg-white p-6 md:p-8">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                      01 — Customer information
                    </p>

                    <h2 className="editorial-heading mt-2 text-3xl">
                      Student details
                    </h2>

                    <div className="mt-7 space-y-5">
                      <div>
                        <label className="mb-2 block text-[10px] font-semibold">Full Name *</label>
                        <input
                          required
                          type="text"
                          value={form.fullName}
                          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                          placeholder="Your full name"
                          className={inputStyle}
                        />
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-[10px] font-semibold">Mobile Number *</label>
                          <input
                            required
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="03XXXXXXXXX"
                            className={inputStyle}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-[10px] font-semibold">Email Address *</label>
                          <input
                            required
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="you@example.com"
                            className={inputStyle}
                          />
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-[10px] font-semibold">Student ID *</label>
                          <input
                            required
                            type="text"
                            value={form.studentId}
                            onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                            placeholder="Your student ID"
                            className={inputStyle}
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-[10px] font-semibold">Department *</label>
                          <select
                            required
                            value={form.department}
                            onChange={(e) => setForm({ ...form, department: e.target.value })}
                            className={inputStyle}
                          >
                            <option value="">Select Department</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Software Engineering">Software Engineering</option>
                            <option value="Business Administration">Business Administration</option>
                            <option value="Media Sciences">Media Sciences</option>
                            <option value="Architecture">Architecture</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-[10px] font-semibold">University</label>
                        <input
                          value="INDUS UNIVERSITY"
                          readOnly
                          className={`${inputStyle} bg-[#F5F8F9]`}
                        />
                      </div>
                    </div>

                    <div className="mt-9 border-t border-[#E1E7EA] pt-8">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                        02 — Delivery
                      </p>

                      <h2 className="editorial-heading mt-2 text-3xl">
                        Delivery information
                      </h2>

                      <label className="mb-2 mt-6 block text-[10px] font-semibold">
                        Delivery Method *
                      </label>

                      <select
                        required
                        value={form.deliveryMethod}
                        onChange={(e) => setForm({ ...form, deliveryMethod: e.target.value })}
                        className={inputStyle}
                      >
                        <option value="Campus Pickup">Campus Pickup</option>
                        <option value="Home Delivery">Home Delivery</option>
                      </select>

                      <label className="mb-2 mt-5 block text-[10px] font-semibold">
                        Delivery Address
                      </label>

                      <textarea
                        rows={3}
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="Enter your address for home delivery..."
                        className={`${inputStyle} resize-none`}
                      />
                    </div>

                    <div className="mt-9 border-t border-[#E1E7EA] pt-8">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                        03 — Payment
                      </p>

                      <h2 className="editorial-heading mt-2 text-3xl">
                        Payment method
                      </h2>

                      <div className="mt-5 flex items-center justify-between border border-[#A8CDDF] bg-[#F1F8FB] p-5">
                        <div>
                          <p className="text-xs font-semibold">Cash on Delivery</p>
                          <p className="mt-1 text-[10px] text-[#77858D]">
                            Pay when you receive your order.
                          </p>
                        </div>
                        <span className="text-sm text-[#168BCB]">✓</span>
                      </div>
                    </div>
                  </div>

                  {/* ORDER SUMMARY */}
                  <div className="border border-[#E1E7EA] bg-white p-6 lg:sticky lg:top-8">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#168BCB]">
                      Your selection
                    </p>

                    <h2 className="editorial-heading mt-2 text-3xl">
                      Order summary
                    </h2>

                    <p className="mt-2 text-[10px] text-[#77858D]">
                      {cartCount} items in your order
                    </p>

                    <div className="mt-7 space-y-5">
                      {cart.map((item) => {
                        const product = getProduct(item.id);
                        if (!product) return null;

                        return (
                          <div key={item.id} className="flex items-center gap-3">
                            <div className="h-14 w-12 shrink-0 overflow-hidden bg-[#E8EFF2]">
                              {product.image_url ? (
                                <img
                                  src={product.image_url}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">◇</div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[10px] font-semibold">{product.name}</p>
                              <p className="mt-1 text-[10px] text-[#77858D]">
                                Quantity: {item.quantity}
                              </p>
                            </div>

                            <p className="text-[10px] font-semibold tabular-nums">
                              Rs. {(Number(product.price) * item.quantity).toLocaleString("en-PK")}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-7 space-y-4 border-t border-[#E1E7EA] pt-6">
                      <div className="flex justify-between text-xs text-[#77858D]">
                        <span>Subtotal</span>
                        <span>Rs. {subtotal.toLocaleString("en-PK")}</span>
                      </div>

                      <div className="flex justify-between text-xs text-[#77858D]">
                        <span>Delivery Charges</span>
                        <span>To be confirmed</span>
                      </div>

                      <div className="flex justify-between border-t border-[#E1E7EA] pt-5 text-sm font-bold">
                        <span>Total</span>
                        <span className="tabular-nums">
                          Rs. {subtotal.toLocaleString("en-PK")}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={cart.length === 0}
                      className={`${buttonStyle} mt-7 w-full`}
                    >
                      Place Order →
                    </button>

                    <p className="mt-4 text-center text-[9px] leading-5 text-[#929DA2]">
                      This is currently a frontend demo. No real order or payment is created.
                    </p>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
