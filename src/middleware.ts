export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/services/:path*',
    '/groups/:path*',
    '/members/:path*',
    '/assignments/:path*',
    '/profile/:path*',
    '/notifications/:path*',
  ],
}
