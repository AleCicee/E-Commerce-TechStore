const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const supabase = require('../config/supabase');
const { getPrimaryFrontendUrl } = require('../config/env');

const router = express.Router();

const SMTP_FROM = process.env.SMTP_USER || 'ale.cicci.2007@gmail.com';

function getSmtpTransporter() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendResetEmail(toEmail, resetUrl) {
  const transporter = getSmtpTransporter();
  if (!transporter) {
    throw new Error('SMTP non configurato: imposta SMTP_USER e SMTP_PASS');
  }

  await transporter.sendMail({
    from: `TechStore <${SMTP_FROM}>`,
    to: toEmail,
    subject: 'TechStore - Reimposta la tua password',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <h2>Reimposta la tua password</h2>
        <p>Abbiamo ricevuto una richiesta di reimpostazione password per il tuo account TechStore.</p>
        <p>Il link e valido per <strong>15 minuti</strong>.</p>
        <p>
          <a href="${resetUrl}" style="display:inline-block;padding:10px 16px;background:#5E9EFF;color:#fff;text-decoration:none;border-radius:8px;">
            Reimposta Password
          </a>
        </p>
        <p>Se non hai richiesto tu questa operazione, puoi ignorare questa email.</p>
      </div>
    `
  });

}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password e nome sono obbligatori' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La password deve avere almeno 6 caratteri' });
    }

    // Check if user exists
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'Email già registrata' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { data: user, error } = await supabase
      .from('users')
      .insert({ email, password: passwordHash, name, role: 'user' })
      .select('id, email, name, role')
      .single();

    if (error) throw error;

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Errore durante la registrazione' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e password sono obbligatori' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, name, role, password')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Credenziali non valide' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Errore durante il login' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email obbligatoria' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const { data: user } = await supabase
      .from('users')
      .select('id, email, password')
      .eq('email', normalizedEmail)
      .single();

    // Always return success-like response to prevent email enumeration.
    if (!user) {
      return res.json({ message: 'Se l\'email esiste, riceverai un link di reset.' });
    }

    const resetToken = jwt.sign(
      { email: user.email, type: 'password_reset' },
      `${process.env.JWT_SECRET}:${user.password}`,
      { expiresIn: '15m' }
    );

    const frontendBase = getPrimaryFrontendUrl();
    const resetUrl = `${frontendBase}/reset-password.html?token=${encodeURIComponent(resetToken)}&email=${encodeURIComponent(user.email)}`;

    await sendResetEmail(user.email, resetUrl);

    return res.json({ message: 'Se l\'email esiste, riceverai un link di reset.' });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    return res.status(500).json({ error: 'Errore durante la richiesta di reset password' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, email, password } = req.body;

    if (!token || !email || !password) {
      return res.status(400).json({ error: 'Token, email e password sono obbligatori' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ error: 'La password deve avere almeno 6 caratteri' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, email, password')
      .eq('email', normalizedEmail)
      .single();

    if (userError || !user) {
      return res.status(400).json({ error: 'Token non valido o scaduto' });
    }

    const decoded = jwt.verify(token, `${process.env.JWT_SECRET}:${user.password}`);
    if (decoded.type !== 'password_reset' || decoded.email !== user.email) {
      return res.status(400).json({ error: 'Token non valido o scaduto' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { error: updateError } = await supabase
      .from('users')
      .update({ password: passwordHash })
      .eq('id', user.id);

    if (updateError) throw updateError;

    return res.json({ message: 'Password reimpostata con successo' });
  } catch (err) {
    console.error('Reset password error:', err.message);
    return res.status(400).json({ error: 'Token non valido o scaduto' });
  }
});

module.exports = router;
