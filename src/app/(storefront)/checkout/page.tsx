"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/storefront/cart-context";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { createOrder } from "@/app/actions/checkout";
import { CheckCircle2, CreditCard, Banknote, Tag, Loader2 } from "lucide-react";

export default function CheckoutPage() {
  const { items, subtotal, clearCart, isCartOpen, setIsCartOpen } = useCart();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Checkout Form State
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod"); // 'razorpay' or 'cod'
  
  // Create Account State
  const [createAccount, setCreateAccount] = useState(false);
  const [password, setPassword] = useState("");
  
  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    // Close cart drawer if open when visiting checkout
    if (isCartOpen) setIsCartOpen(false);

    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        setEmail(user.email || "");
      }
    }
    getUser();
  }, [isCartOpen, setIsCartOpen]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0 && !loading && !isSuccess) {
      router.push("/products");
    }
  }, [items, router, loading, isSuccess]);

  const discountAmount = appliedCoupon 
    ? (appliedCoupon.type === 'percentage' 
        ? subtotal * (appliedCoupon.value / 100) 
        : appliedCoupon.value)
    : 0;
    
  const total = Math.max(0, subtotal - discountAmount);

  const applyCoupon = async () => {
    if (!couponCode) return;
    setValidatingCoupon(true);
    setCouponError("");
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .single();
        
      if (error || !data) {
        setCouponError("Invalid coupon code");
        return;
      }
      
      if (!data.is_active || (data.valid_to && new Date(data.valid_to) < new Date())) {
        setCouponError("This coupon has expired or is inactive");
        return;
      }
      
      setAppliedCoupon(data);
      setCouponCode("");
    } catch (err: any) {
      setCouponError("Failed to validate coupon");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    
    setLoading(true);
    
    const shippingAddress = {
      address,
      city,
      state,
      zip,
      country: "IN"
    };

    let finalUserId = user?.id;

    // Create account if requested
    if (!user && createAccount && password) {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });
      
      if (authError) {
        alert("Account creation failed: " + authError.message);
        setLoading(false);
        return;
      }
      
      if (authData.user) {
        finalUserId = authData.user.id;
        
        // Also update the profile role if needed, though default is usually fine
      }
    }

    const orderData = {
      userId: finalUserId,
      email,
      name: `${firstName} ${lastName}`.trim(),
      shippingAddress,
      items,
      subtotal,
      discount: discountAmount,
      total,
      couponId: appliedCoupon?.id,
      paymentMethod
    };

    if (paymentMethod === 'razorpay') {
      const res = await loadRazorpayScript();
      if (!res) {
        alert("Razorpay SDK failed to load. Are you online?");
        setLoading(false);
        return;
      }

      try {
        // Create order on our backend
        const orderRes = await fetch('/api/razorpay/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: total })
        });
        
        const order = await orderRes.json();
        
        if (order.error) {
          alert("Failed to initialize payment: " + order.error);
          setLoading(false);
          return;
        }

        // If backend returned a mock order (keys missing)
        if (order.mock) {
          console.warn("Using Mock Payment Mode");
          const result = await createOrder({
            ...orderData,
            razorpayPaymentId: `mock_pay_${Math.floor(Math.random() * 100000)}`,
            razorpayOrderId: order.id,
            razorpaySignature: "mock_signature"
          });
          
          if (result.success) {
            setIsSuccess(true);
            clearCart();
            router.push(`/checkout/success?orderId=${result.orderId}`);
          } else {
            alert("Failed to place order: " + result.error);
          }
          setLoading(false);
          return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_PUBLISHABLE_KEY, // Enter the Key ID generated from the Dashboard
          amount: order.amount,
          currency: order.currency,
          name: "Premium Store",
          description: "Test Transaction",
          order_id: order.id,
          handler: async function (response: any) {
            const result = await createOrder({
              ...orderData,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            });

            if (result.success) {
              setIsSuccess(true);
              clearCart();
              router.push(`/checkout/success?orderId=${result.orderId}`);
            } else {
              alert("Failed to place order: " + result.error);
            }
            setLoading(false);
          },
          prefill: {
            name: `${firstName} ${lastName}`.trim(),
            email: email,
            contact: "9999999999"
          },
          theme: {
            color: "#000000"
          }
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', function (response: any) {
          alert("Payment Failed: " + response.error.description);
          setLoading(false);
        });
        paymentObject.open();
      } catch (err: any) {
        alert("Payment initialization failed");
        setLoading(false);
      }
    } else {
      // COD Flow
      const result = await createOrder(orderData);
      
      if (result.success) {
        setIsSuccess(true);
        clearCart();
        router.push(`/checkout/success?orderId=${result.orderId}`);
      } else {
        alert("Failed to place order: " + result.error);
        setLoading(false);
      }
    }
  };

  if (items.length === 0) return null; // Will redirect in useEffect

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      <h1 className="heading-section mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Form Side */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          <form id="checkout-form" onSubmit={handleSubmit} className="flex flex-col gap-10">
            
            {/* Contact Info */}
            <section>
              <h2 className="text-xl font-bold mb-4">Contact Information</h2>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm text-muted mb-1">Email Address</label>
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
                
                {!user && (
                  <div className="mt-2">
                    <label className="flex items-center gap-2 cursor-pointer mb-3">
                      <input 
                        type="checkbox" 
                        checked={createAccount}
                        onChange={(e) => setCreateAccount(e.target.checked)}
                        className="rounded border-muted w-4 h-4 accent-foreground"
                      />
                      <span className="text-sm font-medium">Create an account for faster checkout next time</span>
                    </label>
                    
                    {createAccount && (
                      <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                        <label className="block text-sm text-muted mb-1">Create Password</label>
                        <input 
                          type="password" 
                          required={createAccount}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          minLength={6}
                          className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Shipping Address */}
            <section>
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-muted mb-1">First Name</label>
                  <input 
                    type="text" 
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1">Last Name</label>
                  <input 
                    type="text" 
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-muted mb-1">Address</label>
                  <input 
                    type="text" 
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm text-muted mb-1">City</label>
                  <input 
                    type="text" 
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1">State / Province</label>
                  <input 
                    type="text" 
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-muted mb-1">ZIP / Postal Code</label>
                  <input 
                    type="text" 
                    required
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    className="w-full p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none" 
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section>
              <h2 className="text-xl font-bold mb-4">Payment Method</h2>
              <div className="flex flex-col gap-3">
                <label className="flex items-center p-4 border rounded-lg cursor-not-allowed transition-colors border-muted bg-secondary/10 opacity-60">
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="razorpay" 
                    disabled
                    className="mr-3"
                  />
                  <CreditCard className="mr-3 h-6 w-6 text-muted" />
                  <div>
                    <span className="block font-bold line-through text-muted">Pay via Razorpay</span>
                    <span className="text-xs text-destructive font-semibold">Currently Unavailable</span>
                  </div>
                </label>
                
                <label className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-accent bg-accent/5' : 'border-muted bg-secondary/20'}`}>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="cod" 
                    checked={paymentMethod === 'cod'} 
                    onChange={() => setPaymentMethod('cod')}
                    className="mr-3"
                  />
                  <Banknote className="mr-3 h-6 w-6 text-muted" />
                  <div>
                    <span className="block font-bold">Cash on Delivery</span>
                    <span className="text-xs text-muted">Pay when your order arrives</span>
                  </div>
                </label>
              </div>
            </section>
          </form>
        </div>

        {/* Right Sidebar - Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-secondary/20 border border-muted rounded-2xl p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>
            
            <div className="flex flex-col gap-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="relative h-16 w-16 shrink-0 rounded-md overflow-hidden bg-secondary">
                    <img src={item.image} alt={item.title} className="object-cover w-full h-full" />
                    <div className="absolute -top-2 -right-2 bg-foreground text-background text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                      {item.quantity}
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <span className="font-bold text-sm line-clamp-1">{item.title}</span>
                    <span className="text-xs text-muted">{item.variant?.color} {item.variant?.size ? `| ${item.variant.size}` : ''}</span>
                  </div>
                  <div className="font-bold text-sm flex items-center">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="border-t border-b border-muted py-6 mb-6">
              {!appliedCoupon ? (
                <div>
                  <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                    <Tag className="w-4 h-4" /> Gift card or discount code
                  </label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter code..."
                      className="flex-1 p-3 bg-secondary/50 border border-muted rounded-md focus:border-accent focus:outline-none uppercase" 
                    />
                    <Button 
                      variant="outline" 
                      onClick={applyCoupon}
                      disabled={validatingCoupon || !couponCode}
                    >
                      Apply
                    </Button>
                  </div>
                  {couponError && <p className="text-destructive text-sm mt-2">{couponError}</p>}
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-accent/10 border border-accent/20 rounded-md">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent" />
                    <span className="font-bold text-accent">{appliedCoupon.code}</span>
                  </div>
                  <button onClick={() => setAppliedCoupon(null)} className="text-xs text-muted hover:text-destructive">Remove</button>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-bold">₹{subtotal.toFixed(2)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-accent">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span className="font-bold">-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span className="font-bold">Free</span>
              </div>
              <div className="border-t border-muted my-2"></div>
              <div className="flex justify-between items-end">
                <span className="text-lg font-bold">Total</span>
                <span className="text-2xl font-bold">₹{total.toFixed(2)}</span>
              </div>
            </div>

            <Button 
              type="submit" 
              form="checkout-form"
              variant="primary" 
              size="lg" 
              className="w-full mt-8"
              disabled={loading}
            >
              {loading ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
              ) : paymentMethod === 'cod' ? (
                `Place Order (₹${total.toFixed(2)})`
              ) : (
                `Pay ₹${total.toFixed(2)}`
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
