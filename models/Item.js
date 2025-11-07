import mongoose from "mongoose"

const ItemSchema = new mongoose.Schema({
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  isbn: String,
  condition: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  description: String,
  images: [String],
  isAvailable: {
    type: Boolean,
    default: true,
  },
  university: String,
  pickupLocation: String,
  shippingAvailable: {
    type: Boolean,
    default: false,
  },
  itemType: {
    type: String,
    enum: ["book", "lab_equipment", "calculator", "stationery", "electronics", "other"],
    default: "book",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

const Item = mongoose.model("Item", ItemSchema)
export default Item
