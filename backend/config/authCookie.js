const AUTH_COOKIE_NAME = 'agri_session';

const baseCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/'
};

const getAuthCookieOptions = (rememberMe = false) => ({
    ...baseCookieOptions,
    ...(rememberMe ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {})
});

module.exports = { AUTH_COOKIE_NAME, getAuthCookieOptions };
