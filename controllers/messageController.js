import Message from "../models/Message.js"

export const sendMessage = async (req, res) => {
  try {
    const { recipientId, content } = req.body

    if (!recipientId || !content) {
      return res.status(400).json({ error: "Recipient ID and content are required" })
    }

    const message = await Message.create({
      senderId: req.userId,
      recipientId,
      content,
    })

    await message.populate("senderId", "fullName avatar")

    res.status(201).json({ message: "Message sent successfully", data: message })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getMessages = async (req, res) => {
  try {
    const { conversationWith } = req.query

    if (!conversationWith) {
      return res.status(400).json({ error: "Conversation ID required" })
    }

    const messages = await Message.find({
      $or: [
        { senderId: req.userId, recipientId: conversationWith },
        { senderId: conversationWith, recipientId: req.userId },
      ],
    })
      .populate("senderId", "fullName avatar")
      .sort({ createdAt: 1 })

    res.status(200).json(messages)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params

    const message = await Message.findByIdAndUpdate(messageId, { isRead: true }, { new: true })

    if (!message) {
      return res.status(404).json({ error: "Message not found" })
    }

    res.status(200).json({ message: "Message marked as read", data: message })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getConversations = async (req, res) => {
  try {
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: req.userId }, { recipientId: req.userId }],
        },
      },
      {
        $group: {
          _id: {
            $cond: [{ $eq: ["$senderId", req.userId] }, "$recipientId", "$senderId"],
          },
          lastMessage: { $last: "$content" },
          lastMessageAt: { $last: "$createdAt" },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ["$recipientId", req.userId] }, { $eq: ["$isRead", false] }] }, 1, 0],
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $sort: { lastMessageAt: -1 },
      },
    ])

    res.status(200).json(conversations)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const sendGroupMessage = async (req, res) => {
  try {
    const { groupId, content } = req.body

    if (!groupId || !content) {
      return res.status(400).json({ error: "Group ID and content are required" })
    }

    const message = await Message.create({
      senderId: req.userId,
      groupId,
      content,
      messageType: "group",
    })

    await message.populate("senderId", "fullName avatar")

    res.status(201).json({ message: "Group message sent successfully", data: message })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.query

    if (!groupId) {
      return res.status(400).json({ error: "Group ID required" })
    }

    const messages = await Message.find({
      groupId,
      messageType: "group",
    })
      .populate("senderId", "fullName avatar")
      .sort({ createdAt: 1 })

    res.status(200).json(messages)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
