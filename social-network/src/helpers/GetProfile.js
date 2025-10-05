import { Global } from './Global';

/**
 * Fetch a user's public profile and push it into a React state setter.
 * If userId is falsy, it will use the provided fallbackUser (e.g., current logged user).
 */
export const GetProfile = async (userId, setState, fallbackUser = null) => {
  // If you're seeing your own followings without :userId, use fallback
  if (!userId) {
    setState(fallbackUser);
    return;
  }

  try {
    const token = `Bearer ${localStorage.getItem('token')}`;
    const res = await fetch(
      `${Global.url}user/profile/${encodeURIComponent(userId)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token,
        },
      }
    );

    const data = await res.json();

    if (res.ok && data.status === 'success') {
      setState(data.user);
    } else {
      setState(null);
      console.warn('Unexpected profile payload:', data);
    }
  } catch (e) {
    console.error('Error fetching profile:', e);
    setState(null);
  }
};