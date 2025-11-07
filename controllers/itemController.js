import Item from "../models/Item.js"

export const createItem = async (req, res) => {
  try {
    const {
      title,
      isbn,
      condition,
      price,
      description,
      images,
      university,
      pickupLocation,
      shippingAvailable,
      itemType,
    } = req.body

    const item = await Item.create({
      sellerId: req.userId,
      title,
      isbn,
      condition,
      price,
      description,
      images: images || [],
      university,
      pickupLocation,
      shippingAvailable,
      itemType: itemType || "book",
    })

    res.status(201).json({ message: "Item created successfully", item })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getItems = async (req, res) => {
  try {
    const { university, itemType, minPrice, maxPrice, search } = req.query
    const filter = { isAvailable: true }

    if (university) filter.university = university
    if (itemType) filter.itemType = itemType
    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = Number.parseFloat(minPrice)
      if (maxPrice) filter.price.$lte = Number.parseFloat(maxPrice)
    }
    if (search) {
      filter.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    const items = await Item.find(filter).populate("sellerId", "fullName email").sort({ createdAt: -1 })

    res.status(200).json(items)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getItemById = async (req, res) => {
  try {
    const { itemId } = req.params

    const item = await Item.findById(itemId).populate("sellerId", "fullName email avatar")

    if (!item) {
      return res.status(404).json({ error: "Item not found" })
    }

    res.status(200).json(item)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const updateItem = async (req, res) => {
  try {
    const { itemId } = req.params

    const item = await Item.findById(itemId)

    if (!item) {
      return res.status(404).json({ error: "Item not found" })
    }

    if (item.sellerId.toString() !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    Object.assign(item, req.body)
    item.updatedAt = new Date()

    await item.save()

    res.status(200).json({ message: "Item updated successfully", item })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const deleteItem = async (req, res) => {
  try {
    const { itemId } = req.params

    const item = await Item.findById(itemId)

    if (!item) {
      return res.status(404).json({ error: "Item not found" })
    }

    if (item.sellerId.toString() !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    await Item.deleteOne({ _id: itemId })

    res.status(200).json({ message: "Item deleted successfully" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
