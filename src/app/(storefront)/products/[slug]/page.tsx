"use client";

import { useState, useEffect } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Star, User as UserIcon, Heart, Share2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCart } from "@/components/storefront/cart-context"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const [product, setProduct] = useState<any>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  
  // Wishlist state
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [wishlisting, setWishlisting] = useState(false)
  
  // Review form state
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState("")
  const [reviewBody, setReviewBody] = useState("")
  const [submittingReview, setSubmittingReview] = useState(false)
  
  // Hardcoded for now until variant admin UI is built
  const [selectedColor, setSelectedColor] = useState("Default")
  const [selectedSize, setSelectedSize] = useState("Default")
  const [quantity, setQuantity] = useState(1)
  
  const { addItem } = useCart()

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      // Fetch product and reviews
      const [productRes, reviewsRes] = await Promise.all([
        supabase
          .from('products')
          .select(`
            id, title, slug, description, specifications, shipping_returns, price, sale_price, category_id,
            product_images ( image_url, sort_order )
          `)
          .eq('slug', params.slug)
          .single(),
        supabase
          .from('reviews')
          .select(`
            id, rating, title, body, created_at, user_id,
            profiles ( full_name, avatar_url )
          `)
          .eq('product_id', (await supabase.from('products').select('id').eq('slug', params.slug).single()).data?.id)
          .order('created_at', { ascending: false })
      ])
      
      const data = productRes.data;
      if (data) {
        const images = data.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order).map((img: any) => img.image_url) || [];
        if (images.length === 0) images.push('https://placehold.co/1200x1200?text=No+Image');
        
        setProduct({
          ...data,
          images
        })
        
        if (user) {
          // Attempt to check wishlist status safely
          const { data: wlData } = await supabase
            .from('wishlists')
            .select('id')
            .eq('user_id', user.id)
            .eq('product_id', data.id)
            .maybeSingle()
          if (wlData) setIsWishlisted(true)
        }
        
        // Fetch related products
        if (data.category_id) {
          const { data: relatedData } = await supabase
            .from('products')
            .select(`
              id, title, slug, price, sale_price,
              product_images ( image_url, sort_order )
            `)
            .eq('category_id', data.category_id)
            .neq('id', data.id)
            .eq('status', 'active')
            .limit(4);
            
          if (relatedData) {
            setRelatedProducts(relatedData.map(p => {
              const imgs = p.product_images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || [];
              return {
                ...p,
                image: imgs.length > 0 ? imgs[0].image_url : 'https://placehold.co/600x800?text=No+Image'
              }
            }));
          }
        }
      }
      if (reviewsRes.data) {
        setReviews(reviewsRes.data)
      }
      setLoading(false)
    }
    fetchData()
  }, [params.slug])

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !product) return;
    
    setSubmittingReview(true);
    try {
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          product_id: product.id,
          user_id: user.id,
          rating: reviewRating,
          title: reviewTitle,
          body: reviewBody
        })
        .select(`
          id, rating, title, body, created_at, user_id,
          profiles ( full_name, avatar_url )
        `)
        .single();
        
      if (error) throw error;
      
      setReviews([data, ...reviews]);
      setReviewTitle("");
      setReviewBody("");
      setReviewRating(5);
      alert("Review submitted successfully!");
    } catch (err: any) {
      if (err.code === '23505') {
        alert("You have already reviewed this product.");
      } else {
        alert("Error submitting review: " + err.message);
      }
    } finally {
      setSubmittingReview(false);
    }
  }

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const toggleWishlist = async () => {
    if (!user) {
      alert("Please log in to add items to your wishlist.");
      return;
    }
    setWishlisting(true);
    try {
      if (isWishlisted) {
        const { error } = await supabase.from('wishlists').delete().eq('user_id', user.id).eq('product_id', product.id);
        if (error) throw error;
        setIsWishlisted(false);
      } else {
        const { error } = await supabase.from('wishlists').insert({ user_id: user.id, product_id: product.id });
        if (error) {
           if (error.code === '42P01') {
              alert("Please run the SQL migration in Supabase to create the wishlists table first!");
           } else {
              throw error;
           }
        } else {
           setIsWishlisted(true);
        }
      }
    } catch (e: any) {
      alert("Error updating wishlist: " + e.message);
    } finally {
      setWishlisting(false);
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Check out ${product.title} on STORE!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Error sharing", err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  }

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center text-muted">Loading product...</div>
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
        <h1 className="text-2xl font-bold">Product Not Found</h1>
        <p className="text-muted">The product you are looking for does not exist or has been removed.</p>
        <Link href="/products">
          <Button variant="primary">Return to Shop</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1440px] px-6 md:px-16 py-12">
      {/* Breadcrumb */}
      <div className="mb-8 text-sm text-muted">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link> / <Link href="/products" className="hover:text-foreground transition-colors">Products</Link> / <span className="text-foreground">{product.title}</span>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="flex flex-col-reverse md:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-visible md:w-24 shrink-0">
            {product.images.map((img: string, idx: number) => (
              <button 
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={cn(
                  "relative aspect-[3/4] w-20 md:w-full overflow-hidden rounded-md bg-secondary transition-all",
                  selectedImage === idx ? "ring-2 ring-accent ring-offset-2" : "opacity-70 hover:opacity-100"
                )}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
          
          {/* Main Image */}
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-secondary">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <Image 
                  src={product.images[selectedImage]} 
                  alt={product.title} 
                  fill 
                  className="object-cover" 
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h1 className="heading-section">{product.title}</h1>
            <div className="flex items-center gap-2 shrink-0 pt-1">
              <button 
                onClick={toggleWishlist}
                disabled={wishlisting}
                className="p-3 rounded-full bg-secondary text-muted hover:text-accent hover:bg-secondary/80 transition-colors"
                title="Add to Wishlist"
              >
                <Heart className={cn("h-5 w-5", isWishlisted && "fill-accent text-accent")} />
              </button>
              <button 
                onClick={handleShare}
                className="p-3 rounded-full bg-secondary text-muted hover:text-accent hover:bg-secondary/80 transition-colors"
                title="Share Product"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Average Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex text-yellow-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={cn("h-5 w-5", star <= Number(averageRating) ? "fill-current text-yellow-400" : "text-muted")} 
                />
              ))}
            </div>
            <span className="text-sm text-muted font-medium">
              {reviews.length > 0 ? `${averageRating} (${reviews.length} reviews)` : 'No reviews yet'}
            </span>
          </div>

          <div className="flex items-center gap-4 mb-6">
            {product.sale_price ? (
               <>
                 <span className="text-2xl text-destructive font-medium">₹{product.sale_price.toFixed(2)}</span>
                 <span className="text-xl text-muted line-through">₹{product.price.toFixed(2)}</span>
               </>
            ) : (
              <span className="text-2xl text-foreground font-medium">₹{product.price.toFixed(2)}</span>
            )}
          </div>
          <p className="text-body text-muted mb-8 whitespace-pre-wrap">{product.description}</p>

          {/* Add to Cart */}
          <div className="flex gap-4 mb-12 mt-8">
            <div className="flex h-12 w-32 items-center justify-between rounded-md border border-muted px-4">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-xl text-muted hover:text-foreground">−</button>
              <span className="text-sm font-bold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="text-xl text-muted hover:text-foreground">+</button>
            </div>
            <Button 
              variant="primary" 
              size="lg" 
              className="flex-1"
              onClick={() => addItem({
                id: `${product.id}-${selectedColor}-${selectedSize}`,
                productId: product.id,
                title: product.title,
                price: product.sale_price || product.price,
                image: product.images[0],
                quantity,
                variant: { color: selectedColor, size: selectedSize }
              })}
            >
              Add to Cart
            </Button>
          </div>

          {/* Accordions */}
          <div className="border-t border-muted mt-12">
            {[
              { title: "Specifications", content: product.specifications },
              { title: "Shipping & Returns", content: product.shipping_returns }
            ].map((section, idx) => (
              <details key={section.title} className="group border-b border-muted py-4" open={idx === 0}>
                <summary className="flex cursor-pointer items-center justify-between font-bold text-foreground list-none">
                  {section.title}
                  <span className="transition-transform group-open:rotate-180">↓</span>
                </summary>
                <div className="mt-4 text-sm text-muted whitespace-pre-wrap leading-relaxed">
                  {section.content || `No ${section.title.toLowerCase()} available.`}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>

      {/* You Might Also Like Section */}
      {relatedProducts.length > 0 && (
        <div className="mt-24 border-t border-muted pt-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="heading-section">You Might Also Like</h2>
            <Link href="/products" className="text-sm font-bold text-accent hover:underline">
              View All
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="group flex flex-col gap-3">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-secondary">
                  <Image 
                    src={p.image} 
                    alt={p.title} 
                    fill 
                    className="object-cover transition-transform duration-500 group-hover:scale-105" 
                  />
                  {p.sale_price && (
                    <div className="absolute top-2 left-2 bg-accent text-white text-xs font-bold px-2 py-1 rounded">
                      SALE
                    </div>
                  )}
                </div>
                <div className="flex flex-col">
                  <h3 className="font-bold text-sm md:text-base line-clamp-1 group-hover:text-accent transition-colors">{p.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {p.sale_price ? (
                       <>
                         <span className="text-destructive font-bold">₹{p.sale_price.toFixed(2)}</span>
                         <span className="text-xs text-muted line-through">₹{p.price.toFixed(2)}</span>
                       </>
                    ) : (
                      <span className="font-bold">₹{p.price.toFixed(2)}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Section */}
      <div className="mt-24 border-t border-muted pt-16">
        <h2 className="heading-section mb-12 text-center">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Review Submission Form */}
          <div className="lg:col-span-1">
            <div className="glass-dark p-8 rounded-2xl sticky top-24">
              <h3 className="text-xl font-bold text-white mb-6">Write a Review</h3>
              
              {!user ? (
                <div className="text-center p-6 bg-secondary/10 rounded-lg border border-white/10">
                  <p className="text-white/80 mb-4">You must be logged in to review this product.</p>
                  <Link href="/login">
                    <Button variant="primary" className="w-full bg-white text-foreground hover:bg-white/90">
                      Sign In to Review
                    </Button>
                  </Link>
                </div>
              ) : (
                <form onSubmit={submitReview} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star className={cn("h-8 w-8", star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-white/20")} />
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Title</label>
                    <input 
                      type="text" 
                      required
                      value={reviewTitle}
                      onChange={e => setReviewTitle(e.target.value)}
                      placeholder="Summarize your thoughts..."
                      className="w-full p-3 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/40 focus:border-accent focus:outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Review</label>
                    <textarea 
                      required
                      rows={4}
                      value={reviewBody}
                      onChange={e => setReviewBody(e.target.value)}
                      placeholder="What did you like or dislike?"
                      className="w-full p-3 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/40 focus:border-accent focus:outline-none resize-none"
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    variant="primary" 
                    disabled={submittingReview}
                    className="w-full bg-accent hover:bg-accentHover text-white mt-2 border-none"
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {reviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-16 text-center border border-muted border-dashed rounded-2xl bg-secondary/30">
                <Star className="h-16 w-16 text-muted mb-4" />
                <h3 className="text-xl font-bold mb-2">No reviews yet</h3>
                <p className="text-muted">Be the first to review this product!</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="p-8 rounded-2xl bg-secondary shadow-sm border border-muted transition-all hover:shadow-md">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      {review.profiles?.avatar_url ? (
                        <img src={review.profiles.avatar_url} alt="Avatar" className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center">
                          <UserIcon className="h-6 w-6 text-muted" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold">{review.profiles?.full_name || 'Anonymous User'}</p>
                        <p className="text-xs text-muted">
                          {new Date(review.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={cn("h-4 w-4", star <= review.rating ? "fill-current" : "text-muted")} 
                        />
                      ))}
                    </div>
                  </div>
                  <h4 className="text-lg font-bold mb-2">{review.title}</h4>
                  <p className="text-muted leading-relaxed">{review.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
