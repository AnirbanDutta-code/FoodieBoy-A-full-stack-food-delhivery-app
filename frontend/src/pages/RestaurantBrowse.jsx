import { useState, useEffect } from "react";
import { Star, Clock } from "lucide-react";
import "./RestaurantBrowse.css";
import MenuItem from "../components/MenuItem";
import { restaurantAPI } from "../services/api";
import { FoodAPI } from "../services/api";


export default function RestaurantBrowse({ cart, setCart }) {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [availabeFoods, setAvailabeFoods] = useState();
  const [locationStatus, setLocationStatus] = useState("detecting"); // "detecting" | "nearby" | "all" | "error"

  // Fetch ALL restaurants (fallback when location is denied)
  async function fetchAll() {
    try {
      const response = await restaurantAPI.getAllRestaurent();
      setRestaurants(response.data.data);
      setLocationStatus("all");
    } catch (err) {
      console.error("Failed to fetch restaurants:", err);
      setLocationStatus("error");
    }
  }

  // Fetch restaurants near the user's GPS position
  async function fetchNearby(lat, lng) {
    try {
      const response = await restaurantAPI.getNearby(lat, lng, 10000); // 5km radius
      setRestaurants(response.data.data);
      setLocationStatus("nearby");
    } catch (err) {
      console.error("Nearby fetch failed, falling back to all:", err);
      fetchAll();
    }
  }

  useEffect(() => {
    if (!navigator.geolocation) {
      // Browser doesn't support geolocation — fetch all
      fetchAll();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // User allowed location access
        fetchNearby(position.coords.latitude, position.coords.longitude);
      },
      () => {
        // User denied or error — fall back to showing all restaurants
        fetchAll();
      },
      { timeout: 8000 }
    );
  }, []);


  const addToCart = (item) => {
    const existingItemIndex = cart.findIndex(
      (cartItem) => (cartItem._id) === (item._id)
    );
    if (existingItemIndex > -1) {
      const newCart = [...cart];
      newCart[existingItemIndex] = {
        ...newCart[existingItemIndex],
        quantity: (newCart[existingItemIndex].quantity || 1) + 1,
      };
      setCart(newCart);
    } else {
      const cartItem = {
        ...item,
        quantity: 1,
        cartId: Date.now(),
      };
      setCart([...cart, cartItem]);
    }
  };



  const filteredRestaurants = restaurants.filter((r) =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAllFoods = async (id) => {
    const response = await FoodAPI.getAllFoods(id)

    if (response.statusCode == 400) {
      // invalid id — handled by the API error response
    }
    setAvailabeFoods(response.data.data)
  }

  return (
    <div className="restaurant-browse">
      {/* page header and search */}
      {!selectedRestaurant && (
        <div className="browse-header">
          <h2>Restaurants with online food delivery</h2>

          {/* Location status banner */}
          <div className={`location-banner location-banner--${locationStatus}`}>
            {locationStatus === "detecting" && <span>📍 Detecting your location...</span>}
            {locationStatus === "nearby" && <span>📍 Showing restaurants near you</span>}
            {locationStatus === "all" && <span>🌐 Showing all restaurants (location not available)</span>}
            {locationStatus === "error" && <span>⚠️ Could not load restaurants</span>}
          </div>

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search for restaurant, cuisine or a dish"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* restaurants grid view */}
      {!selectedRestaurant ? (

        < div className="restaurants-grid">
          {filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className="restaurant-card"
              onClick={() => {
                setSelectedRestaurant(restaurant);
                getAllFoods(restaurant._id);
              }}
            >
              <div className="restaurant-image">
                {restaurant.image && (
                  restaurant.image.startsWith("http") ||
                  restaurant.image.startsWith("/") ||
                  restaurant.image.startsWith(".") ||
                  restaurant.image.startsWith("data:") ||
                  /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)/i.test(restaurant.image)
                ) ? (
                  <img src={restaurant.image} alt={restaurant.name} className="restaurant-img" />
                ) : (
                  <div className="restaurant-img-placeholder">{restaurant.image || "🍽️"}</div>
                )}
                {/* Optional Swiggy PRO/Discount badge could go here */}
                {/* <div className="restaurant-offer-badge">₹150 OFF</div> */}
              </div>

              <div className="restaurant-card-content">
                <h3>{restaurant.name}</h3>

                <div className="restaurant-rating-time">
                  <span className="rating-badge">
                    <Star size={14} fill="white" stroke="white" />
                    <span>{restaurant.rating || "4.2"}</span>
                  </span>
                  <span className="dot-separator">•</span>
                  {/* <span className="delivery-time">
                    35-40 mins
                  </span> */}
                </div>

                <div className="restaurant-meta-cuisines">
                  {restaurant.cuisines && restaurant.cuisines.length > 0 ? (
                    <p>{restaurant.cuisines.join(", ")}</p>
                  ) : null}
                  {restaurant.location?.city && (
                    <p>{restaurant.location.city}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="menu-view">
          <button
            className="back-btn"
            onClick={() => setSelectedRestaurant(null)}
          >
            ← Back to Restaurants
          </button>

          <div className="restaurant-detail-header">
            <h2>{selectedRestaurant.name}</h2>
            <div className="restaurant-meta-info">
              <span className="rating-badge large">
                <Star size={16} fill="white" stroke="white" />
                <span>{selectedRestaurant.rating || "4.2"}</span>
              </span>
              <span className="timing">
                <Clock size={16} /> {selectedRestaurant.openingTime} - {selectedRestaurant.closingTime}
              </span>
            </div>
          </div>

          <div className="menu-items">
            {availabeFoods && availabeFoods.length > 0 ? (
              availabeFoods.map((food) => (
                <MenuItem
                  key={food._id}
                  food={food}
                  addToCart={addToCart}
                  restaurantName={selectedRestaurant.name}
                />
              ))
            ) : (
              <div className="no-items-message">
                <h2>No items available from this restaurant</h2>
                <p>Please check back later or view other restaurants.</p>
              </div>
            )}
          </div>
        </div>
      )
      }
    </div >
  );
}
