
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
} from 'react-router-dom'

import { AuthProvider, homeFor, useAuth } from './auth/AuthContext'
import { Shell } from './components/Shell'
import type { Role } from './types'

import { Login, Register } from './pages/AuthPages'
import { FeatureHub } from './pages/FeatureHub'
import { Games } from './pages/Games'
import { Home } from './pages/customer/Home'
import { Restaurants } from './pages/customer/Restaurants'
import { RestaurantMenu } from './pages/customer/RestaurantMenu'
import { CartPage } from './pages/customer/CartPage'
import { PaymentPage } from './pages/customer/PaymentPage'
import { MyOrders } from './pages/customer/MyOrders'
import { OrderTracking } from './pages/customer/OrderTracking'
import { RestaurantOrders } from './pages/restaurant/RestaurantOrders'
import { MenuManager } from './pages/restaurant/MenuManager'
import { Deliveries } from './pages/delivery/Deliveries'
import { AdminUsers } from './pages/admin/AdminUsers'
import { AdminOverview } from './pages/admin/AdminOverview'
import { AdminRestaurants } from './pages/admin/AdminRestaurants'
import { Notifications } from './pages/Notifications'
import { Reviews } from './pages/Reviews'
import { OAuthCallback } from './pages/OAuthCallback'
import { VerifyRegistration } from './pages/VerifyRegistration'
import { ForgotPasswordOtp } from './pages/ForgotPasswordOtp'
import { ResetPassword } from './pages/ResetPassword'

function Guard({ role }: { role: Role }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  if (user.role !== role) {
    return <Navigate to={homeFor(user.role)} replace />
  }

  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}

function AnyRole() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}

function OrdersRoute() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'CUSTOMER' && user.role !== 'DELIVERY_PARTNER') {
    return <Navigate to={homeFor(user.role)} replace />
  }

  return <Shell><MyOrders /></Shell>
}

function ReviewsRoute() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'RESTAURANT_OWNER' && user.role !== 'DELIVERY_PARTNER') {
    return <Navigate to={homeFor(user.role)} replace />
  }

  return <Shell><Reviews /></Shell>
}

function PublicHome() {
  return (
    <Shell>
      <Home />
    </Shell>
  )
}

function GuestOrAuthenticated() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicHome />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    element: <GuestOrAuthenticated />,
    children: [
      { 
        path: '/games', 
        element: <Games /> 
      },
    ],
  },
  {
    element: <AnyRole />,
    children: [
      { 
        path: '/features', 
        element: <FeatureHub /> 
      },
      { 
        path: '/ai-service', 
        element: <FeatureHub /> 
      },
      { 
        path: '/notifications', 
        element: <Notifications /> 
      },
    ],
  },
  { path: '/oauth2/callback', element: <OAuthCallback /> },
  { path: '/verify-email', element: <VerifyRegistration /> },
  { path: '/forgot-password', element: <ForgotPasswordOtp /> },
  { path: '/reset-password', element: <ResetPassword /> },
  {
    element: <GuestOrAuthenticated />,
    children: [
      { 
        path: '/restaurants', 
        element: <Restaurants /> 
      },
    ],
  },
  {
    element: <Guard role="CUSTOMER" />,
    children: [
      { 
        path: '/restaurants/:id', 
        element: <RestaurantMenu /> 
      },
      { 
        path: '/cart', 
        element: <CartPage /> 
      },
      {
        path: '/payment/:id',
        element: <PaymentPage />
      },
      { 
        path: '/orders/:id', 
        element: <OrderTracking />
      },
    ],
  },
  { path: '/orders', element: <OrdersRoute /> },
  { path: '/reviews', element: <ReviewsRoute /> },
  {
    path: '/restaurant',
    element: <Guard role="RESTAURANT_OWNER" />,
    children: [
      { 
        index: true, 
        element: <RestaurantOrders /> 
      },
      { 
        path: 'menu', 
        element: <MenuManager /> 
      },
    ],
  },
  {
    path: '/delivery',
    element: <Guard role="DELIVERY_PARTNER" />,
    children: [
      { 
        index: true, 
        element: <Deliveries /> 
      }
    ],
  },
  {
    path: '/admin',
    element: <Guard role="ADMIN" />,
    children: [
      { 
        index: true, 
        element: <AdminOverview /> 
      },
      { 
        path: 'users', 
        element: <AdminUsers /> 
      },
      { 
        path: 'restaurants', 
        element: <AdminRestaurants /> 
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
