import { useEffect, useState } from "react";
import { Plus, X, Edit2, Check, RefreshCcw, Star, Trash2 } from "lucide-react";
import { restaurantAPI } from "../services/api";
import "./RestaurantControl.css";

export default function RestaurantControl({ user }) {
  const [foodItems, setFoodItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    isNonVeg: false,
    isSpicy: false,
    image: null,
  });

  useEffect(() => {
    async function getAllFoods() {
      try {
        const response = await restaurantAPI.getAllfood();
        if (!response) {
          throw new Error("Error while fetching foods");
        }
        if (response.statusCode === 400) {
          console.log("no food added");
          return;
        }
        console.log(response.data.data);
        setFoodItems(response.data.data);
      } catch (err) {
        console.error(err);
      }
    }

    getAllFoods();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      isNonVeg: false,
      isSpicy: false,
      image: null,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("description", formData.description);
      data.append("price", Number(formData.price));
      data.append("isNonVeg", Boolean(formData.isNonVeg));
      data.append("isSpicy", Boolean(formData.isSpicy));
      if (formData.image) {
        data.append("foodImage", formData.image); // field name must match backend multer config
      }
      console.log(data);
      console.log(formData.name);
      mongodb://localhost:27017/
      await restaurantAPI.addFoodItem(data);

      setMessage({
        type: "success",
        text: editingId
          ? "Food item updated successfully!"
          : "Food item added successfully!",
      });

      resetForm();
      // Optionally refresh the food items list here
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to save food item",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleDelete = (itemId) => {
    if (window.confirm("Are you sure you want to delete this food item?")) {
      setFoodItems((prev) => prev.filter((item) => item._id !== itemId));
      setMessage({
        type: "success",
        text: "Food item deleted successfully!",
      });
    }
  };

  return (
    <div className="restaurant-control">
      <div className="restaurant-header">
        <h2>Restaurant Management</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          {showForm ? "Cancel" : "Add Food Item"}
        </button>
      </div>



      {message.text && (
        <div className={`message message-${message.type}`}>
          {message.text}
          <button
            className="message-close"
            onClick={() => setMessage({ type: "", text: "" })}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {showForm && (
        <div className="food-form-container">
          <form onSubmit={handleSubmit} className="food-form">
            <h3>{editingId ? "Edit Food Item" : "Add New Food Item"}</h3>

            <div className="form-group">
              <label htmlFor="name">Food Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="e.g., Margherita Pizza"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your food item"
                rows="3"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Price (₹) *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  placeholder="299"
                  step="0.01"
                  min="0"
                />
              </div>

              <div className="isSpicy isNonVeg">
                <label htmlFor="isSpicy">Spicy</label>
                <input
                  type="checkbox"
                  id="isSpicy"
                  name="isSpicy"
                  checked={formData.isSpicy}
                  onChange={handleInputChange}
                />
                <label htmlFor="isNonVeg">Non-Veg</label>
                <input
                  type="checkbox"
                  id="isNonVeg"
                  name="isNonVeg"
                  checked={formData.isNonVeg}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="image">Food Image</label>
              <input
                type="file"
                id="image"
                name="image"
                onChange={handleImageChange}
                accept="image/*"
              />
              {formData.image && (
                <div className="image-preview">
                  {/* <img src={formData.image} alt="Preview" />
                    <img
                      id="preview"
                      src="formData.image"
                      alt="Image preview"
                      style="display:none; max-width: 300px;"
                    /> */}
                </div>
              )}
            </div>

            <div className="form-buttons">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                <Check size={18} />
                {loading ? "Saving..." : editingId ? "Update Item" : "Add Item"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="food-items-list">
        {foodItems.length === 0 ? (
          <div className="empty-state">
            <p>No food items yet. Click "Add Food Item" to get started!</p>
          </div>
        ) : (
          <div className="menu-items">
            {foodItems.map((item) => (
              <div key={item._id} className="menu-item">
                <div className="item-details">
                  <div className="food-tags">
                    <span className={`veg-nonveg-badge ${item.isNonVeg ? 'non-veg' : 'veg'}`}>
                      <span className="outer-square">
                        <span className="inner-circle"></span>
                      </span>
                      <span className="badge-text">{item.isNonVeg ? 'Non-Veg' : 'Veg'}</span>
                    </span>
                    {item.isSpicy && (
                      <span className="spicy-badge">🌶️ Spicy</span>
                    )}
                  </div>
                  <h3 className="item-name">{item.name}</h3>
                  <div className="item-price">₹{item.price}</div>
                  {item.rating && (
                    <div className="item-rating">
                      <Star size={14} fill="#ffaa00" stroke="#ffaa00" /> {item.rating}
                    </div>
                  )}
                  <p className="item-description">{item.description}</p>
                </div>
                
                <div className="item-action-container">
                  {item.foodImage ? (
                    <div className="item-image-wrapper">
                      <img src={item.foodImage} className="foodimg" alt={item.name} />
                      <div className="owner-actions-overlay">
                        <button
                          className="owner-btn edit-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit Item"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="owner-btn delete-btn"
                          onClick={() => handleDelete(item._id)}
                          title="Delete Item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="owner-actions-no-image">
                      <button
                        className="owner-btn edit-btn"
                        onClick={() => handleEdit(item)}
                        title="Edit Item"
                      >
                        <Edit2 size={14} /> <span>Edit</span>
                      </button>
                      <button
                        className="owner-btn delete-btn"
                        onClick={() => handleDelete(item._id)}
                        title="Delete Item"
                      >
                        <Trash2 size={14} /> <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
