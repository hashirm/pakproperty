import crypto from 'crypto';
import { User } from '../models/User.js';
import { Agent } from '../models/Agent.js';
import { generateToken } from '../middleware/auth.js';
import { verifyTurnstileToken } from '../utils/turnstile.js';

const validateStrongPassword = (password) => {
  if (!password || typeof password !== 'string') {
    return 'Password is required.';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least 1 uppercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least 1 number.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must include at least 1 special character.';
  }
  return null;
};

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, whatsapp, role, agencyName, city, experienceYears } = req.body;

    if (!name || !email || !password || !phone) {
      res.status(400).json({ success: false, message: 'Please provide name, email, password, and phone number.' });
      return;
    }

    const passwordError = validateStrongPassword(password);
    if (passwordError) {
      res.status(400).json({ success: false, message: passwordError });
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
      return;
    }

    const validRoles = ['buyer', 'seller', 'agent', 'admin'];
    const assignedRole = validRoles.includes(role) ? role : 'buyer';

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone,
      whatsapp: whatsapp || phone,
      role: assignedRole,
      isVerified: assignedRole === 'buyer',
    });

    // If registering as an agent, create Agent profile
    if (assignedRole === 'agent') {
      const agentProfile = await Agent.create({
        user: user._id,
        agencyName: agencyName || `${name} Real Estate Services`,
        city: city || 'Islamabad',
        experienceYears: Number(experienceYears) || 1,
        phone,
        whatsapp: whatsapp || phone,
        email: email.toLowerCase(),
        bio: `Professional real estate consultant serving clients in ${city || 'Islamabad'} with verified property solutions.`,
        isVerified: true,
      });

      user.agency = agentProfile._id;
      await user.save();
    }

    const token = generateToken(user, true);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsapp: user.whatsapp,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Registration failed.' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, turnstileToken, rememberMe = true } = req.body;

    const turnstileCheck = await verifyTurnstileToken(turnstileToken, req.ip);
    if (!turnstileCheck.success) {
      res.status(400).json({ success: false, message: turnstileCheck.message });
      return;
    }

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Please provide both email and password.' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const token = generateToken(user, Boolean(rememberMe));

    let agent = null;
    if (user.role === 'agent') {
      agent = await Agent.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsapp: user.whatsapp,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
        agent,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Login failed.' });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { credential, role, agencyName, city, experienceYears, rememberMe = true } = req.body || {};

    if (!credential || typeof credential !== 'string') {
      res.status(400).json({ success: false, message: 'Google credential token is required.' });
      return;
    }

    const expectedClientId = process.env.GOOGLE_CLIENT_ID;
    if (!expectedClientId) {
      res.status(503).json({
        success: false,
        message: 'Google Sign-In is not configured on the server yet (missing GOOGLE_CLIENT_ID).',
      });
      return;
    }

    // Verify Google ID token with Google's tokeninfo endpoint
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const payload = await verifyRes.json();

    if (!verifyRes.ok || !payload || !payload.email) {
      res.status(401).json({ success: false, message: 'Invalid or expired Google sign-in token.' });
      return;
    }

    if (payload.aud !== expectedClientId) {
      res.status(401).json({ success: false, message: 'Google token audience mismatch.' });
      return;
    }

    if (payload.email_verified !== 'true' && payload.email_verified !== true) {
      res.status(401).json({ success: false, message: 'Your Google email address is not verified.' });
      return;
    }

    const email = payload.email.toLowerCase();
    const googleId = payload.sub;
    const name = payload.name || email.split('@')[0];
    const picture = payload.picture || '';

    const allowedSignupRoles = ['buyer', 'seller', 'agent'];
    const assignedRole = allowedSignupRoles.includes(role) ? role : 'buyer';

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (!user) {
      const randomPassword = crypto.randomBytes(24).toString('hex');
      user = await User.create({
        name,
        email,
        password: randomPassword,
        phone: '',
        whatsapp: '',
        role: assignedRole,
        avatar: picture,
        isVerified: true,
        googleId,
        authProvider: 'google',
      });

      if (assignedRole === 'agent') {
        const agentProfile = await Agent.create({
          user: user._id,
          agencyName: agencyName || `${name} Real Estate Services`,
          city: city || 'Islamabad',
          experienceYears: Number(experienceYears) || 1,
          phone: '',
          whatsapp: '',
          email,
          bio: `Professional real estate consultant serving clients in ${city || 'Islamabad'} with verified property solutions.`,
          isVerified: true,
        });
        user.agency = agentProfile._id;
        await user.save();
      }
    } else {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (!user.avatar && picture) {
        user.avatar = picture;
        dirty = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        dirty = true;
      }
      if (dirty) await user.save();
    }

    const token = generateToken(user, Boolean(rememberMe));

    let agent = null;
    if (user.role === 'agent') {
      agent = await Agent.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      message: 'Signed in with Google successfully!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsapp: user.whatsapp,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
        agent,
      },
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ success: false, message: error.message || 'Google sign-in failed.' });
  }
};

export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    let agent = null;
    if (req.user.role === 'agent') {
      agent = await Agent.findOne({ user: req.user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        whatsapp: req.user.whatsapp,
        role: req.user.role,
        avatar: req.user.avatar,
        isVerified: req.user.isVerified,
        createdAt: req.user.createdAt,
        agent,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const { name, phone, whatsapp, avatar } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (whatsapp) user.whatsapp = whatsapp;
    if (avatar) user.avatar = avatar;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        whatsapp: user.whatsapp,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      res.status(400).json({ success: false, message: 'Please provide current and new password.' });
      return;
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      res.status(400).json({ success: false, message: 'Incorrect current password.' });
      return;
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email || typeof email !== 'string') {
      res.status(400).json({ success: false, message: 'Please provide your email address.' });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    const genericMessage =
      'If an account exists for this email, a password reset link has been generated.';

    if (!user) {
      res.status(200).json({ success: true, message: genericMessage });
      return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const originHeader = req.headers.origin;
    const configuredFrontend =
      process.env.FRONTEND_URL ||
      (process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0].trim() : '') ||
      originHeader ||
      'http://localhost:3000';
    const baseUrl = configuredFrontend.replace(/\/$/, '');
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

    if (process.env.RESEND_API_KEY) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || 'LandMarkPK <onboarding@resend.dev>',
            to: [user.email],
            subject: 'Reset your LandMarkPK password',
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
                <h2 style="color: #059669;">LandMarkPK Password Reset</h2>
                <p>Assalam-o-Alaikum ${user.name},</p>
                <p>We received a request to reset your password. Click the button below to choose a new password (valid for 1 hour):</p>
                <p style="margin: 24px 0;">
                  <a href="${resetUrl}" style="background:#059669;color:#ffffff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">
                    Reset Password
                  </a>
                </p>
                <p style="font-size:12px;color:#64748b;">If you did not request this, you can safely ignore this email.</p>
              </div>
            `,
          }),
        });

        if (emailRes.ok) {
          res.status(200).json({
            success: true,
            message: 'Password reset instructions have been sent to your email address.',
          });
          return;
        }
        console.warn('Resend email delivery failed, falling back to direct reset link');
      } catch (mailErr) {
        console.warn('Email delivery error:', mailErr.message);
      }
    }

    console.log(`[Password Reset] ${user.email}: ${resetUrl}`);
    res.status(200).json({
      success: true,
      message: 'Password reset link generated. Use the link below to set a new password (valid for 1 hour).',
      resetUrl,
      deliveryMode: 'direct',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: 'Unable to process password reset request.' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body || {};

    if (!token || typeof token !== 'string') {
      res.status(400).json({ success: false, message: 'Invalid or missing reset token.' });
      return;
    }

    const passwordError = validateStrongPassword(password);
    if (passwordError) {
      res.status(400).json({ success: false, message: passwordError });
      return;
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      res.status(400).json({
        success: false,
        message: 'This password reset link is invalid or has expired. Please request a new one.',
      });
      return;
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Your password has been reset successfully! You can now sign in.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};
