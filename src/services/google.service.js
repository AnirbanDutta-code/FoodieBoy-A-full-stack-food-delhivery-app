import { asyncHandler } from "../utils/asyncHandler";

const googleOauth = asyncHandler(// Example: Node.js/Express
    async (req, res) => {
        const { code, state } = req.query;
        if (state !== req.session.oauthState) return res.status(403).send('Invalid state');

        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                code,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                redirect_uri: 'https://yoursite.com/auth/google/callback',
                grant_type: 'authorization_code',
            }),
        });

        const tokens = await response.json(); // { access_token, id_token, refresh_token, ... }

        // Decode id_token (a JWT) to get user info: email, name, sub (user ID), picture
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        }).then(r => r.json());

        // Create/find user in your DB, then create your own session/JWT
        req.session.userId = await findOrCreateUser(userInfo);
        res.redirect('/dashboard');
    });