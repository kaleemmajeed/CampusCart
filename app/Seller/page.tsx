
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  seller_email: string | null;
  university: string;
  stock: number;
};

const emptyForm = {
  name: "",
  category: "Books",
  price: "",
  old_price: "",
  description: "",
  image_url: "",
  seller_name: "",
  seller_email: "",
  stock: "1",
};

const inputClass =
  "mt-2 w-full border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3 text-sm text-[#161614] outline-none transition placeholder:text-[#A5A097] focus:border-[#161614]";

const labelClass =
  "block text-[11px] font-semibold tracking-[0.12em] text-[#6E6B64]";

export default function SellerDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  async function fetchProducts(ownerId = sellerId) {
    if (!ownerId) return;

    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("university", "INDUS UNIVERSITY")
      .eq("seller_id", ownerId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    window.location.href = "/auth/login";
  }

  async function uploadProductImage() {
    if (!imageFile) return null;

    const fileName = `${Date.now()}-${imageFile.name.replace(
      /[^a-zA-Z0-9.-]/g,
      "-"
    )}`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(fileName, imageFile, {
        contentType: imageFile.type,
      });

    if (error) {
      throw new Error(error.message);
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  useEffect(() => {
    async function checkUser() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        window.location.href = "/auth/login";
        return;
      }

      setUserEmail(user.email || "");
      setSellerId(user.id);
      setCheckingAuth(false);
      await fetchProducts(user.id);
    }

    checkUser();
  }, []);

  async function addProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const uploadedImageUrl = await uploadProductImage();

      const { error } = await supabase.from("products").insert({
        name: form.name,
        category: form.category,
        price: Number(form.price),
        old_price: form.old_price ? Number(form.old_price) : null,
        description: form.description || null,
        image_url: uploadedImageUrl || form.image_url || null,
        seller_name: form.seller_name,
        seller_email: form.seller_email,
        seller_id: sellerId,
        university: "INDUS UNIVERSITY",
        stock: Number(form.stock),
      });

      if (error) throw error;

      setMessage("Product successfully added!");
      setForm({ ...emptyForm });
      setImageFile(null);
      setShowForm(false);
      await fetchProducts();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editingId === null) return;

    setSaving(true);
    setMessage("");

    try {
      const uploadedImageUrl = await uploadProductImage();

      const { error } = await supabase
        .from("products")
        .update({
          name: form.name,
          category: form.category,
          price: Number(form.price),
          old_price: form.old_price ? Number(form.old_price) : null,
          description: form.description || null,
          image_url: uploadedImageUrl || form.image_url || null,
          seller_name: form.seller_name,
          seller_email: form.seller_email,
          stock: Number(form.stock),
        })
        .eq("id", editingId)
        .eq("seller_id", sellerId);

      if (error) throw error;

      setMessage("Product updated successfully!");
      setEditingId(null);
      setShowForm(false);
      setForm({ ...emptyForm });
      setImageFile(null);

      await fetchProducts();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .eq("seller_id", sellerId);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Product deleted successfully!");
      await fetchProducts();
    }
  }

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setImageFile(null);
    setShowForm(true);
    setMessage("");
  }

  if (checkingAuth) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#FAF9F6]"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <p className="text-sm tracking-[0.12em] text-[#6E6B64]">
          CHECKING AUTHENTICATION...
        </p>
      </div>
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

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-[#E4E0D8] bg-[#FAF9F6] p-7 md:flex md:flex-col">
        <Link
          href="/"
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          CampusCart<span className="text-[#9B8D78]">.</span>
        </Link>

        <div className="mt-12 border-b border-[#E4E0D8] pb-7">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#9B968C]">
            SIGNED IN AS
          </p>
          <p className="mt-3 break-all text-xs leading-6 text-[#514E47]">
            {userEmail}
          </p>
        </div>

        <p className="mb-4 mt-9 text-[10px] font-semibold tracking-[0.2em] text-[#9B968C]">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          <div className="border-l-2 border-[#161614] bg-white px-4 py-3 text-sm font-semibold">
            Dashboard
          </div>

          <Link
            href="/"
            className="block border-l-2 border-transparent px-4 py-3 text-sm text-[#6E6B64] transition hover:border-[#9B8D78] hover:bg-white hover:text-[#161614]"
          >
            Visit Store
          </Link>
        </nav>

        <div className="mt-auto border-t border-[#E4E0D8] pt-6">
          <p className="text-xs font-semibold tracking-[0.12em]">
            INDUS UNIVERSITY
          </p>
          <p className="mt-2 text-xs text-[#9B968C]">
            Campus Marketplace
          </p>

          <button
            onClick={handleLogout}
            className="mt-7 w-full border border-[#E4E0D8] px-4 py-3 text-left text-xs font-semibold tracking-[0.12em] text-[#6E6B64] transition hover:border-[#161614] hover:text-[#161614]"
          >
            LOG OUT →
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <section className="min-h-screen px-5 py-6 sm:px-8 md:ml-64 md:px-10 md:py-10">
        <header className="flex flex-wrap items-center justify-between gap-5 border-b border-[#E4E0D8] pb-7">
          <div>
            <Link
              href="/"
              className="text-2xl font-semibold md:hidden"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              CampusCart<span className="text-[#9B8D78]">.</span>
            </Link>

            <p className="mt-4 text-[10px] font-semibold tracking-[0.2em] text-[#9B968C] md:mt-0">
              SELLER WORKSPACE / INDUS UNIVERSITY
            </p>

            <h1
              className="mt-2 text-5xl font-medium"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Dashboard.
            </h1>

            <p className="mt-2 text-sm text-[#6E6B64]">
              Manage your products and marketplace listings.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleLogout}
              className="border border-[#E4E0D8] px-4 py-3 text-[10px] font-semibold tracking-[0.12em] text-[#6E6B64] transition hover:border-[#161614] md:hidden"
            >
              LOG OUT
            </button>

            <button
              onClick={openAddForm}
              className="bg-[#161614] px-5 py-3.5 text-[10px] font-semibold tracking-[0.14em] text-white transition hover:bg-[#393832]"
            >
              + ADD NEW PRODUCT
            </button>
          </div>
        </header>

        {message && (
          <div className="mt-6 flex items-start justify-between gap-4 border border-[#E4E0D8] bg-white p-4 text-sm text-[#514E47]">
            <p>{message}</p>
            <button
              onClick={() => setMessage("")}
              className="text-[#9B968C] hover:text-[#161614]"
            >
              ✕
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="border border-[#E4E0D8] bg-white p-6">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#9B968C]">
              TOTAL PRODUCTS
            </p>
            <h2
              className="mt-4 text-5xl font-medium"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {products.length}
            </h2>
            <p className="mt-2 text-xs text-[#6E6B64]">
              Your active listings
            </p>
          </div>

          <div className="border border-[#E4E0D8] bg-white p-6">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#9B968C]">
              TOTAL STOCK
            </p>
            <h2
              className="mt-4 text-5xl font-medium"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              {totalStock}
            </h2>
            <p className="mt-2 text-xs text-[#6E6B64]">
              Available units
            </p>
          </div>

          <div className="border border-[#E4E0D8] bg-white p-6 sm:col-span-2 lg:col-span-1">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#9B968C]">
              MARKETPLACE
            </p>
            <h2
              className="mt-4 text-4xl font-medium"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              INDUS
            </h2>
            <p className="mt-2 text-xs text-[#6E6B64]">
              University marketplace
            </p>
          </div>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <form
            onSubmit={editingId !== null ? updateProduct : addProduct}
            className="mt-9 border border-[#E4E0D8] bg-white p-6 sm:p-8"
          >
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E0D8] pb-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9B968C]">
                  PRODUCT MANAGEMENT
                </p>
                <h2
                  className="mt-2 text-3xl font-medium"
                  style={{ fontFamily: "'Cormorant Garamond', serif" }}
                >
                  {editingId !== null ? "Edit Product" : "New Listing"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm({ ...emptyForm });
                  setImageFile(null);
                }}
                className="text-xs text-[#9B968C] transition hover:text-[#161614]"
              >
                CLOSE ✕
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  PRODUCT IMAGE / CAMERA / GALLERY
                </label>

                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;

                    if (file && !file.type.startsWith("image/")) {
                      setMessage("Please select a valid image.");
                      return;
                    }

                    if (file && file.size > 5 * 1024 * 1024) {
                      setMessage("Image size must be less than 5MB.");
                      return;
                    }

                    setImageFile(file);
                    setMessage("");
                  }}
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#9B968C]">
                  Maximum image size: 5MB.
                </p>

                {imagePreview && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs text-[#6E6B64]">
                      Selected image preview
                    </p>
                    <img
                      src={imagePreview}
                      alt="Selected product"
                      className="h-36 w-36 border border-[#E4E0D8] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="mt-2 text-xs text-red-700 underline"
                    >
                      Remove Image
                    </button>
                  </div>
                )}

                {!imagePreview && form.image_url && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs text-[#6E6B64]">
                      Current product image
                    </p>
                    <img
                      src={form.image_url}
                      alt="Current product"
                      className="h-36 w-36 border border-[#E4E0D8] object-cover"
                    />
                  </div>
                )}
              </div>

              <label className={labelClass}>
                CATEGORY *
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className={inputClass}
                >
                  <option>Books</option>
                  <option>Electronics</option>
                  <option>Accessories</option>
                  <option>Stationery</option>
                  <option>Clothing</option>
                  <option>Other</option>
                </select>
              </label>

              <label className={labelClass}>
                PRODUCT NAME *
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Product name"
                />
              </label>

              <label className={labelClass}>
                PRICE (PKR) *
                <input
                  required
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  className={inputClass}
                  placeholder="850"
                />
              </label>

              <label className={labelClass}>
                OLD PRICE (OPTIONAL)
                <input
                  type="number"
                  min="1"
                  value={form.old_price}
                  onChange={(e) =>
                    setForm({ ...form, old_price: e.target.value })
                  }
                  className={inputClass}
                  placeholder="1200"
                />
              </label>

              <label className={labelClass}>
                STOCK QUANTITY *
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) =>
                    setForm({ ...form, stock: e.target.value })
                  }
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                SELLER NAME *
                <input
                  required
                  value={form.seller_name}
                  onChange={(e) =>
                    setForm({ ...form, seller_name: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Your name"
                />
              </label>

              <label className={labelClass}>
                SELLER EMAIL *
                <input
                  required
                  type="email"
                  value={form.seller_email}
                  onChange={(e) =>
                    setForm({ ...form, seller_email: e.target.value })
                  }
                  className={inputClass}
                  placeholder="your@email.com"
                />
              </label>
            </div>

            <label className={`${labelClass} mt-6`}>
              PRODUCT DESCRIPTION
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className={inputClass}
                placeholder="Describe your product..."
              />
            </label>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-[#E4E0D8] pt-6">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#161614] px-7 py-3.5 text-[10px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#393832] disabled:opacity-50"
              >
                {saving
                  ? "SAVING..."
                  : editingId !== null
                    ? "UPDATE PRODUCT"
                    : "SAVE PRODUCT"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm({ ...emptyForm });
                  setImageFile(null);
                }}
                className="border border-[#E4E0D8] px-7 py-3.5 text-[10px] font-semibold tracking-[0.15em] text-[#6E6B64] transition hover:border-[#161614] hover:text-[#161614]"
              >
                CANCEL
              </button>
            </div>
          </form>
        )}

        {/* Product Listings */}
        <section className="mt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#E4E0D8] pb-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#9B968C]">
                YOUR INVENTORY
              </p>
              <h2
                className="mt-2 text-4xl font-medium"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Your Products
              </h2>
            </div>

            <p className="text-xs text-[#6E6B64]">
              {products.length} PRODUCTS
            </p>
          </div>

          {loading ? (
            <div className="border border-[#E4E0D8] bg-white p-12 text-center text-sm text-[#6E6B64]">
              Loading your products...
            </div>
          ) : products.length === 0 ? (
            <div className="border border-dashed border-[#D8D2C7] bg-white px-6 py-16 text-center">
              <p
                className="text-4xl"
                style={{ fontFamily: "'Cormorant Garamond', serif" }}
              >
                Your Store Starts Here
              </p>
              <p className="mt-3 text-sm text-[#6E6B64]">
                You haven't listed any products yet.
              </p>
              <button
                onClick={openAddForm}
                className="mt-7 bg-[#161614] px-6 py-3.5 text-[10px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#393832]"
              >
                ADD YOUR FIRST PRODUCT
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[#E4E0D8] bg-white">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-[#E4E0D8] bg-[#F5F3EE]">
                  <tr>
                    <th className="px-5 py-4 text-[10px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                      PRODUCT
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                      CATEGORY
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                      PRICE
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                      STOCK
                    </th>
                    <th className="px-5 py-4 text-[10px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                      ACTIONS
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-[#E4E0D8] last:border-0 transition hover:bg-[#FAF9F6]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-12 w-12 border border-[#E4E0D8] object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center border border-[#E4E0D8] bg-[#F5F3EE] text-xl">
                              ◇
                            </div>
                          )}

                          <span className="max-w-[180px] font-medium text-[#161614]">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs text-[#6E6B64]">
                        {product.category}
                      </td>

                      <td className="px-5 py-4 font-medium">
                        Rs. {Number(product.price).toLocaleString("en-PK")}
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-xs text-[#514E47]">
                          {product.stock} units
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setForm({
                                name: product.name,
                                category: product.category,
                                price: String(product.price),
                                old_price: product.old_price
                                  ? String(product.old_price)
                                  : "",
                                description: product.description || "",
                                image_url: product.image_url || "",
                                seller_name: product.seller_name || "",
                                seller_email: product.seller_email || "",
                                stock: String(product.stock),
                              });

                              setImageFile(null);
                              setEditingId(product.id);
                              setShowForm(true);
                              setMessage("");
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="border border-[#E4E0D8] px-3 py-2 text-[10px] font-semibold tracking-[0.08em] transition hover:border-[#161614]"
                          >
                            EDIT
                          </button>

                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="border border-[#E4E0D8] px-3 py-2 text-[10px] font-semibold tracking-[0.08em] text-[#8B514A] transition hover:border-[#8B514A]"
                          >
                            DELETE
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="mt-16 border-t border-[#E4E0D8] py-6 text-center text-[10px] tracking-[0.14em] text-[#9B968C]">
          CAMPUSCART · INDUS UNIVERSITY · SELLER WORKSPACE
        </footer>
      </section>
    </main>
  );
}
