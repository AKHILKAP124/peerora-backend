import Profile from "../models/Profile.js"
import User from "../models/User.js"

export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.userId })

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" })
    }

    res.status(200).json(profile)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const updateProfile = async (req, res) => {
  try {
    const { fullName, university, course, yearSemester, studentLevel, interests, bio, avatarUrl } = req.body

    const profile = await Profile.findOne({ userId: req.userId })

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" })
    }

    profile.fullName = fullName || profile.fullName
    profile.university = university || profile.university
    profile.course = course || profile.course
    profile.yearSemester = yearSemester || profile.yearSemester
    profile.studentLevel = studentLevel || profile.studentLevel
    profile.interests = interests || profile.interests
    profile.bio = bio || profile.bio
    profile.avatarUrl = avatarUrl || profile.avatarUrl
    profile.updatedAt = new Date()

    await profile.save()

    res.status(200).json({ message: "Profile updated successfully", profile })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params

    const profile = await Profile.findOne({ userId }).select("-email")

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" })
    }

    res.status(200).json(profile)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const deleteProfile = async (req, res) => {
  try {
    await Profile.deleteOne({ userId: req.userId })
    await User.deleteOne({ _id: req.userId })

    res.status(200).json({ message: "Profile and user deleted successfully" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
