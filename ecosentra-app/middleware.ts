import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // Use next-auth's getToken to properly check JWT
    const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET
    })

    const isLoggedIn = !!token
    const isAdminRoute = pathname.startsWith('/admin')
    const isLoginPage = pathname === '/login'

    // Redirect to login if accessing admin without auth
    if (isAdminRoute && !isLoggedIn) {
        const loginUrl = new URL('/login', request.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
    }

    // Redirect to admin if already logged in and accessing login page
    if (isLoginPage && isLoggedIn) {
        return NextResponse.redirect(new URL('/admin', request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/admin/:path*', '/login'],
}
