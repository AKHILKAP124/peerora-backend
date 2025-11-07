import User from "../models/User.js";
import Profile from "../models/Profile.js";
import { OAuth2Client } from "google-auth-library";
import { generateAccessToken, generateRefreshToken } from "../utils/generateTokens.js";
import axios from "axios";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" })
    }

    const user = await User.create({
      email,
      password,
      fullName,
      authMethod: "email",
    })

    // Create profile
    await Profile.create({
      userId: user._id,
      email: user.email,
      fullName: user.fullName,
    })

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id)

    res.cookie("ES_ref_tkn", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.status(201).json({
      message: "User registered successfully",
      accessToken,
      user
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id)

    res.cookie("ES_ref_tkn", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login successful",
      accessToken,
      user
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const googleCallback = async (req, res) => {
  try {
    const user = req.user
    const token = generateToken(user._id)

    // Redirect to frontend with token
    const redirectUrl = `${process.env.FRONTEND_URL}?token=${token}`
    res.redirect(redirectUrl)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const googleLogin = async (req, res) => {
  console.log("Google login initiated");
  try {
     const { access_token } = req.body;
     if (!access_token) {
       return res.status(400).json({ error: "Access token required" });
     }

     // Verify token by fetching user info from Google
     const { data: googleUser } = await axios.get(
       `https://www.googleapis.com/oauth2/v3/userinfo`,
       {
         headers: { Authorization: `Bearer ${access_token}` },
       }
     );
    
    console.log("Google user data:", googleUser);

     /*
      googleUser looks like:
      {
        sub: "1234567890",
        name: "John Doe",
        given_name: "John",
        family_name: "Doe",
        picture: "https://lh3.googleusercontent.com/a/AEdFTp...",
        email: "john@example.com",
        email_verified: true,
        locale: "en"
      }
    */

     // Validate important fields
     if (!googleUser.email_verified)
       return res.status(403).json({ error: "Email not verified" });

     // Check if user exists in DB
     let user = await User.findOne({ email: googleUser.email });
    if (!user) {
      user = await User.create({
        email: googleUser.email,
        fullName: googleUser.name,
        googleId: googleUser.sub,
        avatar: googleUser.picture,
        authMethod: "google",
      });
      // Create profile
      await Profile.create({
        userId: user._id,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
      });
    }
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    res.cookie("ES_ref_tkn", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Google login successful",
      accessToken,
      user
    });
  } catch (error) {
    res.status(401).json({ message: "Google login failed", error: error.message });
  }
};

export const logout = (req, res) => {
  res.clearCookie("ES_ref_tkn")
  res.status(200).json({ message: "Logout successful" })
}

export const refreshToken = (req, res) => {
  try {
    const token = req.cookies.ES_ref_tkn;

    if (!token) {
      return res.status(401).json({ error: "No token provided" })
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
      ignoreExpiration: true,
    })
    const newToken = generateAccessToken(decoded.userId)

    res.status(200).json({ accessToken: newToken })
  } catch (error) {
    res.status(401).json({ error: "Token refresh failed" })
  }
}
