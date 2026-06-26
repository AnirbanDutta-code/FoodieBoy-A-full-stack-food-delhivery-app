import React from "react";
import { Star } from "lucide-react";
import "./MenuItem.css";

export default function MenuItem({ food, addToCart, restaurantName }) {
  return (
    <div className="menu-item">
      <div className="item-details">
        <div className="food-tags">
          <span className={`veg-nonveg-badge ${food.isNonVeg ? 'non-veg' : 'veg'}`}>
            <span className="outer-square">
              <span className="inner-circle"></span>
            </span>
            <span className="badge-text">{food.isNonVeg ? 'Non-Veg' : 'Veg'}</span>
          </span>
          {food.isSpicy && (
            <span className="spicy-badge">🌶️ Spicy</span>
          )}
        </div>
        <h3 className="item-name">{food.name}</h3>
        <div className="item-price">₹{food.price}</div>
        {food.rating && (
          <div className="item-rating">
            <Star size={14} fill="var(--primary-color)" stroke="var(--primary-color)" /> {food.rating}
          </div>
        )}
        <p className="item-description">{food.description}</p>
      </div>

      <div className="item-action-container">
        {food.foodImage ? (
          <div className="item-image-wrapper">
            <img src={food.foodImage} className="foodimg" alt={food.name} />
            <button
              className="add-to-cart-btn"
              onClick={() => addToCart(food, restaurantName)}
            >
              ADD <span className="plus">+</span>
            </button>
          </div>
        ) : (
          <button
            className="add-to-cart-btn no-image"
            onClick={() => addToCart(food, restaurantName)}
          >
            ADD <span className="plus">+</span>
          </button>
        )}
      </div>
    </div>
  );
}
