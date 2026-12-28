import React, { useState, useEffect } from "react";
import { api } from "../api";

const PRODUCTS = [
  {
    id: "P1001",
    name: "Noise Cancelling Headphones",
    category: "Accessories",
    price: 9999,
    description: "Over-ear wireless headphones with active noise cancellation.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=85",
  },
  {
    id: "P1002",
    name: "Mechanical Keyboard",
    price: 5499,
    description: "RGB mechanical keyboard with blue switches.",
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=85",
  },
  {
    id: "P1003",
    name: "4K Monitor",
    price: 22999,
    category: "Electronics",
    description: "27-inch 4K UHD monitor for productivity and gaming.",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=85",
  },
  {
    id: "P1004",
    name: "Smart Coffee Maker",
    price: 12500,
    category: "Electronics",
    description: "Wi-Fi enabled coffee machine with schedule programming.",
    image: "https://www.hellotech.com/blog/wp-content/uploads/2020/09/Atomi-Smart-Coffee-Maker-Best-Budget-Smart-Coffee-Maker-996x1024.jpg",
  },
  {
    id: "P1005",
    name: "Fitness Tracker Watch",
    price: 7999,
    category: "Wearables",
    description: "Waterproof watch with heart rate and sleep tracking.",
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=85",
  },
  {
    id: "P1006",
    name: "Ergonomic Gaming Mouse",
    price: 3299,
    description: "High-precision optical mouse with customizable buttons.",
    category: "Accessories",
    image: "https://cdn.awsli.com.br/2500x2500/1318/1318167/produto/122256448/567786927f.jpg",
  },
  {
    id: "P1007",
    name: "Bluetooth Speaker",
    price: 3499,
    category: "Electronics",
    description: "Portable wireless speaker with powerful sound and deep bass.",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=85",
  },
  {
    id: "P1008",
    name: "Laptop",
    price: 54999,
    category: "Electronics",
    description: "High-performance laptop for work, study and entertainment.",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=85",
  },
  {
    id: "P1009",
    name: "Wireless Earbuds",
    price: 2499,
    description: "Compact wireless earbuds with clear audio and comfortable fit.",
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600&q=85",
    category: "Accessories",
  },
];

function ProductImage({ product }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="product-image-container">
      {!imageFailed ? (
        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="product-image-fallback">
          Image unavailable
        </div>
      )}
    </div>
  );
}


// Star display component
function StarRating({ rating }) {
  return (
    <span style={{ color: "#f59e0b", fontSize: "19px" }}>
      {"★".repeat(Math.round(rating))}
      {"☆".repeat(5 - Math.round(rating))}
    </span>
  );
}


// Product review component
function ProductReviews({ product }) {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const [showReviews, setShowReviews] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch reviews from backend
  const fetchReviews = async () => {
    try {
      setLoading(true);

      const response = await api.get(`/reviews/${product.id}`);

      setReviews(response.data.reviews || []);
      setAverageRating(response.data.averageRating || 0);
      setTotalReviews(response.data.totalReviews || 0);
      setError("");
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      setError("Unable to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Load reviews when component opens
  useEffect(() => {
    if (showReviews) {
      fetchReviews();
    }
  }, [showReviews, product.id]);

  // Submit customer review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!userName.trim() || !reviewText.trim()) {
      alert("Please enter your name and review.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      await api.post("/reviews/", {
        product_id: product.id,
        user_name: userName.trim(),
        rating: Number(rating),
        review_text: reviewText.trim(),
      });

      alert("Your review has been submitted successfully!");

      setUserName("");
      setRating(5);
      setReviewText("");

      await fetchReviews();
    } catch (err) {
      console.error("Failed to submit review:", err);
      setError(
        err.response?.data?.detail ||
        "Failed to submit review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        marginTop: "15px",
        paddingTop: "12px",
        borderTop: "1px solid #e2e8f0",
      }}
    >
      <button
        type="button"
        className="secondary-button"
        onClick={() => setShowReviews((prev) => !prev)}
      >
        {showReviews ? "Hide Reviews" : "Ratings & Reviews"}
        {" "}({totalReviews})
      </button>

      {showReviews && (
        <div style={{ marginTop: "15px" }}>

          {/* Average rating */}
          <div style={{ marginBottom: "15px" }}>
            <h4 style={{ marginBottom: "5px" }}>
              Customer Ratings
            </h4>

            <StarRating rating={averageRating} />

            <p style={{ margin: "4px 0", color: "#64748b" }}>
              {averageRating.toFixed(1)} out of 5
              {" "}({totalReviews} reviews)
            </p>
          </div>

          {/* Review submission form */}
          <form onSubmit={handleSubmitReview}>
            <h4>Write a Review</h4>

            <input
              type="text"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              maxLength={100}
              required
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
              }}
            />

            <label style={{ display: "block", marginBottom: "5px" }}>
              Select Rating:
            </label>

            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              style={{
                padding: "9px",
                marginBottom: "10px",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
              }}
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Very Good</option>
              <option value={3}>3 - Good</option>
              <option value={2}>2 - Fair</option>
              <option value={1}>1 - Poor</option>
            </select>

            <textarea
              placeholder="Write your experience with this product..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={3}
              required
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "10px",
                border: "1px solid #cbd5e1",
                borderRadius: "7px",
                resize: "vertical",
              }}
            />

            <button
              type="submit"
              className="primary-button"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>

          {/* Existing reviews */}
          <div style={{ marginTop: "20px" }}>
            <h4>Customer Reviews</h4>

            {loading ? (
              <p>Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p>No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <div
                  key={review.id}
                  style={{
                    padding: "12px",
                    marginBottom: "10px",
                    background: "#f8fafc",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <strong>{review.userName}</strong>

                  <div>
                    <StarRating rating={review.rating} />
                  </div>

                  <p style={{ margin: "7px 0" }}>
                    {review.reviewText}
                  </p>

                  <small style={{ color: "#64748b" }}>
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleString()
                      : ""}
                  </small>
                </div>
              ))
            )}
          </div>

          {error && (
            <p style={{ color: "#dc2626", marginTop: "10px" }}>
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}


function ShopPage() {
  const sessionId = "S-demo-session";
  const userId = "U-demo";

  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("default");
  const [wishlist, setWishlist] = useState([]);
const [showWishlist, setShowWishlist] = useState(false);
const [wishlistLoading, setWishlistLoading] = useState(false);

useEffect(() => {
  const loadWishlist = async () => {
    try {
      setWishlistLoading(true);

      const response = await api.get(`/wishlist/${userId}`);

      setWishlist(response.data.wishlist || []);
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  loadWishlist();
}, []);

  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "low-high") return a.price - b.price;
    if (sortOrder === "high-low") return b.price - a.price;
    if (sortOrder === "name") return a.name.localeCompare(b.name);
    return 0;
  });

  const sendEvent = async (eventType, product) => {
    try {
      await api.post("/events", {
        eventType,
        userId,
        sessionId,
        productId: product.id,
        price: product.price,
        currency: "INR",
        timestamp: Date.now(),
      });

      console.log(`Sent ${eventType} event for ${product.id}`);
    } catch (err) {
      console.error("Failed to send event", err);
      alert("Failed to send event. Check backend.");
    }
  };

  const handleView = (product) => {
    sendEvent("VIEW", product);
  };

  const handleAddToCart = (product) => {
    setCart((prev) => [...prev, product]);
    sendEvent("ADD_TO_CART", product);
  };
  const isInWishlist = (productId) => {
  return wishlist.some((item) => item.productId === productId);
};

const handleWishlist = async (product) => {
  if (isInWishlist(product.id)) {
    // Remove product from wishlist
    try {
      await api.delete(`/wishlist/${userId}/${product.id}`);

      setWishlist((previous) =>
        previous.filter((item) => item.productId !== product.id)
      );

      alert("Product removed from wishlist!");
    } catch (error) {
      console.error("Failed to remove wishlist item:", error);
      alert("Could not remove product from wishlist.");
    }
  } else {
    // Add product to wishlist
    try {
      const response = await api.post("/wishlist/", {
        user_id: userId,
        product_id: product.id,
      });

      setWishlist((previous) => [
        ...previous,
        {
          id: response.data.id,
          productId: product.id,
        },
      ]);

      alert("Product added to wishlist!");
    } catch (error) {
      console.error("Failed to add wishlist item:", error);
      alert("Could not add product to wishlist.");
    }
  }
};

  const handlePurchase = (product) => {
    sendEvent("PURCHASE", product);
    alert(`Purchase completed for ${product.name}`);
  };

  const cartTotal = cart.reduce((sum, p) => sum + p.price, 0);

  return (
    <div>
      <h2>Shop</h2>

      <p>
        This is the customer-facing e-commerce page. Every interaction sends
        events to the backend (VIEW / ADD_TO_CART / PURCHASE).
      </p>

      {/* CART */}
      <div
        style={{
          margin: "1rem 0",
          padding: "0.75rem 1rem",
          borderRadius: "10px",
          border: "1px solid #eee",
          background: "#fefce8",
        }}
      >
        <h3>Cart</h3>

        {cart.length === 0 ? (
          <p>No items in cart yet.</p>
        ) : (
          <>
            <ul>
              {cart.map((item, idx) => (
                <li key={idx}>
                  {item.name} – ₹ {item.price.toLocaleString("en-IN")}
                </li>
              ))}
            </ul>

            <p>
              <strong>Total:</strong> ₹ {cartTotal.toLocaleString("en-IN")}
            </p>
          </>
        )}
      </div>
      <div className="wishlist-section">
  <h3>
    My Wishlist ({wishlist.length})
  </h3>

  <button onClick={() => setShowWishlist(!showWishlist)}>
    {showWishlist ? "Hide Wishlist" : "View Wishlist"}
  </button>

  {showWishlist && (
    <div>
      {wishlistLoading ? (
        <p>Loading wishlist...</p>
      ) : wishlist.length === 0 ? (
        <p>Your wishlist is empty.</p>
      ) : (
        wishlist.map((item) => {
          const product = PRODUCTS.find(
            (p) => p.id === item.productId
          );

          if (!product) return null;

          return (
            <div key={item.productId}>
              <p>{product.name} - ₹{product.price}</p>

              <button onClick={() => handleWishlist(product)}>
                Remove
              </button>
            </div>
          );
        })
      )}
    </div>
  )}
</div>

      {/* SEARCH, CATEGORY AND SORTING */}
      <div className="shop-controls">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="shop-search"
        />

        <div className="category-filters">
          {["All", "Electronics", "Accessories", "Wearables"].map(
            (category) => (
              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            )
          )}
        </div>

        <div className="sort-controls">
          <label htmlFor="product-sort">Sort products: </label>

          <select
            id="product-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="product-sort"
          >
            <option value="default">Default Order</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* PRODUCT GRID */}
      <div className="product-grid">
        {sortedProducts.map((p) => (
          <div key={p.id} className="product-card">
            <ProductImage product={p} />

            <h3>{p.name}</h3>

            <p className="product-description">
              {p.description}
            </p>

            <p className="product-price">
              ₹ {p.price.toLocaleString("en-IN")}
            </p>

            <div className="button-row">
  <button onClick={() => handleView(p)}>View</button>

  <button onClick={() => handleAddToCart(p)}>
    Add to Cart
  </button>

  <button onClick={() => handlePurchase(p)}>
    Purchase
  </button>

  <button onClick={() => handleWishlist(p)}>
    {isInWishlist(p.id)
      ? "♥ Remove from Wishlist"
      : "♡ Add to Wishlist"}
  </button>
</div>

            {/* PRODUCT REVIEWS */}
            <ProductReviews product={p} />
          </div>
        ))}
      </div>

      {sortedProducts.length === 0 && (
        <p className="empty-products">
          No products found. Try another search.
        </p>
      )}
    </div>
  );
}

export default ShopPage;
