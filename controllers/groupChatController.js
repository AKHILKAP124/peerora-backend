import GroupChat from "../models/GroupChat.js"
import Message from "../models/Message.js"

export const createGroupChat = async (req, res) => {
  try {
    const { name, description, members } = req.body

    if (!name) {
      return res.status(400).json({ error: "Group name is required" })
    }

    const groupChat = await GroupChat.create({
      name,
      description,
      creator: req.userId,
      members: [req.userId, ...(members || [])],
    })

    res.status(201).json({
      message: "Group chat created successfully",
      data: groupChat,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getGroupChats = async (req, res) => {
  try {
    const groupChats = await GroupChat.find({
      members: req.userId,
    })
      .populate("creator", "fullName avatar")
      .populate("members", "fullName avatar")
      .sort({ createdAt: -1 })

    res.status(200).json(groupChats)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getGroupChatById = async (req, res) => {
  try {
    const { groupId } = req.params

    const groupChat = await GroupChat.findById(groupId)
      .populate("creator", "fullName avatar")
      .populate("members", "fullName avatar")

    if (!groupChat) {
      return res.status(404).json({ error: "Group chat not found" })
    }

    // Check if user is member
    if (!groupChat.members.some((member) => member._id.toString() === req.userId)) {
      return res.status(403).json({ error: "You are not a member of this group" })
    }

    res.status(200).json(groupChat)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const addMembersToGroup = async (req, res) => {
  try {
    const { groupId } = req.params
    const { memberIds } = req.body

    const groupChat = await GroupChat.findById(groupId)

    if (!groupChat) {
      return res.status(404).json({ error: "Group chat not found" })
    }

    // Check if user is creator or admin
    if (groupChat.creator.toString() !== req.userId) {
      return res.status(403).json({ error: "Only group creator can add members" })
    }

    // Add new members, avoiding duplicates
    const uniqueMembers = [...new Set([...groupChat.members, ...memberIds].map((m) => m.toString()))]
    groupChat.members = uniqueMembers

    await groupChat.save()

    res.status(200).json({
      message: "Members added successfully",
      data: groupChat,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const removeMemberFromGroup = async (req, res) => {
  try {
    const { groupId, memberId } = req.params

    const groupChat = await GroupChat.findById(groupId)

    if (!groupChat) {
      return res.status(404).json({ error: "Group chat not found" })
    }

    // Check if user is creator or the member leaving
    if (groupChat.creator.toString() !== req.userId && memberId !== req.userId) {
      return res.status(403).json({ error: "You cannot remove this member" })
    }

    groupChat.members = groupChat.members.filter((m) => m.toString() !== memberId)
    await groupChat.save()

    res.status(200).json({
      message: "Member removed successfully",
      data: groupChat,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const updateGroupChat = async (req, res) => {
  try {
    const { groupId } = req.params
    const { name, description, avatar } = req.body

    const groupChat = await GroupChat.findById(groupId)

    if (!groupChat) {
      return res.status(404).json({ error: "Group chat not found" })
    }

    if (groupChat.creator.toString() !== req.userId) {
      return res.status(403).json({ error: "Only group creator can update group" })
    }

    if (name) groupChat.name = name
    if (description) groupChat.description = description
    if (avatar) groupChat.avatar = avatar
    groupChat.updatedAt = new Date()

    await groupChat.save()

    res.status(200).json({
      message: "Group chat updated successfully",
      data: groupChat,
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const deleteGroupChat = async (req, res) => {
  try {
    const { groupId } = req.params

    const groupChat = await GroupChat.findById(groupId)

    if (!groupChat) {
      return res.status(404).json({ error: "Group chat not found" })
    }

    if (groupChat.creator.toString() !== req.userId) {
      return res.status(403).json({ error: "Only group creator can delete group" })
    }

    await GroupChat.findByIdAndDelete(groupId)
    await Message.deleteMany({ groupId })

    res.status(200).json({ message: "Group chat deleted successfully" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
