import { uploadFileToCloudinary } from "../config/uploadToCloudinary.js";
import Note from "../models/Note.js"
import NoteReview from "../models/NoteReview.js"
import fs from "fs"

export const createNote = async (req, res) => {
  try {
    const {
      title,
      description,
      course,
      subject,
      university,
      yearSemester,
      fileUrl,
      fileName,
      fileSize,
      tags,
      isPublic,
    } = req.body

    if (!title || !description || !course || !subject || !university || !yearSemester || !fileName || !fileSize || !fileUrl) {
      
      return res.status(400).json({ error: "All fields are required" })
    }


    const note = await Note.create({
      uploaderId: req.userId,
      title,
      description,
      course,
      subject,
      fileUrl,
      fileName,
      fileSize,
      university,
      yearSemester,
      tags: tags || [],
      isPublic: isPublic !== false,
    })

    await note.save();

    res.status(201).json({ message: "Note created successfully", note })
  } catch (error) {
    res.status(500).json({ error: error.message })

  }
}

export const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find().populate("uploaderId", "fullName email avatar ").sort({ createdAt: -1 })

    res.status(200).json(notes)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getNotes = async (req, res) => {
  try {
    const { university, course, search } = req.query
    const filter = { isPublic: true }

    if (university) filter.university = university
    if (course) filter.course = course
    if (search) {
      filter.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    const notes = await Note.find(filter).populate("uploaderId", "fullName email").sort({ createdAt: -1 })

    res.status(200).json(notes)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getNoteById = async (req, res) => {
  try {
    const { noteId } = req.params

    const note = await Note.findByIdAndUpdate(noteId, { $inc: { viewCount: 1 } }, { new: true }).populate(
      "uploaderId",
      "fullName email",
    )

    if (!note) {
      return res.status(404).json({ error: "Note not found" })
    }

    res.status(200).json(note)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const updateNote = async (req, res) => {
  try {
    const { noteId } = req.params

    const note = await Note.findById(noteId)

    if (!note) {
      return res.status(404).json({ error: "Note not found" })
    }

    if (note.uploaderId.toString() !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    Object.assign(note, req.body)
    note.updatedAt = new Date()

    await note.save()

    res.status(200).json({ message: "Note updated successfully", note })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const deleteNote = async (req, res) => {
  try {
    const { noteId } = req.params

    const note = await Note.findById(noteId)

    if (!note) {
      return res.status(404).json({ error: "Note not found" })
    }

    if (note.uploaderId.toString() !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    await Note.deleteOne({ _id: noteId })

    res.status(200).json({ message: "Note deleted successfully" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const createReview = async (req, res) => {
  try {
    const { noteId } = req.params
    const { rating, reviewText } = req.body

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" })
    }

    const note = await Note.findById(noteId)
    if (!note) {
      return res.status(404).json({ error: "Note not found" })
    }

    const review = await NoteReview.create({
      noteId,
      reviewerId: req.userId,
      rating,
      reviewText,
    })

    // Update note rating
    const allReviews = await NoteReview.find({ noteId })
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length

    await Note.findByIdAndUpdate(noteId, {
      ratingAverage: avgRating,
      ratingCount: allReviews.length,
    })

    res.status(201).json({ message: "Review created successfully", review })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getReviews = async (req, res) => {
  try {
    const { noteId } = req.params

    const reviews = await NoteReview.find({ noteId }).populate("reviewerId", "fullName avatar").sort({ createdAt: -1 })

    res.status(200).json(reviews)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params

    const review = await NoteReview.findById(reviewId)

    if (!review) {
      return res.status(404).json({ error: "Review not found" })
    }

    if (review.reviewerId.toString() !== req.userId) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    await NoteReview.deleteOne({ _id: reviewId })

    // Recalculate note rating
    const allReviews = await NoteReview.find({ noteId: review.noteId })
    const avgRating = allReviews.length ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length : 0

    await Note.findByIdAndUpdate(review.noteId, {
      ratingAverage: avgRating,
      ratingCount: allReviews.length,
    })

    res.status(200).json({ message: "Review deleted successfully" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
