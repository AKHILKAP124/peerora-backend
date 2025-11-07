import ConnectionRequest from "../models/ConnectionRequest.js"
import Notification from "../models/Notification.js"

export const sendConnectionRequest = async (req, res) => {
  try {
    const { recipientId, message } = req.body

    if (!recipientId) {
      return res.status(400).json({ error: "Recipient ID is required" })
    }

    if (recipientId === req.userId) {
      return res.status(400).json({ error: "Cannot send connection request to yourself" })
    }

    // Check if request already exists
    const existingRequest = await ConnectionRequest.findOne({
      senderId: req.userId,
      recipientId,
      status: "pending",
    })

    if (existingRequest) {
      return res.status(400).json({ error: "Connection request already sent" })
    }

    const connectionRequest = await ConnectionRequest.create({
      senderId: req.userId,
      recipientId,
      message,
    })

    await connectionRequest.populate("senderId", "fullName avatar")

    // Create notification
    await Notification.create({
      userId: recipientId,
      type: "connection_request",
      title: "New Connection Request",
      message: "Someone sent you a connection request",
    })

    res.status(201).json({
      message: "Connection request sent successfully",
      data: connectionRequest,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getPendingRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      recipientId: req.userId,
      status: "pending",
    })
      .populate("senderId", "fullName avatar bio")
      .sort({ createdAt: -1 })

    res.status(200).json(requests)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getSentRequests = async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      senderId: req.userId,
    })
      .populate("recipientId", "fullName avatar bio")
      .sort({ createdAt: -1 })

    res.status(200).json(requests)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const acceptConnectionRequest = async (req, res) => {
  try {
    const { requestId } = req.params

    const connectionRequest = await ConnectionRequest.findById(requestId)

    if (!connectionRequest) {
      return res.status(404).json({ error: "Connection request not found" })
    }

    if (connectionRequest.recipientId.toString() !== req.userId) {
      return res.status(403).json({ error: "You cannot accept this request" })
    }

    connectionRequest.status = "accepted"
    connectionRequest.respondedAt = new Date()
    await connectionRequest.save()

    // Create notification for sender
    await Notification.create({
      userId: connectionRequest.senderId,
      type: "connection_accepted",
      title: "Connection Accepted",
      message: "Your connection request was accepted",
    })

    res.status(200).json({
      message: "Connection request accepted",
      data: connectionRequest,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const rejectConnectionRequest = async (req, res) => {
  try {
    const { requestId } = req.params

    const connectionRequest = await ConnectionRequest.findById(requestId)

    if (!connectionRequest) {
      return res.status(404).json({ error: "Connection request not found" })
    }

    if (connectionRequest.recipientId.toString() !== req.userId) {
      return res.status(403).json({ error: "You cannot reject this request" })
    }

    connectionRequest.status = "rejected"
    connectionRequest.respondedAt = new Date()
    await connectionRequest.save()

    res.status(200).json({
      message: "Connection request rejected",
      data: connectionRequest,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const cancelConnectionRequest = async (req, res) => {
  try {
    const { requestId } = req.params

    const connectionRequest = await ConnectionRequest.findById(requestId)

    if (!connectionRequest) {
      return res.status(404).json({ error: "Connection request not found" })
    }

    if (connectionRequest.senderId.toString() !== req.userId) {
      return res.status(403).json({ error: "You can only cancel your own requests" })
    }

    await ConnectionRequest.findByIdAndDelete(requestId)

    res.status(200).json({ message: "Connection request cancelled" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
