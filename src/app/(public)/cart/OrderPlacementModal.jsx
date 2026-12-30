"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  getAllDistricts,
  getUpazilasByDistrict,
} from "bangladesh-districts-upazilas";
import {
  X,
  MapPin,
  Phone,
  User,
  Package,
  Truck,
  Banknote,
  CheckCircle2,
  Copy,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";
import { clearCart } from "@/lib/api/cart";
import { createOrder } from "@/lib/api/order";
import { useSession } from "@/lib/auth-client";
import { getEffectivePrice } from "@/lib/product-price";

const DELIVERY_OPTIONS = [
  {
    id: "campus",
    title: "NSTU Campus Delivery",
    description: "Delivery within NSTU campus",
    estimatedTime: "1–2 days",
  },
  {
    id: "outside",
    title: "Outside Campus",
    description: "Noakhali district ৳70 · Other districts ৳130",
    estimatedTime: "2–4 days",
  },
];

const DISTRICT_OPTIONS = getAllDistricts().sort((left, right) =>
  left.name.localeCompare(right.name),
);

export default function OrderPlacementModal({
  isOpen,
  onClose,
  cartItems = [],
  onOrderPlaced,
}) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    district: "",
    upazila: "",
    deliveryOption: "campus",
    note: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const { data: session, isPending: isSessionPending } = useSession();

  const selectedDelivery = DELIVERY_OPTIONS.find(
    (option) => option.id === formData.deliveryOption,
  );

  const upazilaOptions = useMemo(
    () =>
      formData.district ? getUpazilasByDistrict(formData.district) || [] : [],
    [formData.district],
  );

  const deliveryFee =
    formData.deliveryOption === "campus"
      ? 0
      : formData.district
        ? formData.district.trim().toLowerCase() === "noakhali"
          ? 70
          : 130
        : null;

  /*
   * IMPORTANT:
   * Subtotal is calculated ONLY from discountPrice.
   *
   * subtotal = discountPrice × quantity
   */
  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + getEffectivePrice(item) * Number(item.quantity || 1),
        0,
      ),
    [cartItems],
  );

  /*
   * No coupon / additional discount.
   *
   * total = subtotal + deliveryFee
   */
  const total = Math.max(0, subtotal + (deliveryFee ?? 0));

  const itemCount = useMemo(
    () =>
      cartItems.reduce(
        (totalItems, item) => totalItems + Number(item.quantity || 1),
        0,
      ),
    [cartItems],
  );

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "district") {
      setFormData((previous) => ({
        ...previous,
        district: value,
        upazila: "",
      }));

      setErrors((previous) => ({
        ...previous,
        district: "",
        upazila: "",
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "deliveryOption"
        ? {
            address: "",
            district: "",
            upazila: "",
          }
        : {}),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your full name.";
    }

    // Bangladesh mobile number validation
    const normalizedPhone = formData.phone.replace(/[\s-]/g, "");

    const phoneRegex = /^(?:\+8801|8801|01)[3-9]\d{8}$/;

    if (!normalizedPhone) {
      newErrors.phone = "Please enter your mobile number.";
    } else if (!phoneRegex.test(normalizedPhone)) {
      newErrors.phone = "Enter a valid Bangladeshi mobile number.";
    }

    if (formData.deliveryOption === "outside" && !formData.district) {
      newErrors.district = "Please select a district.";
    }

    if (formData.deliveryOption === "outside" && !formData.upazila) {
      newErrors.upazila = "Please select a thana or upazila.";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Please enter your delivery address.";
    }

    if (cartItems.length === 0) {
      newErrors.cart = "Your cart is empty.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (isSessionPending || !session?.user) {
      setErrors({
        submit: "Sign in before placing your order.",
      });

      return;
    }

    if (!validateForm()) return;

    const fullAddress =
      formData.deliveryOption === "outside"
        ? [formData.district, formData.upazila, formData.address.trim()].join(
            ", ",
          )
        : formData.address.trim();

    setIsSubmitting(true);

    try {
      /*
       * IMPORTANT:
       * Coupon code is no longer sent.
       *
       * Backend should calculate product price from
       * the product's discountPrice.
       */
      const result = await createOrder({
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: Number(item.quantity || 1),
        })),

        deliveryOption: formData.deliveryOption,
        district:
          formData.deliveryOption === "outside" ? formData.district : "",

        paymentMethod: "Cash on Delivery",

        deliveryAddress: [
          `Name: ${formData.name.trim()}`,
          `Phone: ${formData.phone.trim()}`,
          `Address: ${fullAddress}`,
          `Delivery: ${selectedDelivery.title}`,
          formData.note.trim() ? `Note: ${formData.note.trim()}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      });

      if (!result?.success || !result.data?._id) {
        throw new Error(
          result?.status === 401
            ? "Your session has expired. Sign in again to place your order."
            : result?.message || "Unable to place your order.",
        );
      }

      await clearCart();

      const savedOrder = result.data;

      /*
       * No couponDiscount here.
       */
      const order = {
        orderId: savedOrder._id,

        customer: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          address: fullAddress,
        },

        items: savedOrder.items,

        delivery: {
          option: formData.deliveryOption,
          fee: savedOrder.shippingFee,
          estimatedTime: selectedDelivery.estimatedTime,
        },

        paymentMethod: savedOrder.paymentMethod,

        subtotal: savedOrder.subtotal,

        total: savedOrder.total,

        note: formData.note.trim(),

        status: savedOrder.status,

        createdAt: savedOrder.createdAt,

        emailStatus: result.emailStatus,
      };

      setConfirmedOrder(order);

      onOrderPlaced?.(savedOrder);
    } catch (error) {
      console.error("Order placement failed:", error);

      setErrors({
        submit:
          error instanceof Error
            ? error.message
            : "Unable to place your order. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyOrderId = async () => {
    if (!confirmedOrder?.orderId) return;

    try {
      await navigator.clipboard.writeText(confirmedOrder.orderId);

      setCopySuccess(true);

      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      setCopySuccess(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;

    setFormData({
      name: "",
      phone: "",
      address: "",
      district: "",
      upazila: "",
      deliveryOption: "campus",
      note: "",
    });

    setErrors({});
    setConfirmedOrder(null);
    setCopySuccess(false);

    onClose();
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
              UniTech Store
            </p>

            <h2
              id="order-modal-title"
              className="text-xl font-bold text-slate-900 sm:text-2xl"
            >
              {confirmedOrder
                ? "Order Confirmed"
                : !session?.user
                  ? "Sign in required"
                  : "Place Your Order"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {confirmedOrder
                ? "Your order details are shown below."
                : !session?.user
                  ? "Sign in to place an order and track it in My Orders."
                  : "Complete your information to place your order."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close order modal"
            className="cursor-pointer rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto">
          {isSessionPending ? (
            <div className="px-5 py-16 text-center text-sm text-slate-500">
              Checking your account...
            </div>
          ) : !session?.user ? (
            <div className="px-5 py-12 text-center sm:px-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <User size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Sign in before placing your order
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Orders are connected to your account so you can view their
                status and details later.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/login?next=%2Fcart"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Sign In
                </Link>

                <Link
                  href="/account?next=%2Fcart"
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Create Account
                </Link>
              </div>
            </div>
          ) : confirmedOrder ? (
            /* Success State */
            <div className="px-5 py-8 sm:px-10 sm:py-12">
              <div className="mx-auto max-w-xl text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={42} />
                </div>

                <h3 className="mt-5 text-2xl font-bold text-slate-900">
                  Thank you for your order!
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Your order has been saved successfully.
                </p>

                <p
                  className={`mt-2 text-sm leading-6 ${
                    confirmedOrder.emailStatus?.admin &&
                    confirmedOrder.emailStatus?.customer
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }`}
                >
                  {confirmedOrder.emailStatus?.customer
                    ? `The email provider accepted a confirmation for ${
                        session?.user?.email || "your account email"
                      }.`
                    : "The email provider did not accept the customer confirmation."}{" "}
                  {confirmedOrder.emailStatus?.admin &&
                    confirmedOrder.emailStatus?.customer &&
                    "If it is not in your inbox, check Spam or Promotions."}
                </p>

                {/* Order ID */}
                <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Order ID
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="break-all text-lg font-bold text-slate-900">
                      {confirmedOrder.orderId}
                    </p>

                    <button
                      type="button"
                      onClick={handleCopyOrderId}
                      className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Copy size={14} />
                      {copySuccess ? "Copied" : "Copy"}
                    </button>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Customer</span>

                      <span className="text-right font-medium text-slate-900">
                        {confirmedOrder.customer.name}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Phone</span>

                      <span className="text-right font-medium text-slate-900">
                        {confirmedOrder.customer.phone}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Payment</span>

                      <span className="text-right font-medium text-emerald-700">
                        Cash on Delivery
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Delivery</span>

                      <span className="text-right font-medium text-slate-900">
                        {selectedDelivery.title} ·{" "}
                        {deliveryFee === 0 ? "Free" : `৳${deliveryFee}`}
                      </span>
                    </div>

                    {/* Total */}
                    <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
                      <span className="font-semibold text-slate-700">
                        Total Amount
                      </span>

                      <span className="text-lg font-bold text-blue-600">
                        ৳
                        {Number(confirmedOrder.total || 0).toLocaleString(
                          "en-BD",
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* COD confirmation */}
                <div className="mt-6 rounded-xl bg-blue-50 p-4 text-left text-sm leading-6 text-blue-800">
                  <p className="font-semibold">Cash on Delivery</p>

                  <p className="mt-1">
                    Please pay ৳
                    {Number(confirmedOrder.total || 0).toLocaleString("en-BD")}{" "}
                    when your order is delivered.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-7 w-full cursor-pointer rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 sm:w-auto sm:min-w-52"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder}>
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.8fr]">
                {/* Customer Form */}
                <div className="space-y-7 p-5 sm:p-7 lg:border-r lg:border-slate-100">
                  {/* Customer Information */}
                  <section>
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <User size={20} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          Customer Information
                        </h3>

                        <p className="text-xs text-slate-500">
                          Enter your contact details
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Name */}
                      <div>
                        <label htmlFor="customer-name" className={labelClass}>
                          Full Name <span className="text-red-500">*</span>
                        </label>

                        <input
                          id="customer-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder="Enter your full name"
                          value={formData.name}
                          onChange={handleChange}
                          className={inputClass}
                        />

                        {errors.name && (
                          <p className="mt-1.5 text-xs text-red-500">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      {/* Phone */}
                      <div>
                        <label htmlFor="customer-phone" className={labelClass}>
                          Mobile Number <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                          <Phone
                            size={17}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                          />

                          <input
                            id="customer-phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            inputMode="tel"
                            placeholder="01XXXXXXXXX"
                            value={formData.phone}
                            onChange={handleChange}
                            className={`${inputClass} pl-11`}
                          />
                        </div>

                        {errors.phone && (
                          <p className="mt-1.5 text-xs text-red-500">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* Delivery Options */}
                  <section>
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                        <Truck size={20} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          Delivery Option
                        </h3>

                        <p className="text-xs text-slate-500">
                          Choose your preferred delivery location
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {DELIVERY_OPTIONS.map((option) => {
                        const selected = formData.deliveryOption === option.id;

                        return (
                          <label
                            key={option.id}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                              selected
                                ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/10"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="deliveryOption"
                              value={option.id}
                              checked={selected}
                              onChange={handleChange}
                              className="mt-1 accent-blue-600"
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <p className="text-sm font-bold text-slate-900">
                                  {option.title}
                                </p>

                                <p className="text-sm font-bold text-blue-600">
                                  {option.id === "campus"
                                    ? "Free"
                                    : formData.deliveryOption === "outside" &&
                                        formData.district
                                      ? `৳${deliveryFee}`
                                      : "৳70–৳130"}
                                </p>
                              </div>

                              <p className="mt-1 text-xs text-slate-500">
                                {option.description}
                              </p>

                              <p className="mt-2 text-xs font-medium text-slate-600">
                                Estimated delivery: {option.estimatedTime}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </section>

                  {/* Delivery Address */}
                  <section>
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <MapPin size={20} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          Delivery Address
                        </h3>

                        <p className="text-xs text-slate-500">
                          Where should we deliver your order?
                        </p>
                      </div>
                    </div>

                    {/* District + Upazila */}
                    {formData.deliveryOption === "outside" && (
                      <div className="mb-4 grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="delivery-district"
                            className={labelClass}
                          >
                            District <span className="text-red-500">*</span>
                          </label>

                          <select
                            id="delivery-district"
                            name="district"
                            value={formData.district}
                            onChange={handleChange}
                            required
                            aria-invalid={Boolean(errors.district)}
                            className={inputClass}
                          >
                            <option value="">Select a district</option>

                            {DISTRICT_OPTIONS.map((district) => (
                              <option key={district.id} value={district.name}>
                                {district.name}
                              </option>
                            ))}
                          </select>

                          {errors.district && (
                            <p className="mt-1.5 text-xs text-red-500">
                              {errors.district}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="delivery-upazila"
                            className={labelClass}
                          >
                            Thana - Upazila{" "}
                            <span className="text-red-500">*</span>
                          </label>

                          <select
                            id="delivery-upazila"
                            name="upazila"
                            value={formData.upazila}
                            onChange={handleChange}
                            disabled={!formData.district}
                            required
                            aria-invalid={Boolean(errors.upazila)}
                            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                          >
                            <option value="">Select an upazila</option>

                            {upazilaOptions.map((upazila) => (
                              <option key={upazila.id} value={upazila.name}>
                                {upazila.name}
                              </option>
                            ))}
                          </select>

                          {errors.upazila && (
                            <p className="mt-1.5 text-xs text-red-500">
                              {errors.upazila}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Address */}
                    <label htmlFor="delivery-address" className={labelClass}>
                      {formData.deliveryOption === "outside"
                        ? "Full Address"
                        : "Complete Address"}{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      id="delivery-address"
                      name="address"
                      rows={3}
                      autoComplete="street-address"
                      placeholder={
                        formData.deliveryOption === "outside"
                          ? "House, road, area..."
                          : "Hall name, room number, department, area..."
                      }
                      value={formData.address}
                      onChange={handleChange}
                      required
                      aria-invalid={Boolean(errors.address)}
                      className={`${inputClass} resize-y`}
                    />

                    {errors.address && (
                      <p className="mt-1.5 text-xs text-red-500">
                        {errors.address}
                      </p>
                    )}
                  </section>

                  {/* Optional Note */}
                  <section>
                    <label htmlFor="order-note" className={labelClass}>
                      Order Note{" "}
                      <span className="font-normal text-slate-400">
                        (Optional)
                      </span>
                    </label>

                    <textarea
                      id="order-note"
                      name="note"
                      rows={2}
                      placeholder="Any special instructions?"
                      value={formData.note}
                      onChange={handleChange}
                      className={`${inputClass} resize-y`}
                    />
                  </section>
                </div>

                {/* Order Summary */}
                <aside className="bg-slate-50/70 p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Package size={20} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        Order Summary
                      </h3>

                      <p className="text-xs text-slate-500">
                        {itemCount} {itemCount === 1 ? "item" : "items"} in your
                        cart
                      </p>
                    </div>
                  </div>

                  {errors.cart && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                      {errors.cart}
                    </p>
                  )}

                  {/* Cart Items */}
                  <div className="max-h-64 space-y-4 overflow-y-auto pr-1">
                    {cartItems.map((item, index) => {
                      const productPrice = getEffectivePrice(item);

                      const quantity = Number(item.quantity || 1);

                      const itemTotal = productPrice * quantity;

                      return (
                        <div
                          key={item.id ?? item.productId ?? index}
                          className="flex gap-3"
                        >
                          {/* Image */}
                          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                width={64}
                                height={64}
                                className="h-full w-full object-contain p-1"
                              />
                            ) : (
                              <Package className="text-slate-300" size={24} />
                            )}
                          </div>

                          {/* Product info */}
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm font-semibold text-slate-800">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Qty: {quantity}
                            </p>

                            {/* ONLY discountPrice */}
                            <div className="mt-1">
                              <p className="text-sm font-bold text-blue-600">
                                ৳{itemTotal.toLocaleString("en-BD")}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="my-6 border-t border-dashed border-slate-300" />

                  {/* Pricing */}
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Subtotal</span>

                      <span className="font-medium text-slate-900">
                        ৳{subtotal.toLocaleString("en-BD")}
                      </span>
                    </div>

                    <div className="flex justify-between gap-3">
                      <span className="text-slate-500">Delivery Fee</span>

                      <span className="font-medium text-slate-900">
                        {deliveryFee === 0
                          ? "Free"
                          : deliveryFee === null
                            ? "Select district"
                            : `৳${deliveryFee.toLocaleString("en-BD")}`}
                      </span>
                    </div>

                    {/* Final Total */}
                    <div className="border-t border-slate-200 pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold text-slate-900">
                          Total Amount
                        </span>

                        <span className="text-2xl font-extrabold text-blue-600">
                          {deliveryFee === null
                            ? "Select district"
                            : `৳${total.toLocaleString("en-BD")}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* COD Payment */}
                  <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600">
                        <Banknote size={22} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-emerald-900">
                          Cash on Delivery
                        </p>

                        <p className="mt-1 text-xs leading-5 text-emerald-800">
                          Pay in cash when your order arrives. No advance
                          payment is required.
                        </p>
                      </div>
                    </div>
                  </div>

                  {errors.submit && (
                    <p className="mt-4 text-sm text-red-600">{errors.submit}</p>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting || cartItems.length === 0}
                    className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        Confirm Order
                        <ArrowLeft className="rotate-180" size={18} />
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                    By confirming, you agree to the order details and delivery
                    information.
                  </p>
                </aside>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
