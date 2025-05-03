import { supabase, type UserData } from './supabase';

/**
 * Sign up a new user with email and password
 * @param email User's email
 * @param password User's password
 * @param name User's name (optional)
 * @returns Promise with user data or error
 */
export async function signUp(email: string, password: string, name?: string) {
  try {
    // Use the backend API for signup
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    console.log('Sending signup request to:', `${apiUrl}/api/auth/signup`);

    const response = await fetch(`${apiUrl}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        name: name || email.split('@')[0],
      }),
    });

    const data = await response.json();
    console.log('Signup response:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Failed to sign up');
    }

    // Map the admin user to the expected format
    const user = {
      id: data.user.id,
      email: data.user.email,
      name: data.user.name,
      role: data.user.role || 'user',
    };

    return {
      success: true,
      user,
      message: data.message || 'Signup successful! Your account has been created.'
    };
  } catch (error: any) {
    console.error('Signup error:', error);
    return {
      success: false,
      error: error.message || 'An error occurred during signup'
    };
  }
}

/**
 * Sign in a user with email and password
 * @param email User's email
 * @param password User's password
 * @returns Promise with user data or error
 */
export async function signIn(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Store basic user info in localStorage for easy access
    const userData: UserData = {
      id: data.user.id,
      email: data.user.email || '',
      name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || '',
      role: data.user.user_metadata?.role || 'user',
      avatar_url: data.user.user_metadata?.avatar_url,
    };

    // Store user data in localStorage
    localStorage.setItem('user', JSON.stringify(userData));

    // Also set a custom auth cookie for middleware
    document.cookie = `auth-token=${data.session.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

    console.log('Login successful, session established');

    return {
      success: true,
      user: userData,
      session: data.session
    };
  } catch (error: any) {
    console.error('Login error:', error);
    return {
      success: false,
      error: error.message || 'Invalid email or password'
    };
  }
}

/**
 * Logs out the user from Supabase and clears local storage
 * @returns Promise<void>
 */
export async function logout() {
  try {
    // Sign out from Supabase
    await supabase.auth.signOut();

    // Clear user data from localStorage
    localStorage.removeItem('user');

    // Clear auth cookie
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax';

    console.log('Logout successful, session cleared');

    // Return to home page
    window.location.href = '/';
  } catch (error) {
    console.error('Error during logout:', error);
    // Still clear localStorage and cookies, and redirect even if Supabase logout fails
    localStorage.removeItem('user');
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax';
    window.location.href = '/';
  }
}

/**
 * Reset password for a user
 * @param email User's email
 * @returns Promise with success status and message
 */
export async function resetPassword(email: string) {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;

    return {
      success: true,
      message: 'Password reset instructions sent to your email'
    };
  } catch (error: any) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: error.message || 'Failed to send password reset email'
    };
  }
}

/**
 * Update user profile
 * @param userData User data to update
 * @returns Promise with updated user data or error
 */
export async function updateProfile(userData: Partial<UserData>) {
  try {
    const { data, error } = await supabase.auth.updateUser({
      data: userData
    });

    if (error) throw error;

    // Update localStorage
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = { ...currentUser, ...userData };
    localStorage.setItem('user', JSON.stringify(updatedUser));

    return {
      success: true,
      user: updatedUser
    };
  } catch (error: any) {
    console.error('Profile update error:', error);
    return {
      success: false,
      error: error.message || 'Failed to update profile'
    };
  }
}
