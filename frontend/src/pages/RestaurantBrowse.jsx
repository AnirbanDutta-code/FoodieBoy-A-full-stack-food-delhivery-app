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

  async function getall() {
    try {
      const response = await restaurantAPI.getAllRestaurent();
      const mockRestaurants = response.data.data;
      setRestaurants(mockRestaurants);

      console.log(response.data.data);
    } catch (err) {
      console.log(err);
      const mockRestaurants = [
        {
          id: 6,
          name: "Noodle House",
          image: "🍜",
          rating: 4.4,
          items: [
            {
              id: 601,
              name: "Hakka Noodles",
              price: 219,
              description: "Stir-fried noodles",
            },
            {
              id: 602,
              name: "Ramen",
              price: 299,
              description: "Japanese style",
            },
            {
              id: 603,
              name: "Spring Rolls",
              price: 149,
              description: "Crispy rolls",
            },
          ],
        },
      ];
      console.log("done");
      setRestaurants(mockRestaurants);
    }
  }

  useEffect(() => {
    getall();
  }, []);



  const addToCart = (item, restaurantName) => {
    const existingItemIndex = cart.findIndex(
      (cartItem) => (cartItem.id) === (item.id)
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
        restaurantName,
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
      console.log("please select a valid id ")
    }
    setAvailabeFoods(response.data.data)
  }

  return (
    <div className="restaurant-browse">
      <div className="browse-header">
        <h1>Order from Your Favorite Restaurants</h1>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {!selectedRestaurant ? (
        <div className="restaurants-grid">
          {filteredRestaurants.map((restaurant) => (
            <div key={restaurant.id} className="restaurant-card">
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
                  restaurant.image
                )}
              </div>
              <h3>{restaurant.name}</h3>
              <div className="restaurant-info">
                <span className="rating">
                  <Star size={16} fill="var(--primary-color)" stroke="var(--primary-color)" /> {restaurant.rating || 4.2}
                </span>
                <span className="opening-time">
                  <Clock size={16} /> {restaurant.openingTime}
                </span>
                <span className="closing-time">
                  <Clock size={16} /> {restaurant.closingTime}
                </span>
              </div>
              <button
                className="btn btn-primary btn-small"
                onClick={() => {
                  setSelectedRestaurant(restaurant);
                  getAllFoods(restaurant._id);
                }}
              >
                View Menu
              </button>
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
              <span className="rating">
                <Star size={18} fill="var(--primary-color)" stroke="var(--primary-color)" /> {selectedRestaurant.rating || "4.2"}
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
      )}
    </div>
  );
}
