import Notification from "../models/Notification.js"

export const createNotification = async (userId, type, title, message, link = null) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      link,
    })
    return notification
  } catch (error) {
    console.error("Error creating notification:", error.message)
  }
}

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.userId }).sort({ createdAt: -1 })

    res.status(200).json(notifications)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params

    const notification = await Notification.findByIdAndUpdate(notificationId, { isRead: true }, { new: true })

    if (!notification) {
      return res.status(404).json({ error: "Notification not found" })
    }

    res.status(200).json({ message: "Notification marked as read", notification })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.userId }, { isRead: true })

    res.status(200).json({ message: "All notifications marked as read" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params

    await Notification.deleteOne({ _id: notificationId })

    res.status(200).json({ message: "Notification deleted" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
