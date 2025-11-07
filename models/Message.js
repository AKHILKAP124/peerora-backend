import mongoose from "mongoose"

const MessageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "GroupChat",
  },
  content: {
    type: String,
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  messageType: {
    type: String,
    enum: ["direct", "group"],
    default: "direct",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

const Message = mongoose.model("Message", MessageSchema)
export default Message
