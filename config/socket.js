import { Server } from "socket.io"

// Store active user connections
const userSockets = new Map()

// Store group chat rooms
const groupChats = new Map()

export function initializeSocket(httpServer, corsOrigin) {
  const io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
  })

  // Middleware to authenticate socket connections
  io.use((socket, next) => {
    const userId = socket.handshake.auth.userId
    if (!userId) {
      return next(new Error("Authentication required"))
    }
    socket.userId = userId
    next()
  })

  io.on("connection", (socket) => {
    console.log(`[Socket] User connected: ${socket.userId} (Socket ID: ${socket.id})`)

    // Store user socket mapping
    userSockets.set(socket.userId, socket.id)
    socket.join(`user_${socket.userId}`)

    // ============ ONE-ON-ONE MESSAGING ============
    socket.on("send_message", async (data, callback) => {
      try {
        const { recipientId, content } = data
        const timestamp = new Date()

        // Send to recipient if online
        const recipientSocketId = userSockets.get(recipientId)
        if (recipientSocketId) {
          io.to(recipientSocketId).emit("receive_message", {
            senderId: socket.userId,
            content,
            timestamp,
            isRead: false,
          })
        }

        // Emit confirmation to sender
        callback({
          success: true,
          message: "Message sent",
          timestamp,
        })
      } catch (error) {
        callback({ success: false, error: error.message })
      }
    })

    // Mark message as read
    socket.on("mark_message_read", (data) => {
      const { senderId, recipientId } = data
      const senderSocketId = userSockets.get(senderId)

      if (senderSocketId) {
        io.to(senderSocketId).emit("message_read_receipt", {
          recipientId,
        })
      }
    })

    // ============ GROUP CHAT MESSAGING ============
    socket.on("join_group_chat", (groupId) => {
      socket.join(`group_${groupId}`)
      socket.broadcast.to(`group_${groupId}`).emit("user_joined_group", {
        userId: socket.userId,
        groupId,
      })
      console.log(`[Socket] User ${socket.userId} joined group ${groupId}`)
    })

    socket.on("leave_group_chat", (groupId) => {
      socket.leave(`group_${groupId}`)
      socket.broadcast.to(`group_${groupId}`).emit("user_left_group", {
        userId: socket.userId,
        groupId,
      })
      console.log(`[Socket] User ${socket.userId} left group ${groupId}`)
    })

    socket.on("send_group_message", async (data, callback) => {
      try {
        const { groupId, content, recipientIds } = data
        const timestamp = new Date()

        // Broadcast to group
        io.to(`group_${groupId}`).emit("receive_group_message", {
          senderId: socket.userId,
          groupId,
          content,
          timestamp,
        })

        callback({
          success: true,
          message: "Group message sent",
          timestamp,
        })
      } catch (error) {
        callback({ success: false, error: error.message })
      }
    })

    // ============ NOTIFICATIONS ============
    socket.on("send_notification", (data) => {
      const { recipientId, type, title, message, link } = data
      const recipientSocketId = userSockets.get(recipientId)

      if (recipientSocketId) {
        io.to(recipientSocketId).emit("receive_notification", {
          type,
          title,
          message,
          link,
          timestamp: new Date(),
          isRead: false,
        })
      }
    })

    // Broadcast notification to multiple users
    socket.on("send_bulk_notification", (data) => {
      const { userIds, type, title, message, link } = data

      userIds.forEach((userId) => {
        const userSocketId = userSockets.get(userId)
        if (userSocketId) {
          io.to(userSocketId).emit("receive_notification", {
            type,
            title,
            message,
            link,
            timestamp: new Date(),
            isRead: false,
          })
        }
      })
    })

    // ============ CONNECTION REQUESTS ============
    socket.on("send_connection_request", (data, callback) => {
      const { recipientId, requestMessage } = data
      const recipientSocketId = userSockets.get(recipientId)

      if (recipientSocketId) {
        io.to(recipientSocketId).emit("receive_connection_request", {
          senderId: socket.userId,
          requestMessage,
          timestamp: new Date(),
        })

        callback({
          success: true,
          message: "Connection request sent",
        })
      } else {
        // User is offline, but request will be saved in DB
        callback({
          success: true,
          message: "Connection request sent (user offline)",
        })
      }
    })

    socket.on("accept_connection_request", (data) => {
      const { senderId } = data
      const senderSocketId = userSockets.get(senderId)

      if (senderSocketId) {
        io.to(senderSocketId).emit("connection_request_accepted", {
          acceptedBy: socket.userId,
          timestamp: new Date(),
        })
      }
    })

    socket.on("reject_connection_request", (data) => {
      const { senderId } = data
      const senderSocketId = userSockets.get(senderId)

      if (senderSocketId) {
        io.to(senderSocketId).emit("connection_request_rejected", {
          rejectedBy: socket.userId,
          timestamp: new Date(),
        })
      }
    })

    // ============ TYPING INDICATORS ============
    socket.on("typing", (data) => {
      const { recipientId, groupId } = data

      if (recipientId) {
        // One-on-one typing
        const recipientSocketId = userSockets.get(recipientId)
        if (recipientSocketId) {
          io.to(recipientSocketId).emit("user_typing", {
            userId: socket.userId,
          })
        }
      } else if (groupId) {
        // Group typing
        socket.broadcast.to(`group_${groupId}`).emit("user_typing", {
          userId: socket.userId,
          groupId,
        })
      }
    })

    socket.on("stop_typing", (data) => {
      const { recipientId, groupId } = data

      if (recipientId) {
        const recipientSocketId = userSockets.get(recipientId)
        if (recipientSocketId) {
          io.to(recipientSocketId).emit("user_stopped_typing", {
            userId: socket.userId,
          })
        }
      } else if (groupId) {
        socket.broadcast.to(`group_${groupId}`).emit("user_stopped_typing", {
          userId: socket.userId,
          groupId,
        })
      }
    })

    // ============ DISCONNECT ============
    socket.on("disconnect", () => {
      console.log(`[Socket] User disconnected: ${socket.userId}`)
      userSockets.delete(socket.userId)
    })
  })

  return io
}

export { userSockets }
