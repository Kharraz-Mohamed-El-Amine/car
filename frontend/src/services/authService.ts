import api from '@/lib/axios';
import {
    User,
    LoginCredentials,
    ApiResponse,
    AuthResponse
} from '@/types';

const mapUser = (user: any): User => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerifiedAt: user.email_verified_at,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
});

export const authService = {
    /**
     * Login user and save token
     */
    async login(credentials: LoginCredentials): Promise<User> {
        console.log("Données envoyées au login (Axios):", credentials);
        const response = await api.post<ApiResponse<AuthResponse>>('/login', credentials);

        if (response.data.success) {
            const { user, token } = response.data.data;
            localStorage.setItem('auth_token', token);
            return mapUser(user);
        }

        throw new Error(response.data.message || 'Login failed');
    },

    /**
     * Logout user and clear token
     */
    async logout(): Promise<void> {
        try {
            await api.post<ApiResponse<null>>('/logout');
        } finally {
            localStorage.removeItem('auth_token');
        }
    },

    /**
     * Get current authenticated user
     */
    async getCurrentUser(): Promise<User> {
        const response = await api.get<ApiResponse<User>>('/user');

        if (response.data.success) {
            return mapUser(response.data.data);
        }

        throw new Error(response.data.message || 'Failed to fetch user');
    }
};

export default authService;
