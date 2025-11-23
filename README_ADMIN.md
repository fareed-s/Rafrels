# Admin User Setup

## Creating Admin User

To create an admin user, run the following command:

```bash
npm run create-admin
```

Or directly:

```bash
node scripts/createAdmin.js
```

## Environment Variables

You can configure the admin user by setting these environment variables in your `.env` file:

```env
DEFAULT_ADMIN_EMAIL=admin@example.com
DEFAULT_ADMIN_PASSWORD=Admin@12345
ADMIN_NAME=Admin User
```

**Note:** The script checks for `DEFAULT_ADMIN_EMAIL` and `DEFAULT_ADMIN_PASSWORD` first (matching your existing .env), then falls back to `ADMIN_EMAIL`/`ADMIN_PASSWORD`, and finally to hardcoded defaults if neither is set.

If not set, the script will use default values:
- Email: `admin@dribzap.com`
- Password: `admin123`
- Name: `Admin User`

## Important Notes

1. **Change Default Password**: After first login, please change the default password for security.

2. **Admin vs User**: 
   - Admin users are created through the script with `isAdmin: true`
   - Regular users are created through registration with `isAdmin: false`

3. **Unified Login**: Both admin and regular users use the same login endpoint (`/api/auth/login`). The system automatically redirects based on the `isAdmin` flag.

4. **Admin Access**: Admin users can access both user dashboard and admin dashboard. Regular users can only access the user dashboard.

