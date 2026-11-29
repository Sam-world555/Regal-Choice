// FILE: frontend/src/App.jsx
import { API_URL } from "./config";
import { useEffect, useRef, useState, useMemo, lazy, Suspense } from "react";
import axios from "axios";
import "./App.css";
import "react-toastify/dist/ReactToastify.css";
import "./components/Skeleton.css";
import { toast } from "react-toastify";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ProductSkeleton from "./components/ProductSkeleton";
import ProductCarousel from "./components/ProductCarousel";
import SEO from "./components/SEO";
import "./Wishlist.css";
import "./Carousel.css";
import "./SearchSuggestions.css";
import { Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";

// Trust Pages Import
import { About, Contact, Privacy, Terms, Shipping, Returns } from "./TrustPages";

// --- LAZY LOADING ROUTES ---
const Cart = lazy(() => import("./Cart"));
const Orders = lazy(() => import("./Orders"));
const OrderDetails = lazy(() => import("./OrderDetails"));
const Login = lazy(() => import("./Login"));
const ForgotPassword = lazy(() => import("./ForgotPassword"));
const LoginWithOTP = lazy(() => import("./LoginWithOTP"));
const Register = lazy(() => import("./Register"));
const ProductDetails = lazy(() => import("./ProductDetails"));
const Checkout = lazy(() => import("./Checkout"));
const Wishlist = lazy(() => import("./Wishlist"));
const Profile = lazy(() => import("./Profile"));

// Admin routes lazy load
const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));
const AdminProducts = lazy(() => import("./admin/AdminProducts"));
const AdminOrders = lazy(() => import("./admin/AdminOrders"));
const AdminOrderDetails = lazy(() => import("./admin/AdminOrderDetails"));
const AdminReviews = lazy(() => import("./admin/AdminReviews"));
const AdminCoupons = lazy(() => import("./admin/AdminCoupons"));
const AdminUsers = lazy(() => import("./admin/AdminUsers"));
const AdminProfile = lazy(() => import("./admin/AdminProfile"));

// --- SCROLL TO TOP COMPONENT (FIX) ---
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function getStockInfo(stock) {
  if (!stock || stock <= 0) {
    return { label: "Out of Stock", className: "stock-badge-out" };
  }
  if (stock <= 5) {
    return { label: `Only ${stock} Left`, className: "stock-badge-low" };
  }
  return { label: "In Stock", className: "stock-badge-in" };
}

const POPULAR_SEARCHES = ["T-Shirt", "Jeans", "Hoodie", "Shirt", "Kurta"];

function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 8;
  const [search, setSearch] = useState("");
  const [addingToCartId, setAddingToCartId] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [togglingWishlistId, setTogglingWishlistId] = useState(null);
  const token = sessionStorage.getItem("token");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const searchWrapRef = useRef(null);

  useEffect(() => { fetchProducts(); }, [search]);

  useEffect(() => { if (token) { fetchWishlist(); } }, [token]);

  useEffect(() => {
    axios.get(API_URL + "/api/products")
      .then(({ data }) => setAllProducts(data))
      .catch((error) => console.log(error));
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchWishlist = async () => {
    try {
      const { data } = await axios.get(API_URL + "/api/wishlist", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWishlistIds(data.map((item) => item.product._id));
    } catch (error) { console.log(error); }
  };

  const handleToggleWishlist = async (productId) => {
    if (!token) { toast.warning("Please login first."); return; }
    try {
      setTogglingWishlistId(productId);
      const { data } = await axios.post(API_URL + "/api/wishlist/toggle", { productId }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.wishlisted) {
        setWishlistIds((prev) => [...prev, productId]);
        toast.success("Added to Wishlist");
      } else {
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
        toast.success("Removed from Wishlist");
      }
    } catch (error) {
      toast.error("Failed to update wishlist.");
    } finally { setTogglingWishlistId(null); }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_URL}/api/products?keyword=${search}`);
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    if (!token) { toast.warning("Please login first."); return; }
    try {
      setAddingToCartId(productId);
      await axios.post(API_URL + "/api/cart", { product: productId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Product added to cart!");
    } catch (error) {
      toast.error("Failed to add product.");
    } finally { setAddingToCartId(null); }
  };

  const productSuggestions = useMemo(() => {
    if (!search.trim()) return [];
    const term = search.trim().toLowerCase();
    return allProducts.filter((p) => p.name.toLowerCase().includes(term)).slice(0, 6);
  }, [search, allProducts]);

  const handleSelectSuggestion = (product) => {
    setShowSuggestions(false);
    navigate(`/product/${product._id}`);
  };

  const handlePopularSearchClick = (term) => {
    setSearch(term);
    setShowSuggestions(false);
    setCurrentPage(1);
  };

  const newArrivals = useMemo(() => [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8), [products]);
  const bestSellers = useMemo(() => products.filter((p) => p.bestseller).slice(0, 8), [products]);
  const featuredProducts = useMemo(() => products.filter((p) => p.featured).slice(0, 8), [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (category) result = result.filter((item) => item.category === category);
    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    return result;
  }, [products, category, sort]);

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  return (
    <div className="container">
      
      <SEO 
        title="Home" 
        description="Shop the latest premium oversized t-shirts and trousers at Regal Choice. Free shipping on orders above ₹999."
        url="/"
      />

      {/* 1. Hero Section */}
      <div className="brand-header">
        <p className="brand-eyebrow">Est. Tailored Goods</p>
        <h1>Regal Choice</h1>
        <div className="brand-rule" />
        <h2>Premium Clothing Brand</h2>

        <div className="search-wrap" ref={searchWrapRef}>
          <span className="search-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search Products..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            onFocus={() => setShowSuggestions(true)}
            className="search-bar"
          />
          {showSuggestions && (
            <div className="search-suggestions-dropdown">
              {search.trim() ? (
                productSuggestions.length > 0 ? (
                  productSuggestions.map((product) => (
                    <button key={product._id} className="search-suggestion-item" onClick={() => handleSelectSuggestion(product)}>
                      {product.image && <img src={product.image} alt="" className="search-suggestion-image" />}
                      <span className="search-suggestion-name">{product.name}</span>
                      <span className="search-suggestion-price">₹{product.price}</span>
                    </button>
                  ))
                ) : (
                  <p className="search-suggestion-empty">No matching products</p>
                )
              ) : (
                <div className="search-popular">
                  <p className="search-popular-label">Popular Searches</p>
                  <div className="search-popular-tags">
                    {POPULAR_SEARCHES.map((term) => (
                      <button key={term} className="search-popular-tag" onClick={() => handlePopularSearchClick(term)}>{term}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="filter-bar">
          <select className="filter-select" value={category} onChange={(e) => { setCategory(e.target.value); setCurrentPage(1); }}>
            <option value="">All Categories</option>
            <option value="T-Shirt">T-Shirt</option>
            <option value="Shirt">Shirt</option>
            <option value="Jeans">Jeans</option>
            <option value="Trouser">Trouser</option>
            <option value="Hoodie">Hoodie</option>
            <option value="Jacket">Jacket</option>
            <option value="Sweater">Sweater</option>
            <option value="Shorts">Shorts</option>
            <option value="Kurta">Kurta</option>
            <option value="Ethnic Wear">Ethnic Wear</option>
            <option value="Activewear">Activewear</option>
            <option value="Innerwear">Innerwear</option>
          </select>

          <select className="filter-select" value={sort} onChange={(e) => { setSort(e.target.value); setCurrentPage(1); }}>
            <option value="">Sort</option>
            <option value="low">Price Low → High</option>
            <option value="high">Price High → Low</option>
          </select>
        </div>
      </div>

      {/* 2. Trust Strip Wrapper */}
      <div className="trust-strip-wrapper">
        <div className="trust-strip">
          <div className="trust-item"><strong>Free Shipping</strong><span>On orders above ₹999</span></div>
          <div className="trust-item"><strong>Easy Returns</strong><span>7 Days Return Policy</span></div>
          <div className="trust-item"><strong>Secure Payments</strong><span>100% Safe Checkout</span></div>
          
          <div className="trust-item"><strong>Free Shipping</strong><span>On orders above ₹999</span></div>
          <div className="trust-item"><strong>Easy Returns</strong><span>7 Days Return Policy</span></div>
          <div className="trust-item"><strong>Secure Payments</strong><span>100% Safe Checkout</span></div>

          <div className="trust-item"><strong>Free Shipping</strong><span>On orders above ₹999</span></div>
          <div className="trust-item"><strong>Easy Returns</strong><span>7 Days Return Policy</span></div>
          <div className="trust-item"><strong>Secure Payments</strong><span>100% Safe Checkout</span></div>
        </div>
      </div>

      {/* 3. Products Wrapper */}
      <div className="products-container">
        
        {!loading && filteredProducts.length > 0 && (
          <p className="results-count">Showing {currentProducts.length} of {filteredProducts.length} products</p>
        )}

        {!search && (
          <>
            <ProductCarousel title="New Arrivals" products={newArrivals} loading={loading} />
            <ProductCarousel title="Best Sellers" products={bestSellers} loading={loading} />
            <ProductCarousel title="Featured" products={featuredProducts} loading={loading} />
          </>
        )}

        <div className="section-heading-wrapper">
          <h2 className="section-heading" style={{ textAlign: 'center', fontFamily: 'Playfair Display', margin: '60px 0 20px' }}>All Products</h2>
        </div>

        <div className="products">
          {loading ? (
            Array.from({ length: productsPerPage }).map((_, index) => <ProductSkeleton key={index} />)
          ) : currentProducts.length === 0 ? (
            <div className="state-message">
              <h2>No products found</h2>
              <p className="state-subtext">Try a different search or category.</p>
            </div>
          ) : (
            currentProducts.map((product) => {
              const stockInfo = getStockInfo(product.stock);
              const isOutOfStock = !product.stock || product.stock <= 0;
              return (
                <div className="card" key={product._id}>
                  <div className="card-image-wrap">
                    {product.image && <img src={product.image} alt={product.name} className="product-image" loading="lazy" />}
                    {product.discount > 0 && <span className="sale-badge">-{product.discount}%</span>}
                    <button
                      className={wishlistIds.includes(product._id) ? "wishlist-heart-btn active" : "wishlist-heart-btn"}
                      disabled={togglingWishlistId === product._id}
                      onClick={() => handleToggleWishlist(product._id)}
                    >
                      {wishlistIds.includes(product._id) ? "♥" : "♡"}
                    </button>
                  </div>
                  <div className="card-body">
                    <Link to={`/product/${product._id}`} className="card-title-link">
                      <h3>{product.name}</h3>
                    </Link>
                    <p className="card-category">{product.category}</p>
                    <span className={`stock-badge-pill ${stockInfo.className}`}>{stockInfo.label}</span>
                    <p className="card-description">{product.description}</p>
                    <div className="card-footer">
                      <div className="card-price-row">
                        <p className="card-price">₹{product.price}</p>
                        {product.originalPrice > product.price && <p className="card-price-original">₹{product.originalPrice}</p>}
                      </div>
                      <button className="add-to-cart-btn" disabled={addingToCartId === product._id || isOutOfStock} onClick={() => handleAddToCart(product._id)}>
                        {isOutOfStock ? "Out of Stock" : addingToCartId === product._id ? "Adding..." : "Add To Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            {Array.from({ length: totalPages }, (_, index) => (
              <button key={index} onClick={() => setCurrentPage(index + 1)} className={currentPage === index + 1 ? "page-btn page-btn-active" : "page-btn"}>
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <>
      {/* ScrollToTop component lagaya hai taaki page top se load ho */}
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<div style={{ textAlign: "center", padding: "100px", fontSize: "18px" }}>Loading Regal Choice...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/login-otp" element={<LoginWithOTP />} />
          <Route path="/register" element={<Register />} />
          
          {/* --- TRUST PAGES ROUTES --- */}
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/shipping-policy" element={<Shipping />} />
          <Route path="/return-policy" element={<Returns />} />
          
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetails />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>
          <Route path="/product/:id" element={<ProductDetails />} />
        </Routes>
      </Suspense>
      
      <Footer />
    </>
  );
}

export default App;