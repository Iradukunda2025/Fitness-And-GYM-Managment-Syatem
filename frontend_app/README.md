# FitCore frontend

## Local development

Start the Laravel API in one terminal:

```sh
php artisan serve
```

Start the React app in another terminal:

```sh
npm --prefix frontend_app install
npm --prefix frontend_app run dev
```

Open the Vite URL (normally `http://localhost:5173`). API requests are proxied to Laravel at `http://127.0.0.1:8000`.

## Production build

`composer setup` builds the frontend into `public/frontend-app`, which Laravel serves for the landing page and client-side routes.
